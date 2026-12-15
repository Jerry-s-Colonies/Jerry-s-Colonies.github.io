import importlib.util
import io
import json
import os
import shutil
import stat
import sys
import tempfile
import unittest
import urllib.parse
import uuid
import zipfile
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

SPEC = importlib.util.spec_from_file_location("sync_packs", Path(__file__).resolve().parents[1] / "scripts" / "sync_packs.py")
sync_packs = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(sync_packs)


def manifest():
    return {"format_version": 2, "header": {"name": "Example", "uuid": str(uuid.uuid4()), "version": [1, 2, 3]},
            "modules": [{"type": "resources", "uuid": str(uuid.uuid4()), "version": [1, 0, 0]}]}


class FakeGitHub:
    def __init__(self):
        self.repository = "owner/repo"
        self.items = []
        self.uploads = 0
        self.fail_upload = False

    def releases(self):
        return iter(self.items)

    def json(self, method, path, body=None):
        if method == "POST":
            release = dict(body, id=len(self.items) + 1, upload_url="https://uploads.example/assets{?name}",
                           published_at=None, assets=[])
            self.items.insert(0, release)
            return release
        release = next(item for item in self.items if item["id"] == int(path.rsplit("/", 1)[1]))
        if method == "DELETE":
            self.items.remove(release)
        elif method == "PATCH":
            release.update(body, published_at=f"2026-01-{release['id']:02}T00:00:00Z")
            for asset in release["assets"]:
                asset["browser_download_url"] = (
                    f"https://github.com/{self.repository}/releases/download/"
                    f"{release['tag_name']}/{urllib.parse.quote(asset['name'], safe='')}")
        return release

    def request(self, method, url, data, content_type):
        if self.fail_upload:
            raise OSError("upload failed")
        self.uploads += 1
        name = urllib.parse.unquote_plus(url.split("name=", 1)[1])
        asset = {"name": name, "state": "uploaded", "size": len(data),
                 "browser_download_url": f"https://github.com/download/{name}"}
        self.items[0]["assets"].append(asset)
        return asset


class FakeSFTP:
    def __init__(self, root):
        self.root = root
        self.downloaded = []

    def local(self, path):
        return self.root.joinpath(*path.strip("/").split("/"))

    def listdir_attr(self, path):
        entries = []
        for item in self.local(path).iterdir():
            mode = stat.S_IFDIR if item.is_dir() else stat.S_IFREG
            entries.append(SimpleNamespace(filename=item.name, st_mode=mode,
                                           st_size=item.stat().st_size, st_mtime=1))
        return entries

    def open(self, path, mode):
        class File:
            def __init__(self, handle):
                self.handle = handle

            def __enter__(self):
                return self

            def __exit__(self, *args):
                self.handle.close()

            def prefetch(self, size, max_concurrent_requests):
                pass

            def read(self, size):
                return self.handle.read(size)

        return File(self.local(path).open(mode))

    def get(self, remote, local):
        self.downloaded.append(remote)
        shutil.copyfile(self.local(remote), local)


class SyncTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.github = FakeGitHub()

    def make_pack(self, name):
        folder = self.root / name
        folder.mkdir()
        (folder / "manifest.json").write_text(json.dumps(manifest()), encoding="utf-8")
        (folder / "textures").mkdir()
        (folder / "textures" / "a.txt").write_text("one", encoding="utf-8")
        return folder

    def test_sftp_banner_failure_retries_with_fresh_clients(self):
        class SSHException(Exception):
            pass

        clients = [Mock(), Mock(), Mock()]
        clients[0].connect.side_effect = SSHException("Error reading SSH protocol banner")
        clients[1].connect.side_effect = SSHException("Error reading SSH protocol banner")
        paramiko = SimpleNamespace(SSHClient=Mock(side_effect=clients), SSHException=SSHException,
                                   RejectPolicy=Mock())
        env = {"SFTP_KNOWN_HOSTS": "host-key", "SFTP_HOST": "example",
               "SFTP_PORT": "2222", "SFTP_USERNAME": "user", "SFTP_PASSWORD": "password"}
        with patch.dict(sys.modules, {"paramiko": paramiko}), patch.dict(os.environ, env), \
                patch.object(sync_packs.time, "sleep") as sleep, \
                patch.object(sync_packs.random, "uniform", return_value=0):
            self.assertIs(sync_packs.connect_sftp(self.root), clients[2])
        self.assertEqual([call.args[0] for call in sleep.call_args_list], [5, 10])
        clients[0].close.assert_called_once()
        clients[1].close.assert_called_once()
        clients[2].close.assert_not_called()
        clients[2].set_missing_host_key_policy.assert_called_once()

    def test_sftp_authentication_and_final_banner_errors_are_not_suppressed(self):
        class SSHException(Exception):
            pass

        class AuthenticationException(SSHException):
            pass

        env = {"SFTP_KNOWN_HOSTS": "host-key", "SFTP_HOST": "example",
               "SFTP_PORT": "2222", "SFTP_USERNAME": "user", "SFTP_PASSWORD": "password"}
        for error, expected in ((AuthenticationException("bad password"), 1),
                                (SSHException("Error reading SSH protocol banner"), 6)):
            with self.subTest(error=error):
                clients = [Mock() for _ in range(expected)]
                for client in clients:
                    client.connect.side_effect = error
                paramiko = SimpleNamespace(SSHClient=Mock(side_effect=clients), SSHException=SSHException,
                                           RejectPolicy=Mock())
                with patch.dict(sys.modules, {"paramiko": paramiko}), patch.dict(os.environ, env), \
                        patch.object(sync_packs.time, "sleep"), \
                        patch.object(sync_packs.random, "uniform", return_value=0):
                    with self.assertRaises(type(error)):
                        sync_packs.connect_sftp(self.root)
                self.assertEqual(paramiko.SSHClient.call_count, expected)
                for client in clients:
                    client.close.assert_called_once()

    def test_publish_changes_keep_unchanged_urls_and_remove_deleted(self):
        a = self.make_pack("Alpha")
        self.make_pack("Beta")
        sync_packs.sync(self.github, self.root, ["Alpha", "Beta"])
        first = sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]
        self.assertEqual(self.github.uploads, 2)
        sync_packs.sync(self.github, self.root, ["Alpha", "Beta"])
        self.assertEqual(len(self.github.items), 1)
        (a / "textures" / "a.txt").write_text("two", encoding="utf-8")
        sync_packs.sync(self.github, self.root, ["Alpha", "Beta"])
        second = sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]
        self.assertEqual(self.github.uploads, 3)
        self.assertEqual(first["Beta"]["url"], second["Beta"]["url"])
        sync_packs.sync(self.github, self.root, ["Beta"])
        self.assertEqual(list(sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]), ["Beta"])
        self.assertEqual(self.github.uploads, 3)
        self.assertEqual(len(self.github.items), 3)

    def test_failed_upload_does_not_publish_and_retry_cleans_draft(self):
        folder = self.make_pack("Alpha")
        sync_packs.sync(self.github, self.root, ["Alpha"])
        original = self.github.items[0]
        original_hash = sync_packs.parse_catalog(original["body"])["packs"]["Alpha"]["sha256"]
        (folder / "textures" / "a.txt").write_text("changed", encoding="utf-8")
        self.github.fail_upload = True
        with self.assertRaises(OSError):
            sync_packs.sync(self.github, self.root, ["Alpha"])
        self.assertTrue(self.github.items[0]["draft"])
        self.assertEqual(sync_packs.parse_catalog(original["body"])["packs"]["Alpha"]["sha256"], original_hash)
        self.github.fail_upload = False
        sync_packs.sync(self.github, self.root, ["Alpha"])
        self.assertEqual(len(self.github.items), 2)
        self.assertFalse(self.github.items[0]["draft"])
        self.assertNotEqual(sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]["Alpha"]["sha256"], original_hash)

    def test_archive_has_root_manifest_and_rejects_invalid_pack(self):
        folder = self.make_pack("Alpha")
        archive = self.root / "out.mcpack"
        sync_packs.package(folder, archive)
        with zipfile.ZipFile(archive) as result:
            self.assertEqual(set(result.namelist()), {"manifest.json", "textures/a.txt"})
            self.assertIsNone(result.testzip())
        (folder / "manifest.json").write_text("{}", encoding="utf-8")
        with self.assertRaises((KeyError, ValueError)):
            sync_packs.sync(self.github, self.root, ["Alpha"])
        self.assertFalse(self.github.items)

    def test_changed_remote_content_is_rejected(self):
        class SFTP:
            def listdir_attr(self, path):
                if path == "/packs":
                    return [SimpleNamespace(filename="Alpha", st_mode=stat.S_IFDIR)]
                return [SimpleNamespace(filename="manifest.json", st_mode=stat.S_IFREG, st_size=3, st_mtime=1)]

            def get(self, remote, local):
                Path(local).write_bytes(b"old")

            def open(self, path, mode):
                return io.BytesIO(b"new")

        with self.assertRaisesRegex(ValueError, "changed during download"):
            sync_packs.download_packs(SFTP(), "/packs", self.root)

    def test_selected_pack_download_does_not_scan_other_packs(self):
        class SFTP:
            def listdir_attr(self, path):
                if path == "/packs":
                    return [SimpleNamespace(filename=name, st_mode=stat.S_IFDIR)
                            for name in ("Alpha", "Beta")]
                if path == "/packs/Alpha":
                    return [SimpleNamespace(filename="manifest.json", st_mode=stat.S_IFREG,
                                            st_size=3, st_mtime=1)]
                raise AssertionError(f"Unexpected scan: {path}")

            def get(self, remote, local):
                Path(local).write_bytes(b"abc")

            def open(self, path, mode):
                return io.BytesIO(b"abc")

        self.assertEqual(sync_packs.download_packs(SFTP(), "/packs", self.root, "Alpha"), ["Alpha"])
        self.assertEqual((self.root / "Alpha" / "manifest.json").read_bytes(), b"abc")
        self.assertFalse((self.root / "Beta").exists())

    def test_matrix_results_require_all_valid_results_before_publishing(self):
        results = self.root / "results"
        results.mkdir()
        folder = self.make_pack("Alpha")
        record_dir = results / ("pack-" + sync_packs.pack_id("Alpha"))
        record_dir.mkdir()
        record = {"name": "Alpha", "sha256": sync_packs.pack_hash(folder),
                  "version": "1.2.3", "previous_id": None, "changed": True}
        (record_dir / "record.json").write_text(json.dumps(record), encoding="utf-8")
        sync_packs.package(folder, record_dir / sync_packs.asset_name("Alpha"))
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(FileNotFoundError):
                sync_packs.publish_results(self.github, ["Alpha", "Beta"], results, Path(tmp))
        self.assertFalse(self.github.items)
        record["previous_id"] = 123
        (record_dir / "record.json").write_text(json.dumps(record), encoding="utf-8")
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaisesRegex(ValueError, "Stale"):
                sync_packs.publish_results(self.github, ["Alpha"], results, Path(tmp))
        self.assertFalse(self.github.items)
        record["previous_id"] = None
        (record_dir / "record.json").write_text(json.dumps(record), encoding="utf-8")
        with tempfile.TemporaryDirectory() as tmp:
            sync_packs.publish_results(self.github, ["Alpha"], results, Path(tmp))
        self.assertFalse(self.github.items[0]["draft"])
        self.assertEqual(sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]["Alpha"]["version"], "1.2.3")

    def test_matrix_results_preserve_unchanged_packs_and_remove_deleted(self):
        self.make_pack("Alpha")
        self.make_pack("Beta")
        sync_packs.sync(self.github, self.root, ["Alpha", "Beta"])
        previous = self.github.items[0]
        old = sync_packs.parse_catalog(previous["body"])["packs"]["Alpha"]
        results = self.root / "results"
        folder = results / ("pack-" + sync_packs.pack_id("Alpha"))
        folder.mkdir(parents=True)
        record = {"name": "Alpha", "sha256": old["sha256"], "version": old["version"],
                  "previous_id": previous["id"], "changed": False}
        (folder / "record.json").write_text(json.dumps(record), encoding="utf-8")
        with tempfile.TemporaryDirectory() as tmp:
            sync_packs.publish_results(self.github, ["Alpha"], results, Path(tmp))
        current = sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]
        self.assertEqual(current, {"Alpha": old})
        self.assertEqual(self.github.uploads, 2)

    def test_strict_incremental_reuses_only_verified_unchanged_files(self):
        remote = self.root / "remote"
        remote.mkdir()
        folder = remote / "Alpha"
        folder.mkdir()
        (folder / "manifest.json").write_text(json.dumps(manifest()), encoding="utf-8")
        (folder / "a").mkdir()
        (folder / "a" / "inside").write_bytes(b"before")
        (folder / "a.txt").write_bytes(b"original")
        (folder / "deleted").write_bytes(b"deleted")
        sync_packs.sync(self.github, remote, ["Alpha"])
        releases, _, old = sync_packs.previous_release(self.github)
        previous_archive = self.root / "old-release.mcpack"
        sync_packs.package(folder, previous_archive)
        sftp = FakeSFTP(remote)
        source = self.root / "source"
        output = self.root / "output"
        source.mkdir()
        output.mkdir()
        with patch.object(sync_packs, "download_release_asset") as download:
            result = sync_packs.prepare_pack(sftp, "/", "Alpha", source, output,
                                             self.github, releases, old)
        self.assertEqual(result, (old["Alpha"]["sha256"], "1.2.3", False, False, False))
        self.assertEqual(sftp.downloaded, [])
        download.assert_not_called()

        (folder / "a" / "inside").write_bytes(b"change")
        (folder / "deleted").unlink()
        (folder / "added").write_bytes(b"new")
        with patch.object(sync_packs, "download_release_asset",
                          side_effect=lambda url, repo, path: shutil.copyfile(previous_archive, path)):
            digest, version, changed, repair, corrected = sync_packs.prepare_pack(
                sftp, "/", "Alpha", source, output, self.github, releases, old)
        self.assertEqual(set(sftp.downloaded), {"/Alpha/a/inside", "/Alpha/added"})
        self.assertEqual(digest, sync_packs.pack_hash(folder))
        self.assertEqual((version, changed, repair, corrected), ("1.2.3", True, False, False))
        with zipfile.ZipFile(output / sync_packs.asset_name("Alpha")) as archive:
            self.assertEqual(set(archive.namelist()), {"manifest.json", "a/inside", "a.txt", "added"})
            self.assertEqual(archive.read("a/inside"), b"change")

    def test_missing_release_asset_is_rebuilt_and_republished(self):
        remote = self.root / "remote"
        remote.mkdir()
        folder = remote / "Alpha"
        folder.mkdir()
        (folder / "manifest.json").write_text(json.dumps(manifest()), encoding="utf-8")
        sync_packs.sync(self.github, remote, ["Alpha"])
        previous = self.github.items[0]
        old = sync_packs.parse_catalog(previous["body"])["packs"]
        previous["assets"].clear()
        source = self.root / "source"
        source.mkdir()
        results = self.root / "results"
        output = results / ("pack-" + sync_packs.pack_id("Alpha"))
        output.mkdir(parents=True)
        sftp = FakeSFTP(remote)
        digest, version, changed, repair, corrected = sync_packs.prepare_pack(
            sftp, "/", "Alpha", source, output, self.github, self.github.items, old)
        self.assertEqual((changed, repair, corrected), (True, True, False))
        self.assertEqual(sftp.downloaded, ["/Alpha/manifest.json"])
        record = {"name": "Alpha", "sha256": digest, "version": version,
                  "previous_id": previous["id"], "changed": changed, "repair": repair}
        (output / "record.json").write_text(json.dumps(record), encoding="utf-8")
        with tempfile.TemporaryDirectory() as tmp:
            sync_packs.publish_results(self.github, ["Alpha"], results, Path(tmp))
        self.assertEqual(self.github.uploads, 2)
        self.assertEqual(len(self.github.items), 2)

    def test_legacy_draft_url_is_verified_and_catalog_repaired(self):
        remote = self.root / "remote"
        remote.mkdir()
        folder = remote / "Alpha"
        folder.mkdir()
        (folder / "manifest.json").write_text(json.dumps(manifest()), encoding="utf-8")
        sync_packs.sync(self.github, remote, ["Alpha"])
        previous = self.github.items[0]
        original = sync_packs.parse_catalog(previous["body"])["packs"]["Alpha"]["url"]
        legacy = original.replace(previous["tag_name"], "untagged-example")
        previous["body"] = previous["body"].replace(original, legacy)
        releases, _, old = sync_packs.previous_release(self.github)
        self.assertEqual(old["Alpha"]["url"], original)
        archive = self.root / "old-release.mcpack"
        sync_packs.package(folder, archive)
        source = self.root / "source"
        source.mkdir()
        results = self.root / "results"
        output = results / ("pack-" + sync_packs.pack_id("Alpha"))
        output.mkdir(parents=True)
        sftp = FakeSFTP(remote)
        with patch.object(sync_packs, "download_release_asset",
                          side_effect=lambda url, repo, path: shutil.copyfile(archive, path)):
            digest, version, changed, repair, corrected = sync_packs.prepare_pack(
                sftp, "/", "Alpha", source, output, self.github, releases, old)
        self.assertEqual((changed, repair, corrected), (False, False, True))
        self.assertEqual(sftp.downloaded, [])
        record = {"name": "Alpha", "sha256": digest, "version": version,
                  "previous_id": previous["id"], "changed": changed,
                  "repair": repair, "corrected": corrected}
        (output / "record.json").write_text(json.dumps(record), encoding="utf-8")
        with tempfile.TemporaryDirectory() as tmp:
            sync_packs.publish_results(self.github, ["Alpha"], results, Path(tmp))
        self.assertEqual(self.github.uploads, 1)
        self.assertEqual(sync_packs.parse_catalog(self.github.items[0]["body"])["packs"]["Alpha"]["url"], original)

    def test_incremental_rejects_modified_download_and_corrupt_previous_archive(self):
        remote = self.root / "remote"
        remote.mkdir()
        folder = remote / "Alpha"
        folder.mkdir()
        (folder / "manifest.json").write_text(json.dumps(manifest()), encoding="utf-8")
        (folder / "a.txt").write_bytes(b"old")
        sync_packs.sync(self.github, remote, ["Alpha"])
        releases, _, old = sync_packs.previous_release(self.github)
        previous_archive = self.root / "old-release.mcpack"
        sync_packs.package(folder, previous_archive)
        (folder / "a.txt").write_bytes(b"new")
        output = self.root / "output"
        output.mkdir()

        class ChangingSFTP(FakeSFTP):
            def get(self, remote_path, local_path):
                super().get(remote_path, local_path)
                Path(local_path).write_bytes(b"bad")

        source = self.root / "source"
        source.mkdir()
        with patch.object(sync_packs, "download_release_asset",
                          side_effect=lambda url, repo, path: shutil.copyfile(previous_archive, path)):
            with self.assertRaisesRegex(ValueError, "changed during download"):
                sync_packs.prepare_pack(ChangingSFTP(remote), "/", "Alpha", source, output,
                                        self.github, releases, old)
        self.assertFalse((output / sync_packs.asset_name("Alpha")).exists())

        source2 = self.root / "source2"
        source2.mkdir()
        (folder / "a.txt").write_bytes(b"bad")
        sync_packs.package(folder, previous_archive)
        with patch.object(sync_packs, "download_release_asset",
                          side_effect=lambda url, repo, path: shutil.copyfile(previous_archive, path)):
            with self.assertRaisesRegex(ValueError, "does not match"):
                sync_packs.prepare_pack(FakeSFTP(remote), "/", "Alpha", source2, output,
                                        self.github, releases, old)
        self.assertFalse((output / sync_packs.asset_name("Alpha")).exists())

    def test_format_three_versions_publish_and_manifest_is_preserved(self):
        folder = self.make_pack("ImmersiveAircraftRP")
        for version in ("1.5.1", "1.5.1-preview.2+build.03"):
            with self.subTest(version=version):
                data = manifest()
                data["format_version"] = 3
                data["header"].update(version=version, min_engine_version="1.26.0")
                data["modules"][0]["version"] = version
                data["capabilities"] = ["pbr"]
                data["settings"] = [{"type": "toggle", "name": "ia:items_3d", "default": False}]
                original = json.dumps(data).encode("utf-8")
                (folder / "manifest.json").write_bytes(original)
                self.assertEqual(sync_packs.validate_manifest(folder / "manifest.json"), version)
                archive = self.root / "out.mcpack"
                sync_packs.package(folder, archive)
                with zipfile.ZipFile(archive) as result:
                    self.assertEqual(result.read("manifest.json"), original)
                sync_packs.sync(self.github, self.root, ["ImmersiveAircraftRP"])
                catalog = sync_packs.parse_catalog(self.github.items[0]["body"])
                self.assertEqual(catalog["packs"]["ImmersiveAircraftRP"]["version"], version)

    def test_invalid_versions_and_unsupported_formats_are_rejected(self):
        folder = self.make_pack("Alpha")
        path = folder / "manifest.json"
        for version in ("1.5", "01.5.1", "1.5.1-01", "1.5.1+", [1, 5, 1], True):
            for section in ("header", "module"):
                with self.subTest(version=version, section=section):
                    data = manifest()
                    data["format_version"] = 3
                    data["header"]["version"] = "1.5.1"
                    data["modules"][0]["version"] = "1.5.1"
                    target = data["header"] if section == "header" else data["modules"][0]
                    target["version"] = version
                    path.write_text(json.dumps(data), encoding="utf-8")
                    with self.assertRaisesRegex(ValueError, "Invalid .* version"):
                        sync_packs.validate_manifest(path)
        data = manifest()
        data["format_version"] = 4
        path.write_text(json.dumps(data), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Unsupported manifest format"):
            sync_packs.validate_manifest(path)

    def test_catalog_supports_comment_terminator_in_name(self):
        def fake_package(folder, output):
            output.write_bytes(b"pack")
        with patch.object(sync_packs, "pack_hash", return_value="a" * 64), \
                patch.object(sync_packs, "validate_manifest", return_value="1.0.0"), \
                patch.object(sync_packs, "package", side_effect=fake_package):
            sync_packs.sync(self.github, self.root, ["<!-- frontier-resource-pack-catalog:-->"])
        self.assertIn("<!-- frontier-resource-pack-catalog:-->",
                      sync_packs.parse_catalog(self.github.items[0]["body"])["packs"])


if __name__ == "__main__":
    unittest.main()

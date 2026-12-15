#!/usr/bin/env python3
"""Synchronize a read-only SFTP resource-pack directory to GitHub Releases."""

import argparse
import hashlib
import html
import json
import logging
import os
import posixpath
import re
import shutil
import stat
import tempfile
from datetime import datetime, timezone
import urllib.parse
import urllib.request
import uuid
import zipfile
from pathlib import Path

API = "https://api.github.com"
TAG_PREFIX = "resource-packs-"
MARKER = "<!-- frontier-resource-pack-catalog:"
END_MARKER = " -->"
IGNORED_DIRS = {".git", "__MACOSX", ".DS_Store", "node_modules"}
IGNORED_FILES = {".DS_Store", "Thumbs.db", "desktop.ini"}


def included(name):
    return (name not in IGNORED_DIRS and name not in IGNORED_FILES
            and not name.startswith("._")
            and not name.lower().endswith((".tmp", ".temp", ".bak", ".swp", "~")))


def stream_hash(file):
    digest = hashlib.sha256()
    for block in iter(lambda: file.read(1024 * 1024), b""):
        digest.update(block)
    return digest.digest()


def remote_tree(sftp, root):
    """Collect file metadata twice around downloads to detect concurrent writes."""
    result = {}

    def walk(directory, relative=""):
        logging.info("Scanning remote directory: %r", relative or ".")
        for entry in sorted(sftp.listdir_attr(directory), key=lambda item: item.filename):
            name = entry.filename
            if name in (".", "..") or "/" in name or "\\" in name:
                raise ValueError(f"Unsafe remote filename: {name!r}")
            if not included(name):
                continue
            path = posixpath.join(directory, name)
            rel = posixpath.join(relative, name)
            if stat.S_ISLNK(entry.st_mode):
                raise ValueError(f"Symbolic links are not supported: {rel}")
            if stat.S_ISDIR(entry.st_mode):
                walk(path, rel)
            elif stat.S_ISREG(entry.st_mode):
                result[rel] = (entry.st_size, entry.st_mtime)
            else:
                raise ValueError(f"Unsupported remote file: {rel}")

    walk(root)
    return result


def list_pack_names(sftp, root):
    logging.info("Listing resource pack directory")
    entries = sftp.listdir_attr(root)
    pack_names = []
    for entry in entries:
        if not included(entry.filename):
            continue
        if entry.filename in (".", "..") or "/" in entry.filename or "\\" in entry.filename:
            raise ValueError(f"Unsafe pack name: {entry.filename!r}")
        if stat.S_ISLNK(entry.st_mode):
            raise ValueError(f"Symbolic links are not supported: {entry.filename}")
        if stat.S_ISDIR(entry.st_mode):
            pack_names.append(entry.filename)
        else:
            logging.info("Ignoring non-directory in pack root: %s", entry.filename)
    return sorted(pack_names)


def download_packs(sftp, root, destination, selected=None):
    pack_names = list_pack_names(sftp, root)
    if selected is not None:
        if selected not in pack_names:
            raise ValueError(f"Pack no longer exists: {selected!r}")
        pack_names = [selected]
    logging.info("Scanning remote resource packs before download")
    if selected is None:
        before = remote_tree(sftp, root)
    else:
        before = {posixpath.join(selected, path): metadata
                  for path, metadata in remote_tree(sftp, posixpath.join(root, selected)).items()}
    logging.info("Found %d pack folders and %d files (%d bytes)",
                 len(pack_names), len(before), sum(size for size, _ in before.values()))
    for name in sorted(pack_names):
        (destination / name).mkdir()
    for index, (relative, metadata) in enumerate(before.items(), 1):
        if relative.split("/")[0] not in pack_names:
            continue
        logging.info("Downloading file %d/%d: %r (%d bytes)", index, len(before), relative, metadata[0])
        local = destination.joinpath(*relative.split("/"))
        local.parent.mkdir(parents=True, exist_ok=True)
        sftp.get(posixpath.join(root, relative), str(local))
        if local.stat().st_size != metadata[0]:
            raise ValueError(f"Incomplete download: {relative}")
        with local.open("rb") as file:
            local_hash = stream_hash(file)
        logging.info("Verifying remote file %d/%d: %r", index, len(before), relative)
        with sftp.open(posixpath.join(root, relative), "rb") as file:
            remote_hash = stream_hash(file)
        if local_hash != remote_hash:
            raise ValueError(f"Remote file changed during download: {relative}")
    logging.info("Scanning remote resource packs after download")
    if selected is None:
        after = remote_tree(sftp, root)
        after_dirs = list_pack_names(sftp, root)
    else:
        after = {posixpath.join(selected, path): metadata
                 for path, metadata in remote_tree(sftp, posixpath.join(root, selected)).items()}
        after_dirs = [selected] if selected in list_pack_names(sftp, root) else []
    if before != after or sorted(pack_names) != after_dirs:
        raise ValueError("Remote resource packs changed during download; retry the sync")
    logging.info("Download and verification complete")
    return sorted(pack_names)


def validate_version(version, format_version, field, path):
    number = r"(?:0|[1-9][0-9]*)"
    identifier = rf"(?:{number}|[0-9]*[A-Za-z-][0-9A-Za-z-]*)"
    semver = rf"{number}\.{number}\.{number}(?:-{identifier}(?:\.{identifier})*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?"
    if isinstance(version, str) and re.fullmatch(semver, version):
        return version
    if (format_version != 3 and isinstance(version, list) and len(version) == 3
            and all(type(n) is int and n >= 0 for n in version)):
        return ".".join(map(str, version))
    raise ValueError(f"Invalid {field} version {version!r} in {path}")


def validate_manifest(path):
    with path.open(encoding="utf-8-sig") as file:
        manifest = json.load(file)
    format_version = manifest.get("format_version")
    if type(format_version) is not int or format_version not in (1, 2, 3):
        raise ValueError(f"Unsupported manifest format in {path}")
    header = manifest["header"]
    uuid.UUID(header["uuid"])
    version = validate_version(header["version"], format_version, "pack", path)
    if not isinstance(header["name"], str) or not header["name"].strip():
        raise ValueError(f"Invalid pack name in {path}")
    modules = manifest["modules"]
    if not isinstance(modules, list) or not any(m.get("type") == "resources" for m in modules):
        raise ValueError(f"No resource module in {path}")
    for module in modules:
        uuid.UUID(module["uuid"])
        validate_version(module["version"], format_version, "module", path)
    return version


def pack_hash(folder):
    digest = hashlib.sha256()
    files = sorted(path for path in folder.rglob("*") if path.is_file())
    for path in files:
        relative = path.relative_to(folder).as_posix().encode("utf-8")
        digest.update(len(relative).to_bytes(8, "big"))
        digest.update(relative)
        digest.update(path.stat().st_size.to_bytes(8, "big"))
        with path.open("rb") as file:
            for block in iter(lambda: file.read(1024 * 1024), b""):
                digest.update(block)
    return digest.hexdigest()


def asset_name(name):
    slug = re.sub(r"[^a-zA-Z0-9._-]+", "-", name).strip(".-")[:70] or "pack"
    return f"{slug}-{hashlib.sha256(name.encode('utf-8')).hexdigest()[:12]}.mcpack"


def package(folder, output):
    validate_manifest(folder / "manifest.json")
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for file in sorted(folder.rglob("*")):
            if file.is_file():
                archive.write(file, file.relative_to(folder).as_posix())
    with zipfile.ZipFile(output) as archive:
        if "manifest.json" not in archive.namelist() or archive.testzip() is not None:
            raise ValueError(f"Archive verification failed: {output.name}")


class GitHub:
    def __init__(self, repository, token):
        self.repository = repository
        self.base = f"{API}/repos/{repository}"
        self.token = token

    def request(self, method, url, data=None, content_type="application/json"):
        headers = {"Accept": "application/vnd.github+json",
                   "Authorization": f"Bearer {self.token}",
                   "X-GitHub-Api-Version": "2022-11-28",
                   "Content-Type": content_type,
                   "User-Agent": "frontier-resource-pack-sync"}
        request = urllib.request.Request(url, data=data, headers=headers, method=method)
        with urllib.request.urlopen(request, timeout=120) as response:
            payload = response.read()
            return json.loads(payload) if payload else None

    def json(self, method, path, body=None):
        data = json.dumps(body).encode("utf-8") if body is not None else None
        return self.request(method, self.base + path, data)

    def releases(self):
        page = 1
        while True:
            releases = self.json("GET", f"/releases?per_page=100&page={page}")
            yield from releases
            if len(releases) < 100:
                return
            page += 1


def parse_catalog(body):
    if not body or MARKER not in body:
        raise ValueError("Resource-pack release has no catalog; refusing to overwrite state")
    raw = body.split(MARKER, 1)[1].split(END_MARKER, 1)[0]
    catalog = json.loads(raw)
    if catalog.get("schema") != 1 or not isinstance(catalog.get("packs"), dict):
        raise ValueError("Invalid resource-pack release catalog")
    for name, pack in catalog["packs"].items():
        if (not isinstance(name, str) or not isinstance(pack, dict)
                or not re.fullmatch(r"[a-f0-9]{64}", pack.get("sha256", ""))
                or not isinstance(pack.get("version"), str)
                or not isinstance(pack.get("url"), str)
                or not pack["url"].endswith(".mcpack")):
            raise ValueError("Invalid pack entry in release catalog")
    return catalog


def previous_release(github):
    logging.info("Fetching previous releases")
    releases = list(github.releases())
    published = [r for r in releases if r["tag_name"].startswith(TAG_PREFIX)
                 and not r["draft"] and not r["prerelease"]]
    previous = max(published, key=lambda r: (r["published_at"], r["id"]), default=None)
    old = parse_catalog(previous["body"])["packs"] if previous else {}
    return releases, previous, old


def sync(github, source, names):
    releases, previous, old = previous_release(github)
    current = {}
    for name in names:
        logging.info("Validating and hashing pack: %r", name)
        folder = source / name
        current[name] = {"sha256": pack_hash(folder),
                         "version": validate_manifest(folder / "manifest.json")}
    with tempfile.TemporaryDirectory() as output:
        output = Path(output)
        for name in names:
            if name not in old or old[name]["sha256"] != current[name]["sha256"]:
                logging.info("Packaging pack: %r", name)
                package(source / name, output / asset_name(name))
        publish(github, releases, previous, old, current, output)


def publish(github, releases, previous, old, current, output):
    names = sorted(current)
    changed = [name for name in names if name not in old
               or old[name]["sha256"] != current[name]["sha256"]]
    deleted = sorted(set(old) - set(names))
    logging.info("Detected %d updated and %d removed packs", len(changed), len(deleted))
    if not changed and not deleted:
        logging.info("No resource pack changes")
        return
    identity = json.dumps({"previous": previous["id"] if previous else None,
                           "packs": current}, sort_keys=True, ensure_ascii=True)
    suffix = "-" + hashlib.sha256(identity.encode()).hexdigest()[:24]
    for release in releases:
        if release["draft"] and release["tag_name"].startswith(TAG_PREFIX) and release["tag_name"].endswith(suffix):
            logging.warning("Removing incomplete draft from an earlier attempt: %s", release["tag_name"])
            github.json("DELETE", f"/releases/{release['id']}")
    tag = TAG_PREFIX + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + suffix
    for name in changed:
        if not (output / asset_name(name)).is_file():
            raise ValueError(f"Missing packaged asset: {name!r}")
    logging.info("Creating release draft")
    draft = github.json("POST", "/releases", {
        "tag_name": tag, "name": "Development resource packs",
        "body": "Upload in progress.", "draft": True, "prerelease": False})
    upload_url = draft["upload_url"].split("{", 1)[0]
    for name in names:
        if name not in changed:
            current[name]["url"] = old[name]["url"]
            continue
        asset = output / asset_name(name)
        logging.info("Uploading pack: %r (%d bytes)", name, asset.stat().st_size)
        with asset.open("rb") as file:
            uploaded = github.request("POST", upload_url + "?" + urllib.parse.urlencode({"name": asset.name}),
                                      file.read(), "application/octet-stream")
        if uploaded["state"] != "uploaded" or uploaded["size"] != asset.stat().st_size:
            raise ValueError(f"Upload verification failed: {name}")
        current[name]["url"] = uploaded["browser_download_url"]

    def display_name(name):
        return html.escape(name).replace("\n", " ").replace("\r", " ")

    notes = ["Updated packs:"] + ([f"- {display_name(name)} ({current[name]['version']})" for name in changed] or ["- None"])
    if deleted:
        notes += ["", "Removed from current downloads:"] + [f"- {display_name(name)}" for name in deleted]
    catalog = json.dumps({"schema": 1, "packs": current}, ensure_ascii=True, separators=(",", ":"))
    catalog = catalog.replace("-->", "\\u002d\\u002d\\u003e")
    body = "\n".join(notes) + "\n\n" + MARKER + catalog + END_MARKER
    if len(body) > 125000:
        raise ValueError("Release catalog exceeds GitHub's release body limit")
    logging.info("Publishing release")
    github.json("PATCH", f"/releases/{draft['id']}", {"body": body, "draft": False})
    logging.info("Published %s: %d updated, %d removed", tag, len(changed), len(deleted))


def connect_sftp(tmp):
    import paramiko
    known_hosts = tmp / "known_hosts"
    known_hosts.write_text(os.environ["SFTP_KNOWN_HOSTS"] + "\n", encoding="utf-8")
    client = paramiko.SSHClient()
    client.load_host_keys(str(known_hosts))
    client.set_missing_host_key_policy(paramiko.RejectPolicy())
    try:
        client.connect(os.environ["SFTP_HOST"], port=int(os.environ["SFTP_PORT"]),
                       username=os.environ["SFTP_USERNAME"], password=os.environ["SFTP_PASSWORD"],
                       look_for_keys=False, allow_agent=False, timeout=30, auth_timeout=30)
    except Exception:
        client.close()
        raise
    return client


def pack_id(name):
    return hashlib.sha256(name.encode("utf-8")).hexdigest()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("stage", choices=("discover", "pack", "publish"), nargs="?", default="discover")
    args = parser.parse_args()
    required = ("SFTP_HOST", "SFTP_PORT", "SFTP_USERNAME", "SFTP_PASSWORD",
                "SFTP_KNOWN_HOSTS", "SFTP_PACK_DIR", "GH_TOKEN", "GH_REPOSITORY")
    missing = [key for key in required if not os.environ.get(key)]
    if missing:
        raise ValueError("Missing required settings: " + ", ".join(missing))
    root = os.environ["SFTP_PACK_DIR"]
    if not root.startswith("/"):
        raise ValueError("SFTP_PACK_DIR must be an absolute SFTP path")
    github = GitHub(os.environ["GH_REPOSITORY"], os.environ["GH_TOKEN"])
    with tempfile.TemporaryDirectory() as temporary:
        tmp = Path(temporary)
        client = connect_sftp(tmp)
        try:
            with client.open_sftp() as sftp:
                if args.stage == "discover":
                    names = list_pack_names(sftp, root)
                    matrix = [{"name": name, "id": pack_id(name)} for name in names]
                    if len(matrix) > 256:
                        raise ValueError("More than 256 packs exceed the GitHub Actions matrix limit")
                    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as file:
                        file.write("matrix=" + json.dumps(matrix or [{"name": "", "id": "empty"}], ensure_ascii=True) + "\n")
                    logging.info("Discovered %d resource packs", len(names))
                elif args.stage == "pack":
                    name = os.environ["PACK_NAME"]
                    output = Path(os.environ["PACK_OUTPUT"])
                    output.mkdir(parents=True, exist_ok=True)
                    if not name:
                        (output / "empty.json").write_text("{}", encoding="utf-8")
                        return
                    source = tmp / "packs"
                    source.mkdir()
                    download_packs(sftp, root, source, name)
                    folder = source / name
                    version = validate_manifest(folder / "manifest.json")
                    digest = pack_hash(folder)
                    _, previous, old = previous_release(github)
                    changed = name not in old or old[name]["sha256"] != digest
                    if changed:
                        logging.info("Packaging pack: %r", name)
                        package(folder, output / asset_name(name))
                    record = {"name": name, "sha256": digest, "version": version,
                              "previous_id": previous["id"] if previous else None, "changed": changed}
                    (output / "record.json").write_text(json.dumps(record, ensure_ascii=True), encoding="utf-8")
                else:
                    names = list_pack_names(sftp, root)
                    matrix = json.loads(os.environ["PACK_MATRIX"])
                    expected = sorted(item["name"] for item in matrix if item["name"])
                    if names != expected:
                        raise ValueError("Remote pack list changed during sync; retry")
                    publish_results(github, names, Path(os.environ["PACK_RESULTS"]), tmp)
        finally:
            client.close()


def publish_results(github, names, results, tmp):
    releases, previous, old = previous_release(github)
    previous_id = previous["id"] if previous else None
    current = {}
    output = tmp / "archives"
    output.mkdir()
    for name in names:
        folder = results / ("pack-" + pack_id(name))
        record = json.loads((folder / "record.json").read_text(encoding="utf-8"))
        if record["name"] != name or record["previous_id"] != previous_id:
            raise ValueError(f"Stale or incorrect pack result: {name!r}")
        digest, version = record["sha256"], record["version"]
        if not re.fullmatch(r"[a-f0-9]{64}", digest) or not isinstance(version, str):
            raise ValueError(f"Invalid pack result: {name!r}")
        changed = name not in old or old[name]["sha256"] != digest
        if record["changed"] is not changed:
            raise ValueError(f"Inconsistent pack result: {name!r}")
        if changed:
            asset = folder / asset_name(name)
            with zipfile.ZipFile(asset) as archive:
                if "manifest.json" not in archive.namelist() or archive.testzip() is not None:
                    raise ValueError(f"Archive verification failed: {name!r}")
            shutil.copyfile(asset, output / asset.name)
        current[name] = {"sha256": digest, "version": version}
    publish(github, releases, previous, old, current, output)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
    try:
        main()
    except Exception:
        logging.exception("Resource pack synchronization failed")
        raise SystemExit(1)

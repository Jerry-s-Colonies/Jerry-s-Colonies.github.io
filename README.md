# The Frontier website

This repository contains the static website and map. There is no website build
step; publish the files with GitHub Pages as before.

## Development server resource packs

The **Sync development resource packs** GitHub Actions workflow runs hourly
(GitHub may delay scheduled jobs) and can also be started in **Actions → Sync
development resource packs → Run workflow** on the default branch. The
repository must be public for anonymous GitHub Release downloads and the public
API to work. A private repository's release assets are not public. Enable GitHub
Actions and allow `GITHUB_TOKEN` to write repository contents.

### Setup

In the repository's **Settings → Secrets and variables → Actions**, add these
repository secrets:

| Secret | Value |
| --- | --- |
| `SFTP_HOST` | PebbleHost SFTP hostname, without a protocol or port |
| `SFTP_PORT` | SFTP port shown in PebbleHost |
| `SFTP_USERNAME` | SFTP username |
| `SFTP_PASSWORD` | SFTP password |
| `SFTP_KNOWN_HOSTS` | Verified SSH host-key line in OpenSSH `known_hosts` format |

Set this repository **variable**:

| Variable | Value |
| --- | --- |
| `SFTP_PACK_DIR` | Absolute SFTP path to the development server's resource-pack directory, for example `/resource_packs` if that is the path shown by your host |

Use the path visible to the SFTP account, not necessarily the server's operating
system path. Each immediate subdirectory must be one complete resource pack
with its own `manifest.json` at its root. Do not point this at a parent of
multiple server directories. An accessible but empty directory means all packs
have been removed from the current catalog. Use a read-only account if
PebbleHost offers one. The script never writes to the server.

For `SFTP_KNOWN_HOSTS`, obtain the server's SSH host key and verify its
fingerprint through PebbleHost's trusted information or support before adding
the complete line as a secret. For a non-default port, the line's host field
must be `[hostname]:port`; for port 22 it is normally `hostname`. An
`ssh-keyscan -p PORT HOST` result can provide a candidate line, but do not
trust its fingerprint without independent verification. Never commit secrets.

### How it works

The workflow discovers immediate pack folders, then processes each in a
separate job (up to two at once). Each job has a 120-minute timeout.
It ignores `.git`, `node_modules`, `__MACOSX`, `.DS_Store`, `Thumbs.db`,
`desktop.ini`, Apple `._` files, and files ending in `.tmp`, `.temp`, `.bak`,
`.swp`, or `~`. Symbolic links and unsupported file types are rejected.
It streams every remote file to calculate SHA-256, even when the version is
unchanged. This still transfers file contents over SFTP, but unchanged packs
are not saved or repackaged. For a changed pack, it downloads and verifies the
previous release archive, reuses matching files, and downloads only new or
changed files from SFTP. Downloaded files are checked against the first read.
If the previous release asset is missing, the pack is rebuilt and republished.
Remote listings are compared before and after processing; changes or transfer
errors fail the run. This is not an
atomic server snapshot: to avoid publishing a stable but incomplete pack,
finish uploads before the hourly sync, ideally by uploading outside this
directory and moving the finished folder into place.

The script validates every pack's root manifest, resource module, UUIDs and
versions, then hashes included paths and file contents with SHA-256. Manifest
formats 1, 2, and 3 are supported. Versions may be SemVer strings (such as
`"1.5.1"`); formats 1 and 2 also accept three-integer arrays. Format 3 requires
strings for header and module versions. Manifests are packaged unchanged.
New and modified packs become separate compressed `.mcpack` archives, with the
contents directly at the archive root; each archive is checked for ZIP errors.
Changed archives and small result records are passed between jobs as Actions
artifacts, retained for one day; Actions artifact storage limits apply. An
unchanged pack does not create an archive artifact. Publication waits for
every pack job and checks that the folder list and previous release have not
changed. If a job fails, no new catalog is published. This validation cannot
prove that every texture or other game asset is
semantically correct in Minecraft.

The latest published resource-pack release contains the complete hash and
download catalog in its release notes. If nothing changed and the download
links are valid, no release is created. The sync also repairs older catalog
links that referenced temporary draft tags, after verifying the matching
release archive against the published hash. Otherwise a timestamped draft is
created, changed packs are uploaded,
and only after all uploads succeed is the complete catalog published. Unchanged
packs keep links to their earlier release assets. Deleted packs are removed
from the current catalog, but historical releases and downloads are retained.
A failed upload leaves a draft rather than advancing published state; retrying
the same snapshot removes that incomplete draft. Do not manually edit or delete
the catalog, its releases, or their linked assets: they are the state needed
for subsequent syncs and website downloads.

The homepage requests the public GitHub Releases API, finds the most recently
published resource-pack catalog and links directly to individual assets; no
GitHub login is needed for a public repository. Refresh retries the request.
GitHub may rate-limit anonymous API requests, especially on shared networks,
and GitHub availability and download speeds vary by region. The
`downloadUrl` adapter in `resource-packs.js` is the integration point for a
future HTTPS mirror or CDN. Configure and maintain such a mirror separately;
none is provided by this workflow.

### Troubleshooting

- Check the failed run's Actions logs. Verify hostname, port, account,
  permissions, and the absolute SFTP path in the PebbleHost panel. A host-key
  mismatch must be resolved by independently verifying the new key, not by
  disabling host verification.
- An SSH banner error can indicate a temporary connection problem or a host
  connection limit. The workflow retries that specific error with backoff and
  limits parallel jobs to two. If it persists, check PebbleHost connectivity
  and ask support about SFTP connection limits.
- Expand the download step for live scan, file hashing, transfer, verification,
  packaging, and upload progress. A large file or a slow SFTP directory may
  take time between messages. Strict hash checking reads every file over SFTP;
  new and changed files are read again when downloaded.
- If a pack is invalid, check its root `manifest.json`, resource module, UUIDs,
  and version values (SemVer strings for format 3, or three-number arrays for
  older formats). Ensure uploads are complete and retry.
- For GitHub publishing errors, check Actions permissions, repository release
  access, and any draft left by the failed run. Never delete historical assets
  to repair the current catalog.
- If the website reports an error, check the browser's network/console for
  GitHub API errors, rate limits, or connectivity problems. Verify that the
  repository is public and the latest pack release still has its catalog and
  linked assets. Retry using the refresh button.

### Local checks

Run `node --test tests/*.test.js` for the JavaScript tests and
`python -m unittest discover -s tests -p "test_*.py"` for the Python tests.
The sync workflow installs `scripts/requirements-packs.txt`; its tests use
Python's standard library and do not require live SFTP or GitHub credentials.

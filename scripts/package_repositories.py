"""Create deterministic public/private repository handoff archives."""

from __future__ import annotations

import hashlib
import json
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / "private-service"
OUTPUT = ROOT.parent / "outputs" / "sea-tiktok-selection-product"
PUBLIC_EXCLUDES = {".git", "private-service", "node_modules", "dist", "outputs", ".venv", "__pycache__", ".pytest_cache"}
PRIVATE_EXCLUDES = {".git", ".venv", "__pycache__", ".pytest_cache", "var", "dist", "build"}


def add_tree(bundle: zipfile.ZipFile, source: Path, prefix: str, excludes: set[str]) -> None:
    for path in sorted(source.rglob("*")):
        relative = path.relative_to(source)
        if not path.is_file() or any(part in excludes for part in relative.parts):
            continue
        if path.suffix.lower() in {".pyc", ".log"} or path.name.endswith(".inspect.ndjson"):
            continue
        info = zipfile.ZipInfo((Path(prefix) / relative).as_posix())
        info.date_time = (2026, 1, 1, 0, 0, 0)
        info.external_attr = 0o644 << 16
        bundle.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def write_archive(path: Path, source: Path, prefix: str, excludes: set[str]) -> dict[str, str | int]:
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as bundle:
        add_tree(bundle, source, prefix, excludes)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    path.with_suffix(path.suffix + ".sha256").write_text(f"{digest}  {path.name}\n", encoding="ascii")
    return {"file": path.name, "sha256": digest, "bytes": path.stat().st_size}


def main() -> int:
    version = json.loads((ROOT / "plugins" / "sea-tiktok-selection" / ".codex-plugin" / "plugin.json").read_text(encoding="utf-8"))["version"]
    OUTPUT.mkdir(parents=True, exist_ok=True)
    public = write_archive(
        OUTPUT / f"SEA-TikTok-Selection-Public-GitHub-v{version}.zip",
        ROOT,
        "sea-tiktok-selection-public",
        PUBLIC_EXCLUDES,
    )
    private = write_archive(
        OUTPUT / f"SEA-TikTok-Selection-Core-Private-v{version}.zip",
        PRIVATE,
        "sea-tiktok-selection-core-private",
        PRIVATE_EXCLUDES,
    )
    manifest = {"version": version, "public": public, "private": private}
    (OUTPUT / "release-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

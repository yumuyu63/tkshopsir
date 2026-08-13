"""Validate the public Plugin repository without third-party packages."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins" / "sea-tiktok-selection"
MANIFEST = PLUGIN / ".codex-plugin" / "plugin.json"
MARKETPLACE = ROOT / ".agents" / "plugins" / "marketplace.json"
SKILL = PLUGIN / "skills" / "run-sea-tiktok-selection" / "SKILL.md"
MCP = PLUGIN / ".mcp.json"
SEMVER = re.compile(r"^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$")
SKILL_NAME = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
PLACEHOLDER_PATTERNS = ("[TODO", "api.example.invalid", "<YOUR_", "<...>")
SECRET_PATTERNS = (
    re.compile(r"sk-[A-Za-z0-9_-]{20,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"sea_live_[A-Za-z0-9_-]{20,}"),
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
)


def fail(message: str) -> None:
    raise SystemExit(f"ERROR: {message}")


def load_json(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        fail(f"Cannot read valid JSON at {path}: {exc}")


def parse_frontmatter(text: str) -> dict[str, str]:
    if not text.startswith("---\n"):
        fail("SKILL.md must start with YAML frontmatter")
    parts = text.split("---\n", 2)
    if len(parts) < 3:
        fail("SKILL.md frontmatter is not closed")
    values: dict[str, str] = {}
    for line in parts[1].splitlines():
        if ":" in line:
            key, value = line.split(":", 1)
            values[key.strip()] = value.strip()
    return values


def ensure_inside(path: Path, base: Path) -> None:
    try:
        path.resolve().relative_to(base.resolve())
    except ValueError:
        fail(f"Path escapes plugin root: {path}")


def main() -> int:
    required = [MANIFEST, MARKETPLACE, SKILL, MCP, PLUGIN / "assets" / "icon.svg"]
    for path in required:
        if not path.is_file():
            fail(f"Missing required file: {path}")

    manifest = load_json(MANIFEST)
    for key in ("name", "version", "description", "author", "interface", "skills", "mcpServers"):
        if key not in manifest:
            fail(f"plugin.json is missing {key}")
    if not SKILL_NAME.fullmatch(str(manifest["name"])):
        fail("Plugin name must be kebab-case")
    if not SEMVER.fullmatch(str(manifest["version"])):
        fail("Plugin version must be strict semver")
    if not str(manifest.get("author", {}).get("name", "")).strip():
        fail("plugin.json author.name is required")

    interface = manifest["interface"]
    for key in ("displayName", "shortDescription", "longDescription", "developerName", "category", "capabilities", "defaultPrompt"):
        if key not in interface:
            fail(f"plugin.json interface is missing {key}")
    if len(interface["defaultPrompt"]) > 3 or any(len(value) > 128 for value in interface["defaultPrompt"]):
        fail("defaultPrompt must contain at most three entries of 128 characters or fewer")

    for relative in (manifest["skills"], manifest["mcpServers"], interface["composerIcon"], interface["logo"]):
        target = PLUGIN / relative
        ensure_inside(target, PLUGIN)
        if not target.exists():
            fail(f"Manifest path does not exist: {relative}")

    market = load_json(MARKETPLACE)
    entries = [entry for entry in market.get("plugins", []) if entry.get("name") == manifest["name"]]
    if len(entries) != 1:
        fail("Marketplace must contain exactly one matching plugin entry")
    entry = entries[0]
    if entry.get("policy") != {"installation": "AVAILABLE", "authentication": "ON_INSTALL"}:
        fail("Marketplace policy must be AVAILABLE/ON_INSTALL")

    mcp = load_json(MCP).get("mcpServers", {}).get("sea-tiktok-selection-core", {})
    if mcp.get("type") != "http" or not str(mcp.get("url", "")).startswith("https://"):
        fail("Remote MCP must use an https URL")
    if mcp.get("bearer_token_env_var") != "SEA_SELECTION_LICENSE_TOKEN":
        fail("MCP must read the license token from SEA_SELECTION_LICENSE_TOKEN")
    if mcp.get("env_http_headers", {}).get("X-Installation-ID") != "SEA_SELECTION_INSTALLATION_ID":
        fail("MCP must read the installation ID from SEA_SELECTION_INSTALLATION_ID")

    skill_text = SKILL.read_text(encoding="utf-8")
    frontmatter = parse_frontmatter(skill_text)
    if frontmatter.get("name") != "run-sea-tiktok-selection":
        fail("Skill frontmatter name is incorrect")
    if not frontmatter.get("description"):
        fail("Skill frontmatter description is required")

    for path in ROOT.rglob("*"):
        relative_parts = path.relative_to(ROOT).parts
        if (
            not path.is_file()
            or ".git" in path.parts
            or (relative_parts and relative_parts[0] in {"private-service", "node_modules", "dist", "outputs"})
            or path.suffix.lower() in {".xlsx", ".png", ".zip"}
        ):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for pattern in SECRET_PATTERNS:
            if pattern.search(text):
                fail(f"Possible secret found in {path}")

    release_mode = "--release" in sys.argv
    if release_mode:
        for path in ROOT.rglob("*"):
            relative_parts = path.relative_to(ROOT).parts
            if (
                not path.is_file()
                or path.resolve() == Path(__file__).resolve()
                or ".git" in path.parts
                or (relative_parts and relative_parts[0] in {"private-service", "node_modules", "dist", "outputs"})
                or path.suffix.lower() in {".xlsx", ".png", ".zip"}
            ):
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            for placeholder in PLACEHOLDER_PATTERNS:
                if placeholder in text:
                    fail(f"Release contains placeholder {placeholder!r} in {path}")

    print("Public Plugin validation passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

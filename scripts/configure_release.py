"""Replace owner-controlled metadata before a public GitHub release."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins" / "sea-tiktok-selection"


def require_https(value: str, label: str) -> str:
    if not value.startswith("https://") or ".invalid" in value:
        raise SystemExit(f"{label} must be a real https URL")
    return value.rstrip("/")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--publisher", required=True)
    parser.add_argument("--repository", required=True)
    parser.add_argument("--homepage", required=True)
    parser.add_argument("--api-base", required=True)
    parser.add_argument("--privacy-url", required=True)
    parser.add_argument("--terms-url", required=True)
    args = parser.parse_args()

    publisher = args.publisher.strip()
    if not publisher or publisher.startswith("<"):
        raise SystemExit("publisher must be the real publisher name")
    repository = require_https(args.repository, "repository")
    homepage = require_https(args.homepage, "homepage")
    api_base = require_https(args.api_base, "api-base")
    privacy = require_https(args.privacy_url, "privacy-url")
    terms = require_https(args.terms_url, "terms-url")

    manifest_path = PLUGIN / ".codex-plugin" / "plugin.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["author"]["name"] = publisher
    manifest["homepage"] = homepage
    manifest["repository"] = repository
    manifest["interface"]["developerName"] = publisher
    manifest["interface"]["websiteURL"] = homepage
    manifest["interface"]["privacyPolicyURL"] = privacy
    manifest["interface"]["termsOfServiceURL"] = terms
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    mcp_path = PLUGIN / ".mcp.json"
    mcp = json.loads(mcp_path.read_text(encoding="utf-8"))
    mcp["mcpServers"]["sea-tiktok-selection-core"]["url"] = f"{api_base}/mcp"
    mcp_path.write_text(json.dumps(mcp, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Release metadata configured. Run validate_public.py --release next.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

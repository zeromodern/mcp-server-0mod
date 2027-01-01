# Changelog

All notable changes to **`@zeromodern/mcp-server-0mod`** are documented in this
file.

- Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
- Versioning: [SemVer](https://semver.org/). `package.json` `version` is the
  single source of truth (see `RELEASING.md`).

## [3.0.1] - 2027-01-01

### Changed
- **Dynamic pricing only:** Removed all hardcoded per-call price literals from tool descriptions, `README.md`, and `CHANGELOG.md`. Pricing is dynamic and served live via HTTP 402 `PAYMENT-REQUIRED` headers and `https://api.0mod.com/api/v1/discovery`.
- Added smoke test assertions ensuring zero hardcoded price literals exist in `README.md`, `src/`, `examples/`, `server.json`, `package.json`, or `CHANGELOG.md`.

## [3.0.0] - 2027-01-01

### Breaking Changes
- **Aligned strictly to the 7 live x402-api v2 SKUs**:
  - `stealth_dom` (`/api/v1/stealth-dom`)
  - `url_markdown` (`/api/v1/url-markdown`)
  - `airgap_scrub` (`/api/v1/airgap-scrub`)
  - `safe_fetch` (`/api/v1/safe-fetch`)
  - `image_ocr_shrink` (`/api/v1/image-ocr-shrink`)
  - `domain_check` (`/api/v1/domain-check`)
  - `clef_route` (`/api/v1/clef-route`)
- **Removed all retired v2 tools and legacy examples** that are no longer part of the live gateway catalog.

### Added
- Documented native Streamable HTTP endpoint (`https://api.0mod.com/mcp`) as the primary zero-install MCP option in `README.md` and `server.json`.
- Added runnable examples in `examples/`: `quick-start.mjs`, `safe-fetch.mjs`, and `batch-triage.mjs`.
- Added `safe_fetch`, `url_markdown`, and `clef_route` tool definitions and input schemas matching live gateway discovery.

### Changed
- Updated `package.json` description/keywords and `server.json` metadata to reflect the Zero-Trust Agent Firewall & Web Ingestion Gateway positioning.
- Refreshed `README.md` with live pricing table, 1-line Streamable HTTP MCP config, runnable examples, and links to `https://api.0mod.com` and `https://0mod.com`.

## [2.0.2] - 2026-11-20

### Added
- Added `server.json` and `mcpName` for MCP Registry listing.

## [2.0.1] - 2026-10-03

### Fixed
- Added `repository`, `homepage`, and `bugs` fields to `package.json` for npm provenance.

## [2.0.0] - 2026-09-29

### Changed
- Major release trimming the server to the v2.0 catalog.

[3.0.1]: https://github.com/zeromodern/mcp-server-0mod/releases/tag/v3.0.1
[3.0.0]: https://github.com/zeromodern/mcp-server-0mod/releases/tag/v3.0.0
[2.0.2]: https://github.com/zeromodern/mcp-server-0mod/releases/tag/v2.0.2
[2.0.1]: https://github.com/zeromodern/mcp-server-0mod/releases/tag/v2.0.1
[2.0.0]: https://github.com/zeromodern/mcp-server-0mod/releases/tag/v2.0.0

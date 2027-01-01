# @zeromodern/mcp-server-0mod

[![npm](https://img.shields.io/npm/v/@zeromodern/mcp-server-0mod?style=flat-square)](https://www.npmjs.com/package/@zeromodern/mcp-server-0mod)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

**Zero-Trust Agent Firewall & Web Ingestion Gateway — no API keys.**

Connect any MCP-compatible AI agent (Claude Desktop, Cursor, custom agents) to 7 SSRF-validated, prompt-injection-aware edge tools for web ingestion, PII scrubbing, OCR, domain risk scoring, and batch triage. Every call settles autonomously per request via **x402 micropayments** in USDC on Base (`eip155:8453`) — no accounts, no API keys, no monthly subscriptions.

---

## Quickest Start: Native Streamable HTTP (Zero Install)

**Recommended.** Connect directly to the hosted Streamable HTTP MCP endpoint — nothing to install, always up to date:

```
https://api.0mod.com/mcp
```

### Claude Desktop / Cursor Config

Add a single entry to your MCP config (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "0mod": { "url": "https://api.0mod.com/mcp" }
  }
}
```

---

## Local Stdio Server (`npx` / Node.js)

If your client requires a local stdio transport or you want automatic client-side x402 signing from your own Base wallet:

```bash
npm install @zeromodern/mcp-server-0mod
```

### Claude Desktop / Cursor (stdio)

```json
{
  "mcpServers": {
    "0mod": {
      "command": "npx",
      "args": ["-y", "@zeromodern/mcp-server-0mod"],
      "env": {
        "PAYER_PRIVATE_KEY": "0x_your_base_wallet_private_key"
      }
    }
  }
}
```

### Run directly

```bash
PAYER_PRIVATE_KEY=0x_your_base_wallet_private_key npx -y @zeromodern/mcp-server-0mod
```

**Wallet prerequisites for paid calls:**
- **Network:** Base Mainnet (`eip155:8453`)
- **Asset:** USDC on Base
- **Env var:** `PAYER_PRIVATE_KEY` (also accepts `EVM_PRIVATE_KEY` or `X402_PRIVATE_KEY`)
- **Runtime:** Node.js >= 18

---

## Live Tool Catalog & Dynamic Pricing

All 7 live x402-api v2 SKUs. Pricing is dynamic and **never hardcoded** in this package — read live per-call pricing and settlement requirements directly from the HTTP 402 `PAYMENT-REQUIRED` header or query [`https://api.0mod.com/api/v1/discovery`](https://api.0mod.com/api/v1/discovery) for real-time discovery, schemas, and pricing.

| MCP Tool | Endpoint | Pricing | What It Does |
| :--- | :--- | :--- | :--- |
| `stealth_dom` | `/api/v1/stealth-dom` | Dynamic (HTTP 402 / discovery) | Headless edge web scraper returning raw HTML or clean Markdown (up to 10,000 chars); SSRF-validated, ~70ms edge fetch |
| `url_markdown` | `/api/v1/url-markdown` | Dynamic (HTTP 402 / discovery) | Hybrid edge fetch + headless JS rendering converting any public URL into clean LLM-ready Markdown |
| `airgap_scrub` | `/api/v1/airgap-scrub` | Dynamic (HTTP 402 / discovery) | Pre-LLM PII/PCI redaction plus single-pass security classifier prompt-injection guard; stateless, zero retention |
| `safe_fetch` | `/api/v1/safe-fetch` | Dynamic (HTTP 402 / discovery) | SSRF-validated edge Markdown extraction plus single-pass security classifier prompt-injection and content-trust scoring |
| `image_ocr_shrink` | `/api/v1/image-ocr-shrink` | Dynamic (HTTP 402 / discovery) | Vision OCR-to-Markdown extraction for public image URLs, capturing text and tables at ~95% fewer tokens |
| `domain_check` | `/api/v1/domain-check` | Dynamic (HTTP 402 / discovery) | Composite RDAP/WHOIS, DoH SPF/DMARC, TLS/redirect chain probe, and inline decision engine counterparty risk scoring |
| `clef_route` | `/api/v1/clef-route` | Dynamic (HTTP 402 / discovery) | Batch triage router powered by an inline decision engine; classifies 1–10 items (up to 16,000 tokens) in one request |

---

## Runnable Examples

Runnable scripts live in [`examples/`](./examples):

| Script | Description |
| :--- | :--- |
| [`examples/quick-start.mjs`](./examples/quick-start.mjs) | Connect to the local stdio MCP server, run the handshake, and list all 7 live tools |
| [`examples/safe-fetch.mjs`](./examples/safe-fetch.mjs) | Fetch and inspect an untrusted URL via `safe_fetch` (Markdown + prompt-injection scoring) |
| [`examples/batch-triage.mjs`](./examples/batch-triage.mjs) | Batch-classify multiple items in one call using `clef_route` and the inline decision engine |

Build first, then run any example:

```bash
npm run build
node examples/quick-start.mjs
PAYER_PRIVATE_KEY=0x... node examples/safe-fetch.mjs https://example.com
PAYER_PRIVATE_KEY=0x... node examples/batch-triage.mjs
```

---

## Why Teams Run 0mod in Production

Stop duct-taping scrapers, regex redactors, OCR APIs, and homegrown prompt-injection guards behind five separate SaaS keys.

- **One zero-trust gateway** sitting between untrusted web content and your LLM
- **No API keys or seats** — pay fractions of a cent per call over standard HTTP 402
- **Edge-fast & stateless** — built for autonomous agents, RAG pipelines, and security-sensitive ingestion

Explore live pricing, OpenAPI/discovery schemas, and gateway docs at **[api.0mod.com](https://api.0mod.com)** — or learn more about the platform at **[0mod.com](https://0mod.com)**.

---

## Troubleshooting

- **HTTP 402 returned:** Set `PAYER_PRIVATE_KEY` to a Base wallet funded with USDC so the client can sign x402 authorizations automatically.
- **Tool not found after upgrading from v2.x:** v3.0.0 is a breaking release aligned with the 7 live x402-api v2 SKUs. Retired v2 tools were removed; see [CHANGELOG.md](./CHANGELOG.md).
- **Prefer zero-install?** Switch your MCP config to the native Streamable HTTP endpoint at `https://api.0mod.com/mcp`.

## Release Process

See [RELEASING.md](./RELEASING.md) for release steps.

## License

MIT

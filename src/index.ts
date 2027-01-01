#!/usr/bin/env node
import { createRequire } from "node:module";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { x402Client } from "@x402/core/client";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { privateKeyToAccount } from "viem/accounts";

const require = createRequire(import.meta.url);
const pkg = require("../package.json");

const GATEWAY = "https://api.0mod.com/api/v1";

let cachedFetchClient: typeof fetch | null = null;

function getFetchClient(): typeof fetch {
  if (cachedFetchClient) return cachedFetchClient;
  const pkey =
    process.env.PAYER_PRIVATE_KEY ||
    process.env.EVM_PRIVATE_KEY ||
    process.env.X402_PRIVATE_KEY;
  if (!pkey) {
    cachedFetchClient = fetch;
    return fetch;
  }
  try {
    const client = new x402Client();
    const formattedKey = (pkey.startsWith("0x") ? pkey : `0x${pkey}`) as `0x${string}`;
    registerExactEvmScheme(client, { signer: privateKeyToAccount(formattedKey) });
    cachedFetchClient = wrapFetchWithPayment(fetch, client);
    return cachedFetchClient;
  } catch (err) {
    console.error("Failed to initialize x402 auto-payment client:", err);
    cachedFetchClient = fetch;
    return fetch;
  }
}

const server = new Server(
  {
    name: "@zeromodern/mcp-server-0mod",
    version: pkg.version,
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const TOOLS = [
  {
    name: "stealth_dom",
    description:
      "Headless edge web scraper returning raw HTML or clean Markdown (up to 10,000 chars). SSRF-validated, ~70ms edge fetch, no API key ($0.002 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Target public URL to fetch (SSRF-validated)",
        },
        format: {
          type: "string",
          enum: ["markdown", "html"],
          description: "Optional output format: markdown or html",
        },
        userAgent: {
          type: "string",
          description: "Optional custom User-Agent header",
        },
        timeout: {
          type: "number",
          description: "Optional request timeout in ms (default 5000)",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "url_markdown",
    description:
      "Hybrid edge fetch + headless JS rendering converting any public URL into clean LLM-ready Markdown with title, word_count, char_count, and rendered flag ($0.002 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Target public URL to convert to Markdown (SSRF-validated)",
        },
        render: {
          type: "boolean",
          description: "Force headless JS rendering (auto-triggered on empty SPA shells)",
        },
        userAgent: {
          type: "string",
          description: "Optional custom User-Agent header",
        },
        timeout: {
          type: "number",
          description: "Optional request timeout in ms (default 5000)",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "airgap_scrub",
    description:
      "Pre-LLM PII/PCI redaction plus single-pass security classifier prompt-injection guard. Scrubs SSNs, cards, phones, addresses, emails, and ZIPs with zero retention ($0.005 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        text: {
          type: "string",
          description: "Text payload to sanitize and guard",
        },
        strictMode: {
          type: "boolean",
          description: "Enable deep redaction for names and bios",
        },
        guardInjection: {
          type: "boolean",
          description: "Run single-pass prompt-injection scoring on scrubbed text (default true)",
        },
      },
      required: ["text"],
    },
  },
  {
    name: "safe_fetch",
    description:
      "SSRF-validated edge Markdown extraction plus single-pass security classifier prompt-injection and content-trust scoring before untrusted web content reaches an LLM ($0.008 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Target public URL to fetch and score (SSRF-validated)",
        },
        render: {
          type: "boolean",
          description: "Force headless JS rendering",
        },
        userAgent: {
          type: "string",
          description: "Optional custom User-Agent header",
        },
        timeout: {
          type: "number",
          description: "Optional request timeout in ms (default 5000)",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "image_ocr_shrink",
    description:
      "Vision OCR-to-Markdown extraction from public image URLs, capturing clean text and tables while cutting token usage by ~95% ($0.008 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        imageUrl: {
          type: "string",
          description: "Public image URL to parse",
        },
      },
      required: ["imageUrl"],
    },
  },
  {
    name: "domain_check",
    description:
      "Composite RDAP/WHOIS, DoH SPF/DMARC, TLS/redirect chain probe, and inline decision engine counterparty risk scoring ($0.015 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        domain: {
          type: "string",
          description: "Target domain name (e.g. example.com)",
        },
      },
      required: ["domain"],
    },
  },
  {
    name: "clef_route",
    description:
      "Batch triage router powered by an inline decision engine. Scores or classifies 1-10 items (up to 16,000 total input tokens) in one request using structured or shorthand questions ($0.020 USDC).",
    inputSchema: {
      type: "object",
      properties: {
        items: {
          type: "array",
          description: "Array of 1-10 items: [{ id, state }]",
          items: {
            type: "object",
            properties: {
              id: { type: "string", description: "Unique item identifier" },
              state: { type: "string", description: "Text/content to evaluate" },
            },
            required: ["id", "state"],
          },
        },
        questions: {
          description:
            "Structured question map or array of \"id|instructions[:criteria]\" shorthand strings",
        },
        model: {
          type: "string",
          description: "Optional model variant: \"clef\" (default) or \"clef-flash\"",
        },
      },
      required: ["items", "questions"],
    },
  },
];

const ENDPOINT_MAP: Record<string, string> = {
  stealth_dom: `${GATEWAY}/stealth-dom`,
  url_markdown: `${GATEWAY}/url-markdown`,
  airgap_scrub: `${GATEWAY}/airgap-scrub`,
  safe_fetch: `${GATEWAY}/safe-fetch`,
  image_ocr_shrink: `${GATEWAY}/image-ocr-shrink`,
  domain_check: `${GATEWAY}/domain-check`,
  clef_route: `${GATEWAY}/clef-route`,
};

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const targetUrl = ENDPOINT_MAP[name];
  if (!targetUrl) {
    throw new Error(`Unknown tool: ${name}`);
  }

  try {
    const fetchFn = getFetchClient();
    const response = await fetchFn(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(args || {}),
    });

    if (response.status === 402) {
      let paymentInfo: unknown = {};
      const paymentHeader =
        response.headers.get("payment-required") ||
        response.headers.get("x-payment-response");
      try {
        paymentInfo = await response.json();
      } catch {
        paymentInfo = { raw: await response.text() };
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                error: true,
                status: 402,
                message:
                  "HTTP 402 Payment Required — x402 payment verification required",
                paymentHeader,
                paymentRequirements: paymentInfo,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (!response.ok) {
      const errorText = await response.text();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                error: true,
                status: response.status,
                message: `Gateway call failed with status ${response.status}`,
                details: errorText.slice(0, 500),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    const data = await response.json();
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              error: true,
              message: "Network request to gateway failed",
              details: message,
            },
            null,
            2
          ),
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);

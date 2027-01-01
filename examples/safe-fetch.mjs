#!/usr/bin/env node
/**
 * Safe Fetch example: fetch a public URL and score it for indirect
 * prompt-injection attacks with the single-pass security classifier.
 *
 * Usage:
 *   npm run build
 *   PAYER_PRIVATE_KEY=0x... node examples/safe-fetch.mjs https://example.com
 *
 * Without PAYER_PRIVATE_KEY the gateway returns HTTP 402 with x402 payment
 * requirements so you can inspect the exact price and settlement details.
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const targetUrl = process.argv[2] || "https://example.com";

async function main() {
  const transport = new StdioClientTransport({
    command: "node",
    args: ["./build/index.js"],
    env: { ...process.env },
  });

  const client = new Client(
    { name: "0mod-safe-fetch-example", version: "3.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  try {
    console.log(`Calling safe_fetch on ${targetUrl}...\n`);
    const result = await client.callTool({
      name: "safe_fetch",
      arguments: { url: targetUrl },
    });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

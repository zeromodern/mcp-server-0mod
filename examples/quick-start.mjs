#!/usr/bin/env node
/**
 * Quick-start example: connect to @zeromodern/mcp-server-0mod over stdio
 * and list all 7 live Zero-Trust Agent Firewall & Web Ingestion tools.
 *
 * Usage:
 *   npm run build
 *   node examples/quick-start.mjs
 *
 * Tip: For zero-install usage in Claude Desktop / Cursor, point directly to
 * the native Streamable HTTP endpoint: https://api.0mod.com/mcp
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function main() {
  const transport = new StdioClientTransport({
    command: "node",
    args: ["./build/index.js"],
    env: { ...process.env },
  });

  const client = new Client(
    { name: "0mod-quick-start", version: "3.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    console.log(`Connected! Found ${tools.length} live 0mod tools:\n`);
    for (const tool of tools) {
      console.log(`- ${tool.name}: ${tool.description}`);
    }
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

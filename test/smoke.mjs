#!/usr/bin/env node
/**
 * Dependency-light smoke test for @zeromodern/mcp-server-0mod v3.0.1.
 *
 * Spawns `node build/index.js` exactly as npx/npm-shim does, drives a real
 * MCP handshake over STDIO, asserts the exact 7-SKU live tool surface, and
 * enforces zero hardcoded price literals across published files.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const entry = join(root, "build", "index.js");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const serverJson = JSON.parse(readFileSync(join(root, "server.json"), "utf8"));

const EXPECTED_TOOLS = [
  "airgap_scrub",
  "clef_route",
  "domain_check",
  "image_ocr_shrink",
  "safe_fetch",
  "stealth_dom",
  "url_markdown",
];

// Assert package.json and server.json versions stay in sync.
assert.strictEqual(pkg.version, "3.0.1", `expected package.json version 3.0.1, got ${pkg.version}`);
assert.strictEqual(serverJson.version, pkg.version, `server.json version mismatch: ${serverJson.version}`);
assert.strictEqual(serverJson.packages?.[0]?.version, pkg.version, "server.json package version mismatch");

// Assert zero hardcoded price literals (e.g. $0.002, $0.015, 0.002 USDC) in source, docs, and metadata.
const filesToCheck = [
  "README.md",
  "CHANGELOG.md",
  "package.json",
  "server.json",
  ...readdirSync(join(root, "src")).map((f) => join("src", f)),
  ...readdirSync(join(root, "examples")).map((f) => join("examples", f)),
];
const pricePattern = /\$\d+\.\d+|\b\d+\.\d+\s*USDC\b/gi;
for (const rel of filesToCheck) {
  const content = readFileSync(join(root, rel), "utf8");
  const matches = content.match(pricePattern);
  assert.strictEqual(
    matches,
    null,
    `hardcoded price literal found in ${rel}: ${matches?.join(", ")}`
  );
}

// Assert the bin entry is self-launching (shebang survives the tsc build).
const head = readFileSync(entry, "utf8").split("\n", 1)[0];
assert.strictEqual(head, "#!/usr/bin/env node", `build/index.js is missing the node shebang (got: ${head})`);

const child = spawn(process.execPath, [entry], { stdio: ["pipe", "pipe", "pipe"] });
let buffer = "";
const pending = new Map();

child.stdout.on("data", (chunk) => {
  buffer += chunk.toString();
  let idx;
  while ((idx = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    try {
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    } catch {
      /* ignore non-JSON stdout noise */
    }
  }
});

function send(obj) {
  child.stdin.write(JSON.stringify(obj) + "\n");
}

function request(id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${method}`)), 10000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    send({ jsonrpc: "2.0", id, method, params });
  });
}

try {
  const init = await request(1, "initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "smoke", version: "1.0.0" },
  });
  assert.ok(init.result, "initialize returned no result");
  assert.strictEqual(init.result.serverInfo?.version, pkg.version, "serverInfo.version mismatch");
  send({ jsonrpc: "2.0", method: "notifications/initialized" });

  const list = await request(2, "tools/list", {});
  const tools = list.result?.tools ?? [];
  const names = tools.map((t) => t.name).sort();

  assert.deepStrictEqual(names, EXPECTED_TOOLS, `unexpected tool list: ${names.join(", ")}`);
  assert.ok(!names.some((n) => n.startsWith("crypto_")), "retired crypto_* tool still present");
  assert.ok(!names.includes("dex_price_summary"), "retired dex_price_summary tool still present");

  console.log("smoke: mcp-server-0mod v" + pkg.version + " launched via build/index.js; tools =", tools.length);
  console.log("smoke: tool names =", names.join(", "));
  console.log("SMOKE PASS: @zeromodern/mcp-server-0mod");
} finally {
  child.kill("SIGTERM");
}

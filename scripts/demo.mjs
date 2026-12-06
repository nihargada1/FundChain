// One command to run everything: `npm run demo`
//   1. compiles the contract   2. starts a local blockchain
//   3. deploys the contract    4. serves the website at http://localhost:3000
import { spawn, spawnSync } from "child_process";
import http from "http";
import fs from "fs";
import path from "path";
import { deploy } from "./deploy.mjs";

const CHAIN_PORT = process.env.CHAIN_PORT || 8545;
const WEB_PORT = process.env.WEB_PORT || 3000;
const RPC_URL = `http://127.0.0.1:${CHAIN_PORT}`;

console.log("1/4 Compiling contract...");
if (spawnSync("npx", ["hardhat", "compile", "--quiet"], { stdio: "inherit" }).status !== 0) process.exit(1);

console.log("2/4 Starting local blockchain...");
const chain = spawn("npx", ["hardhat", "node", "--port", String(CHAIN_PORT)], { stdio: ["ignore", "pipe", "inherit"] });
chain.stdout.on("data", () => {}); // hide the node's per-request logs
chain.on("exit", (code) => { console.log(`Blockchain stopped (code ${code}). Is port ${CHAIN_PORT} already in use?`); process.exit(1); });
process.on("SIGINT", () => { chain.kill(); process.exit(0); });
await waitForChain();

console.log("3/4 Deploying FundChain...");
const config = await deploy(RPC_URL);
console.log(`    Contract address: ${config.address}`);

console.log("4/4 Starting website...");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
http.createServer((req, res) => {
  // The website asks for /config.js to learn the contract address and network
  if (req.url === "/config.js") {
    res.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store" });
    return res.end(`export const CONFIG = ${JSON.stringify(config, null, 2)};`);
  }
  const file = path.join("frontend", req.url === "/" ? "index.html" : path.normalize(req.url.split("?")[0]));
  if (!file.startsWith("frontend") || !fs.existsSync(file)) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "text/plain", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
}).listen(WEB_PORT);

console.log(`
✅ FundChain is running!
   Open in Chrome:  http://localhost:${WEB_PORT}
   Keep this terminal open. Press Ctrl + C to stop.
`);

async function waitForChain() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(RPC_URL, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }) });
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Local blockchain did not start");
}

import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.13.4/dist/ethers.min.js";
// Written automatically by `npm run demo`: contract address + which blockchain to use
import { CONFIG } from "./config.js";

// ABI = the "menu" of contract functions, so JavaScript knows how to call them
const ABI = [
  "function createCampaign(string title, string description, uint256 goal, uint256 durationMinutes) returns (uint256)",
  "function contribute(uint256 id) payable",
  "function refund(uint256 id)",
  "function createRequest(uint256 id, string description, uint256 amount)",
  "function approveRequest(uint256 id, uint256 requestId)",
  "function finalizeRequest(uint256 id, uint256 requestId)",
  "function campaignCount() view returns (uint256)",
  "function campaigns(uint256) view returns (address creator, string title, string description, uint256 goal, uint256 deadline, uint256 raised, uint256 released)",
  "function contributions(uint256, address) view returns (uint256)",
  "function hasApproved(uint256, uint256, address) view returns (bool)",
  "function getRequests(uint256 id) view returns (tuple(string description, uint256 amount, uint256 approvalWeight, bool executed)[])",
];

let provider, contract, account;

const $ = (id) => document.getElementById(id);
const short = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const eth = (wei) => ethers.formatEther(wei);
// Titles/descriptions come from the blockchain (anyone can write them), so escape before rendering
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (html) => { $("status").innerHTML = html; };

// ------------------------------------------------------------------ wallet

async function connect() {
  if (!window.ethereum) return alert("Please install MetaMask in Chrome first.");
  await window.ethereum.request({ method: "eth_requestAccounts" }); // MetaMask popup: "Connect?"
  await switchNetwork();

  provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  account = await signer.getAddress();
  contract = new ethers.Contract(CONFIG.address, ABI, signer);

  $("account").textContent = short(account);
  $("connectBtn").textContent = "Connected";
  $("localTools").hidden = !CONFIG.local;
  await refresh();
}

// Ask MetaMask to use our blockchain; if MetaMask doesn't know it yet, add it
async function switchNetwork() {
  try {
    await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CONFIG.chainId }] });
  } catch (err) {
    if (err.code !== 4902 && err?.data?.originalError?.code !== 4902) throw err;
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{ chainId: CONFIG.chainId, chainName: CONFIG.chainName, rpcUrls: [CONFIG.rpcUrl],
                 nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 } }],
    });
  }
}

// ------------------------------------------------------------------ transactions

// Sends a transaction: MetaMask popup -> wait for block -> refresh the page data
async function send(label, makeTx) {
  if (!contract) return alert("Connect MetaMask first.");
  try {
    setStatus(`${label}: confirm in MetaMask…`);
    const tx = await makeTx();
    setStatus(`${label}: waiting for the block…`);
    await tx.wait();
    const link = CONFIG.explorer ? ` <a href="${CONFIG.explorer}/tx/${tx.hash}" target="_blank">view tx</a>` : ` <span class="muted">tx ${short(tx.hash)}</span>`;
    setStatus(`✅ ${label} done.${link}`);
    await refresh();
  } catch (err) {
    setStatus(`❌ ${label} failed: ${esc(err.reason || err.shortMessage || err.message)}`);
  }
}

// ------------------------------------------------------------------ reading data

async function refresh() {
  const [balance, block, count] = await Promise.all([
    provider.getBalance(account),
    provider.getBlock("latest"),
    contract.campaignCount(),
  ]);
  $("balance").textContent = `${Number(eth(balance)).toFixed(3)} ETH`;
  const now = block.timestamp; // use blockchain time, not computer time

  const cards = [];
  for (let id = Number(count) - 1; id >= 0; id--) {
    const [c, requests, mine] = await Promise.all([
      contract.campaigns(id),
      contract.getRequests(id),
      contract.contributions(id, account),
    ]);
    cards.push(renderCampaign(id, c, requests, mine, now));
  }
  $("campaigns").innerHTML = cards.join("") || `<p class="muted">No campaigns yet. Create the first one!</p>`;
}

function renderCampaign(id, c, requests, mine, now) {
  const open = now < Number(c.deadline);
  const success = c.raised >= c.goal;
  const isCreator = c.creator.toLowerCase() === account.toLowerCase();
  const pct = Math.min(100, Number((c.raised * 100n) / c.goal));
  const minsLeft = Math.ceil((Number(c.deadline) - now) / 60);
  const badge = open
    ? `<span class="badge">Open · ${minsLeft} min left</span>`
    : success ? `<span class="badge ok">Goal reached</span>` : `<span class="badge bad">Failed – refunds open</span>`;

  let actions = "";
  if (open) {
    actions = `<div class="row"><input id="amt-${id}" type="number" step="0.1" placeholder="ETH" />
      <button data-action="contribute" data-id="${id}">Back this</button></div>`;
  } else if (!success && mine > 0n) {
    actions = `<button data-action="refund" data-id="${id}">Refund my ${eth(mine)} ETH</button>`;
  } else if (success && isCreator) {
    actions = `<div class="row"><input id="rdesc-${id}" placeholder="Spend on (e.g. Speaker rental)" />
      <input id="ramt-${id}" type="number" step="0.1" placeholder="ETH" style="max-width:120px" />
      <button data-action="request" data-id="${id}">Request funds</button></div>`;
  }

  const reqHtml = requests.map((r, rid) => {
    const approval = c.raised > 0n ? Number((r.approvalWeight * 100n) / c.raised) : 0;
    let btn = "";
    if (r.executed) btn = `<span class="badge ok">Paid out</span>`;
    else if (isCreator) btn = `<button data-action="finalize" data-id="${id}" data-rid="${rid}">Withdraw</button>`;
    if (!r.executed && mine > 0n) btn = `<button class="secondary" data-action="approve" data-id="${id}" data-rid="${rid}">Approve</button>` + btn;
    return `<div class="request row" style="justify-content:space-between">
      <div><b>Request #${rid}</b>: ${esc(r.description)} – ${eth(r.amount)} ETH
      <div class="bar small"><div style="width:${approval}%"></div></div>
      <div class="muted">${approval}% of backers' ETH approved (needs more than 50%)</div></div><div class="row">${btn}</div></div>`;
  }).join("");

  return `<div class="card">
    <div class="row" style="justify-content:space-between"><h2>#${id} ${esc(c.title)}</h2>${badge}</div>
    <p class="muted">${esc(c.description)}</p>
    <div class="bar"><div style="width:${pct}%"></div></div>
    <p>${eth(c.raised)} / ${eth(c.goal)} ETH raised · ${eth(c.released)} ETH released · creator ${short(c.creator)}${isCreator ? " <b>(you)</b>" : ""}</p>
    <p class="muted">You contributed: ${eth(mine)} ETH</p><br />
    ${actions}${reqHtml}
  </div>`;
}

// ------------------------------------------------------------------ local demo helpers
// These talk to the local Hardhat blockchain directly. They do not exist on a real network.

async function localRpc(method, params) {
  await fetch(CONFIG.rpcUrl, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
}

async function faucet() {
  await localRpc("hardhat_setBalance", [account, "0x" + ethers.parseEther("10").toString(16)]);
  setStatus("✅ Your account now has 10 test ETH.");
  await refresh();
}

async function skipTime() {
  await localRpc("evm_increaseTime", [300]);
  await localRpc("evm_mine", []);
  setStatus("⏩ Blockchain time moved forward 5 minutes.");
  await refresh();
}

// ------------------------------------------------------------------ buttons

const safe = (fn) => () => fn().catch((e) => setStatus(`❌ ${esc(e.message)}`));
$("connectBtn").addEventListener("click", safe(connect));
$("faucetBtn").addEventListener("click", safe(faucet));
$("skipBtn").addEventListener("click", safe(skipTime));

$("createForm").addEventListener("submit", (e) => {
  e.preventDefault();
  send("Create campaign", () => contract.createCampaign(
    $("title").value, $("description").value, ethers.parseEther($("goal").value), BigInt($("duration").value)
  ));
});

// One click handler for all buttons inside campaign cards
$("campaigns").addEventListener("click", (e) => {
  const { action, id, rid } = e.target.dataset;
  if (!action) return;
  if (action === "contribute") send("Contribute", () => contract.contribute(id, { value: ethers.parseEther($(`amt-${id}`).value) }));
  if (action === "refund") send("Refund", () => contract.refund(id));
  if (action === "request") send("Create request", () => contract.createRequest(id, $(`rdesc-${id}`).value, ethers.parseEther($(`ramt-${id}`).value)));
  if (action === "approve") send("Approve", () => contract.approveRequest(id, rid));
  if (action === "finalize") send("Withdraw", () => contract.finalizeRequest(id, rid));
});

// Switching account or network in MetaMask reloads the page
window.ethereum?.on("accountsChanged", () => location.reload());
window.ethereum?.on("chainChanged", () => location.reload());

// If this site was already connected before, reconnect automatically after a reload
window.ethereum?.request({ method: "eth_accounts" }).then((accounts) => { if (accounts.length) safe(connect)(); });

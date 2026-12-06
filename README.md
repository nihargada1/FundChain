# FundChain: Crowdfunding Where Backers Vote to Release Funds

A decentralized crowdfunding dApp. People pay ETH into a campaign, and the money stays **locked in the smart contract**.
The creator cannot just take it. For each expense, they make a **spending request**, such as "0.005 ETH for speaker rental".
The money is released only if backers holding **more than 50% of the raised ETH** vote yes.
If the goal isn't reached by the deadline, every backer can **get a refund**.

**Real-world problem it solves:** with normal crowdfunding (Ketto, GoFundMe, college fest collections) you donate and then
hope the money is used properly. Here the rules are enforced by code, and every rupee/ETH is traceable on Etherscan.

---

## 1. How this differs from the reference projects

| Reference project | What it did | What FundChain does differently |
|---|---|---|
| Web3 Portfolio | Portfolio site + "donate ETH" popup (one simple transfer) | Money is **held by the contract** with rules: deadline, goal, refunds, voting |
| Lottery dApp | Enter → manager picks winner (randomness from block data, which can be manipulated) | No randomness needed. Decisions are made by **contribution-weighted voting** |
| FLIPCOINS loyalty | ERC-20 token idea, mostly UI mockups + a wallet generator | Every feature shown in the UI is **actually implemented on-chain** |

**Outdated parts of those reports you should NOT copy:**
- **Rinkeby** and **Polygon Mumbai** testnets are shut down. Use **Sepolia**.
- **Truffle/Ganache** have been discontinued. Use **Remix** (simplest) or Hardhat/Foundry.
- `web3.js` is deprecated. This project uses **ethers.js v6**.

---

## 2. Project structure

```
remix/
├── contracts/FundChain.sol   ← smart contract (Solidity)
├── frontend/index.html       ← UI
├── frontend/app.js           ← connects UI ↔ MetaMask ↔ contract (ethers.js)
└── README.md                 ← this guide
```

No `npm install` is needed for the frontend: ethers.js loads from a CDN.

---

## 3. Step-by-step: run it yourself

### Step 1: Set up MetaMask and get test ETH
1. Install the **MetaMask** browser extension and create a wallet.
2. In MetaMask, turn on *Show test networks* and select **Sepolia**.
3. Get free Sepolia ETH from a faucet. Search "Sepolia faucet": Google Cloud Web3 faucet, Alchemy, or Chainlink faucets all work.
4. Create **2–3 accounts** in MetaMask (Account 1 = creator, Accounts 2–3 = backers) and send each a little Sepolia ETH.
   You need these for the demo.

### Step 2: Deploy the contract with Remix
1. Open **https://remix.ethereum.org**.
2. Create a file `FundChain.sol` and paste in the contents of [contracts/FundChain.sol](contracts/FundChain.sol).
3. **Solidity Compiler** tab → compiler `0.8.20` or newer → **Compile**.
4. **Deploy & Run** tab → Environment: **Injected Provider – MetaMask** (check that it says Sepolia, chain 11155111).
5. Click **Deploy** → confirm in MetaMask.
6. Under *Deployed Contracts*, copy the contract **address**.

> Tip: before going to Sepolia, you can test everything instantly with Environment = **Remix VM**. It's free and has 10 fake accounts.

### Step 3: Connect the frontend
1. Open [frontend/app.js](frontend/app.js) and replace `0xYourContractAddressHere` with your address.
2. Serve the folder. MetaMask doesn't work on `file://` pages, so use a local server:
   ```bash
   cd frontend
   npx serve .          # or: python3 -m http.server 8000
   ```
   Or use the **Live Server** extension in VS Code.
3. Open the URL it prints, then click **Connect MetaMask**.

### Step 4: Demo script (for your viva / screenshots)
Use short durations (2–5 minutes) so you can show the whole lifecycle live.

1. **Account 1:** create campaign "College Fest Sound System", goal `0.01` ETH, duration `3` min.
2. **Account 2:** back it with `0.006` ETH. **Account 3:** back it with `0.005` ETH. The progress bar fills.
3. Wait for the deadline → the badge changes to **Goal reached**.
4. **Account 1:** create a request "Speaker rental", `0.004` ETH.
5. **Account 3:** approve → 45%, so the creator still **can't** withdraw (show this!).
6. **Account 2:** approve → 100%, so **Withdraw** appears for Account 1 → click it → ETH arrives in the creator's wallet.
7. Create a second campaign with a goal that's too high → after the deadline, backers click **Refund**.
8. Open the Etherscan links in the status box to show that every step is recorded on-chain.

---

## 4. How the smart contract works

| Function | Who calls it | What it does |
|---|---|---|
| `createCampaign(title, desc, goal, minutes)` | Anyone | Starts a campaign with a goal (wei) and deadline |
| `contribute(id)` *payable* | Anyone, before deadline | Adds ETH; records how much each backer gave |
| `refund(id)` | Backer, after a **failed** campaign | Returns that backer's ETH |
| `createRequest(id, desc, amount)` | Creator, after a **successful** campaign | Proposes a spending milestone |
| `approveRequest(id, reqId)` | Backers | Vote yes; vote weight = amount contributed |
| `finalizeRequest(id, reqId)` | Creator | Pays out if approval > 50% of raised ETH |

**Blockchain concepts it demonstrates** (good to mention in your report/viva):
- `payable` functions and holding ETH in a contract (escrow)
- `struct`, arrays, nested `mapping`s
- `modifier`s for access control (`onlyCreator`, `exists`)
- `event`s for transparency (visible on Etherscan's *Events* tab)
- `block.timestamp` for deadlines
- **Security:** the checks-effects-interactions pattern plus a reentrancy guard on every function that sends ETH, and HTML-escaping of on-chain text in the UI (since anyone can write anything to the chain)
- **Fairness design:** requests can only be created *after* funding closes, so no one can change their vote weight later

---

## 5. Make it even more "yours" (optional upgrades)

Pick 1–2 if you have time:
- **Reward NFT:** mint an ERC-721 "Backer Badge" to every contributor (use OpenZeppelin in Remix).
- **IPFS images:** upload a campaign poster to IPFS (e.g. Pinata) and store the CID in the contract.
- **Request voting deadline:** let backers also *reject* requests, and mark them failed after N minutes.
- **Leaderboard:** read `Contributed` events with `contract.queryFilter(...)` and show top backers.
- **Theme it:** instead of generic crowdfunding, frame it as "Transparent College Club Fund", "Disaster Relief Fund"
  or "Hostel Mess Fund". Same contract, different story.
- **Deploy the frontend** for free on Netlify/Vercel (drag-and-drop the `frontend` folder).

---

## 6. Writing the report (same template as the samples)

| Section | What to write |
|---|---|
| **Project Title** | FundChain: A Transparent, Vote-Governed Crowdfunding dApp |
| **Need of project** | Donors can't verify how money is used; creators can disappear with funds; there's no refund guarantee. |
| **Outcomes** | Escrowed funds, automatic refunds, contribution-weighted voting, full on-chain audit trail, working dApp on Sepolia |
| **Technology used** | Solidity 0.8, Remix IDE, MetaMask, ethers.js v6, HTML/CSS/JS, Sepolia testnet, Etherscan |
| **S/W & H/W** | Browser with MetaMask, VS Code, Node.js (only for `npx serve`), any laptop |
| **Project description** | Section 4 of this guide (function table + concepts) |
| **Steps to run** | Section 3 of this guide |
| **Code with explanation** | Paste `FundChain.sol` and explain each function with a short paragraph; add key parts of `app.js` (connect, send, loadCampaigns) |
| **GUI snapshots** | (1) Remix deployment (2) Empty UI + connect (3) Campaign created (4) MetaMask contribute popup (5) Goal reached (6) Request with 45% approval (blocked) (7) After 100% approval + withdraw (8) Refund on failed campaign (9) Etherscan transaction/events page |
| **Conclusion** | Smart contracts can replace trust in a middleman with transparent, enforceable rules for group funding. |

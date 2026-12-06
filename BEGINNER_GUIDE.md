# Complete Beginner Guide: Build and Demo FundChain

> **How to read this nicely:** in VS Code, press **Cmd + Shift + V** while this file is open. It will show with proper formatting.
>
> Do the parts **in order**. Don't skip ahead. If something doesn't match what you see, stop and ask Claude, and paste the error or describe the screen.

**Roadmap (about 3–4 hours total, can be split across days)**

| Part | What you do | Time |
|---|---|---|
| 0 | Understand the basic ideas (just reading) | 15 min |
| 1 | Install MetaMask (your crypto wallet) | 10 min |
| 2 | Practice the whole project in Remix, **no money needed** | 45 min |
| 3 | Get free test ETH | 15–30 min |
| 4 | Put your contract on the real test blockchain (Sepolia) | 15 min |
| 5 | Run the website | 15 min |
| 6 | Do the full demo + take screenshots | 30 min |
| 7 | Understand the code (for viva) | 30 min |
| 8 | Common errors and fixes | as needed |
| 9 | Likely viva questions | 15 min |

---

## Part 0: The basic ideas in plain words

Read this once. You don't need to memorize it.

| Word | Simple meaning |
|---|---|
| **Blockchain** | A shared notebook copied on thousands of computers. Once something is written, nobody can erase or change it. |
| **Ethereum** | A blockchain that can also run small programs. |
| **ETH (Ether)** | The money of Ethereum. |
| **Wei** | The smallest piece of ETH, like paise for a rupee but much smaller. **1 ETH = 1,000,000,000,000,000,000 wei** (1 followed by 18 zeros). Smart contracts always count in wei. |
| **Wallet / MetaMask** | A browser extension that holds your account and signs (approves) your actions. Like a UPI app for Ethereum. |
| **Account / Address** | Your ID on the blockchain, e.g. `0x48F7...74d8`. Like a bank account number. Safe to share. |
| **Secret Recovery Phrase** | 12 words that control your wallet. Like your ATM PIN + password combined. **Never share it with anyone, ever.** |
| **Smart contract** | A program that lives on the blockchain. Once deployed, it runs exactly as written and nobody can change it. Ours is `FundChain.sol`. |
| **Solidity** | The programming language used to write smart contracts (`.sol` files). |
| **Deploy** | Uploading your smart contract to the blockchain. It then gets its own address. |
| **Transaction** | Any action that *changes* something on the blockchain (send ETH, create a campaign, vote). MetaMask asks you to confirm each one. |
| **Gas fee** | A small fee paid for every transaction, to the computers running the blockchain. |
| **Testnet (Sepolia)** | A practice copy of Ethereum where ETH is **free and worthless**. We use it so you never spend real money. |
| **Faucet** | A website that gives free testnet ETH. |
| **Remix** | A website where you write, test and deploy smart contracts. No installation needed. |
| **Remix VM** | A fake blockchain *inside* Remix with 10 accounts that each have 100 fake ETH. Perfect for practice. |
| **Frontend** | The website people click on (`index.html` + `app.js`). It talks to the contract through MetaMask. |
| **Etherscan** | A website where anyone can look up any transaction. It is proof that things really happened on the blockchain. |

**What our project does, as a story:**
> Riya wants 0.01 ETH for the college fest sound system. She creates a campaign. Amit gives 0.006 and Neha gives 0.005.
> The money sits **locked inside the contract**, and Riya can't touch it. To spend 0.004 ETH on speakers, she must ask.
> Amit and Neha vote. Once voters holding more than half the money say yes, the contract sends Riya the 0.004 ETH.
> If the goal had **not** been reached by the deadline, Amit and Neha could take their money back.

---

## Part 1: Install MetaMask

> ⚠️ Use **Google Chrome** (already on your Mac). MetaMask does not work well in Safari.

1. Open **Chrome** and go to **https://metamask.io**. Only install from this official site, because fake MetaMask extensions exist.
2. Click **Download** → **Install MetaMask for Chrome** → **Add to Chrome** → **Add extension**.
3. Click the **puzzle-piece icon 🧩** at the top-right of Chrome → click the **pin 📌** next to MetaMask so the fox icon always shows.
4. A MetaMask tab opens. Tick the agreement box → **Create a new wallet**.
5. Choose a password (for this computer only) → **Create**.
6. It shows your **Secret Recovery Phrase** (12 words). Write them on paper and keep them safe. Confirm the words it asks for.
   - This wallet is only for testing, but still **never type these words into any website**.
7. Done! Click the fox 🦊 icon, and you'll see "Account 1" with 0 ETH.

### 1b. Turn on the test network

**Newer MetaMask** (home screen shows "All default networks" and Ethereum/Solana/Bitcoin):
1. Click **☰** (top-right) → **Settings** → **Advanced** → turn ON **Show test networks**.
2. Go back home → click **"All default networks"** → in the **Custom / Test networks** section choose **Sepolia**.
3. You should see **SepoliaETH** (balance 0 for now, which is fine).

**Older MetaMask** (network dropdown at the top-left):
1. Click the network dropdown → turn ON **Show test networks** → select **Sepolia**.

> Can't find it? Don't get stuck here. Part 2 doesn't need MetaMask, and later Remix and the website ask MetaMask to switch to Sepolia automatically. You just click **Approve**.

### 1c. Create 2 more accounts (you need 3 people for the demo)
1. Click the fox → click **Account 1** at the top → **+ Add account or hardware wallet** → **Add a new Ethereum account** → name it `Account 2` → **Add account**.
2. Repeat to create `Account 3`.

We'll use them like this:
- **Account 1** = campaign creator (Riya)
- **Account 2** = backer (Amit)
- **Account 3** = backer (Neha)

✅ **Part 1 done** when you see 3 accounts on the Sepolia network.

---

## Part 2: Practice everything in Remix (fake blockchain, no money needed)

This is the most important part. You'll learn how the contract works before using the website.

### 2a. Open Remix and add the contract
1. In Chrome, go to **https://remix.ethereum.org** (wait for it to load).
2. On the left there's a **File Explorer** 📄. Click the **contracts** folder, then the **"Create new file"** icon (little page with +).
3. Name it `FundChain.sol` and press Enter.
4. In VS Code, open `contracts/FundChain.sol`, select all (**Cmd + A**), copy (**Cmd + C**).
5. In Remix, click into the empty file and paste (**Cmd + V**). Press **Cmd + S** to save.

### 2b. Compile (check the code and turn it into machine code)
1. On Remix's far-left bar, click the **Solidity Compiler** icon (looks like an "S" shape, 3rd icon).
2. **Compiler** dropdown: pick any version starting with **0.8.2x** (e.g. 0.8.26).
3. Click the blue **Compile FundChain.sol** button.
4. A **green tick ✅** appears on the icon. Success!
   (Red errors mean the paste went wrong. Re-copy the whole file.)

### 2c. Deploy to the fake blockchain
1. Click the **Deploy & Run Transactions** icon (Ethereum logo with an arrow, 4th icon).
2. **Environment:** choose **Remix VM** (any version, e.g. "Remix VM (Cancun)").
3. **Account:** you'll see `0x5B3...eddC4 (100 ether)`. That's fake Account A with 100 fake ETH.
4. **Contract:** should show `FundChain - contracts/FundChain.sol`.
5. Click the orange **Deploy** button.
6. Under **Deployed Contracts** at the bottom, click the **›** arrow next to `FUNDCHAIN AT 0x...` to expand it.
   You now see buttons for every function:
   - **Orange** = sends money (payable)
   - **Red/yellow** = changes data (costs gas)
   - **Blue** = only reads data (free)

> 💡 **Remix only accepts amounts in wei**, so you'll type long numbers. Use these (copy carefully):
> - 10 ETH = `10000000000000000000` (1 and 19 zeros)
> - 4 ETH = `4000000000000000000` (4 and 18 zeros)

### 2d. Play the full story

Use the **ACCOUNT** dropdown at the top of the Deploy panel to "become" different people. Pick 3 accounts and remember them:
**Acc A** (first), **Acc B** (second), **Acc C** (third).

**Step 1: Acc A creates a campaign**
1. Account dropdown → **Acc A**.
2. Click the **▾** next to `createCampaign` to open its fields:
   - title: `College Fest Sound System`
   - description: `Speakers and mic for fest`
   - goal: `10000000000000000000` (10 ETH)
   - durationMinutes: `3`
3. Click **transact**. In the bottom console, a green ✅ line appears. Click it to see details.
4. Check it: type `0` in the blue `campaigns` box → click it. You'll see the title, goal, deadline, and so on.

**Step 2: Acc B and Acc C contribute**
1. Account → **Acc B**.
2. Near the top, find **VALUE**. Type `6` and change the unit dropdown from **Wei** to **Ether**.
3. Type `0` in the `contribute` box → click **contribute**.
4. Account → **Acc C**. VALUE `5` **Ether** → `contribute` with `0`.
5. ⚠️ **Set VALUE back to 0** now. Otherwise every later click sends money.
6. Check: `campaigns` with `0` → **raised** = 11000000000000000000 (11 ETH). 🎉 Goal reached.

**Step 3: Try to break the rules (this is how you prove the contract is safe)**
- As **Acc A**, try `createRequest` now → ❌ error: **"Wait until funding closes"**. Correct! The deadline hasn't passed.
- Wait **3 minutes** (look at the clock).
- As **Acc B**, try `contribute` again with VALUE 1 Ether → ❌ **"Funding period is over"**. Correct! (Set VALUE back to 0.)

**Step 4: Acc A asks to spend money**
1. Account → **Acc A**.
2. `createRequest`: id `0`, description `Speaker rental`, amount `4000000000000000000` (4 ETH) → **transact**.
3. Check: `getRequests` with `0` → shows your request with approvalWeight 0.

**Step 5: Voting**
1. Account → **Acc C**. `approveRequest`: id `0`, requestId `0` → transact.
   (Acc C gave 5 of 11 ETH = 45%. That's not enough.)
2. Account → **Acc A**. Try `finalizeRequest` (0, 0) → ❌ **"Needs >50% approval"**. Correct!
3. Account → **Acc B**. `approveRequest` (0, 0). Now 11 of 11 ETH = 100% ✅.
4. Account → **Acc B**. Try `approveRequest` (0, 0) again → ❌ **"Already approved"**. No double voting!

**Step 6: Withdraw**
1. Account → **Acc A**. Note its balance in the dropdown (about 99.99 ETH).
2. `finalizeRequest` (0, 0) → transact.
3. The balance is now about **103.99 ETH**. The creator got 4 ETH! 🎉
4. Try `finalizeRequest` (0, 0) again → ❌ **"Already executed"**.

**Step 7: The refund story (a failed campaign)**
1. **Acc A** → `createCampaign`: `School Trip`, `Bus booking`, goal `100000000000000000000` (100 ETH), duration `2`.
2. **Acc B** → VALUE `3` Ether → `contribute` with `1`. Set VALUE back to 0.
3. Wait 2 minutes.
4. **Acc B** → `refund` with `1` → Acc B gets 3 ETH back. ✅
5. **Acc B** → `refund` with `1` again → ❌ **"Nothing to refund"**.

✅ **Part 2 done!** You now understand the whole project. Everything after this is the same thing on a real (test) blockchain with a nice website.

---

## Part 3: Get free test ETH (Sepolia)

Faucets give small amounts of free SepoliaETH. They change often; if one doesn't work, try the next.

1. Click the fox → make sure **Account 1** is selected → click the address at the top to **copy** it (starts with `0x`).
2. Try these faucets one by one:
   - **Google Cloud Web3 Faucet**: search "Google Cloud Sepolia faucet". Sign in with Google → paste your address → receive.
   - **pk910 PoW Faucet**: `sepolia-faucet.pk910.de`. Paste the address → *Start Mining* → leave the tab open 15–30 min → *Claim*. Works without any requirements.
   - Others: search "Sepolia faucet" (Alchemy, Chainlink, QuickNode). Some require a little real ETH on mainnet. Skip those.
3. Within a minute or two, MetaMask shows e.g. `0.05 SepoliaETH`.

**You need roughly:** Account 1 ≈ 0.02, Accounts 2 and 3 ≈ 0.01 each.

### Send some to Accounts 2 and 3
1. Fox → **Account 1** → **Send**.
2. Choose **Account 2** from "Your accounts" → amount `0.01` → **Continue** → **Confirm**.
3. Repeat for **Account 3**.

✅ **Part 3 done** when all 3 accounts have some SepoliaETH.

---

## Part 4: Deploy your contract to Sepolia

1. Go back to **Remix** → **Deploy & Run** tab.
2. **Environment** → choose **Injected Provider – MetaMask**.
3. MetaMask pops up → select **Account 1** (you can tick all 3) → **Connect**.
4. Under Environment you should see **Sepolia (11155111) network**. If not, switch MetaMask to Sepolia.
5. Click **Deploy** → MetaMask pops up → **Confirm**.
6. Wait 10–30 seconds. A green ✅ appears in the console.
7. Under **Deployed Contracts**, click the **copy icon 📋** next to `FUNDCHAIN AT 0x...`.
   **This is your contract address. Save it** in a notepad. You'll need it again.
8. (Optional, for the report) Open `https://sepolia.etherscan.io` and paste the address in search. Your contract is now public on the internet! Take a screenshot.

✅ **Part 4 done.**

---

## Part 5: Run the website

### 5a. Put your contract address in the website
1. In VS Code, open `frontend/app.js`.
2. Line 4 says:
   ```js
   const CONTRACT_ADDRESS = "0xYourContractAddressHere";
   ```
3. Replace `0xYourContractAddressHere` with your address (keep the quotes):
   ```js
   const CONTRACT_ADDRESS = "0xAbC123...your address...";
   ```
4. Save with **Cmd + S**.

### 5b. Start the website
1. In VS Code's top menu: **Terminal → New Terminal**. A panel opens at the bottom.
2. Type this exactly and press Enter:
   ```bash
   cd frontend
   ```
3. Then type this and press Enter:
   ```bash
   npx serve .
   ```
   - If it asks `Need to install the following packages: serve. Ok to proceed? (y)`, type `y` and Enter.
4. It prints something like `Local: http://localhost:3000`. **Cmd + click** that link, or copy it into **Chrome**.
5. Keep this terminal running while you use the site. To stop it later, click in the terminal and press **Ctrl + C**.

> Why not just double-click `index.html`? MetaMask doesn't work on files opened directly. The page must come from a server, which is what `npx serve` gives you.

### 5c. Connect
1. On the page, click **Connect MetaMask** → MetaMask pops up → select Account 1 → **Connect**.
2. The top-right shows your short address, and "No campaigns yet" appears.

✅ **Part 5 done.**

---

## Part 6: Full demo on the website + screenshots

Take a screenshot (**Cmd + Shift + 4**, then drag) at each 📸.
Switch accounts by clicking the fox → account name → choose another. **The page reloads automatically.**

| # | Account | Action | 📸 Screenshot for report |
|---|---|---|---|
| 1 | Account 1 | Fill the form: `College Fest Sound System`, a description, goal `0.01`, duration `3` → **Create campaign** → Confirm in MetaMask | MetaMask confirm popup + campaign card |
| 2 | Account 2 | Type `0.006` → **Back this** → Confirm | Progress bar ~60% |
| 3 | Account 3 | Type `0.005` → **Back this** → Confirm | Progress bar 100% |
| 4 | — | Wait 3 min, then refresh the page | Badge says **Goal reached** |
| 5 | Account 1 | Description `Speaker rental`, amount `0.004` → **Request funds** | Request shows 0% approved |
| 6 | Account 3 | **Approve** | Shows 45%, no Withdraw button yet |
| 7 | Account 2 | **Approve** | Shows 100% |
| 8 | Account 1 | **Withdraw** → Confirm | "Paid out" badge + MetaMask balance went up |
| 9 | Account 1 | New campaign: goal `1` ETH (too big), duration `2` | — |
| 10 | Account 2 | Back it with `0.002` → wait 2 min → refresh → **Refund** | "Failed – refunds open" badge + refund |
| 11 | — | Click a **view tx** link in the bottom-right box | Etherscan page (proof on blockchain) |

Also take 📸 of the Remix deployment screen from Part 4.

✅ **Part 6 done. The project works end to end!**

---

## Part 7: Understand the code (for your viva)

### `FundChain.sol`, piece by piece

```solidity
pragma solidity ^0.8.20;
```
Which Solidity version to use (0.8.20 or newer).

```solidity
struct Campaign { address payable creator; string title; ... uint256 raised; uint256 released; }
```
A **struct** is a custom data type, like a form with fields. Each campaign stores who made it, title, goal, deadline, how much was raised and how much was already paid out.

```solidity
Campaign[] public campaigns;
```
A list of all campaigns. Campaign number 0, 1, 2, … is its position in this list.

```solidity
mapping(uint256 => mapping(address => uint256)) public contributions;
```
A **mapping** is like a dictionary or lookup table. This one answers: *"In campaign X, how much did address Y give?"*

```solidity
mapping(uint256 => mapping(uint256 => mapping(address => bool))) public hasApproved;
```
Answers: *"In campaign X, request R, did address Y already vote?"* This prevents double voting.

```solidity
event Contributed(uint256 indexed id, address indexed backer, uint256 amount);
```
**Events** are permanent log messages on the blockchain. Etherscan shows them, so anyone can audit what happened.

```solidity
modifier onlyCreator(uint256 id) { require(msg.sender == campaigns[id].creator, "..."); _; }
```
A **modifier** is a reusable check that runs before a function.
- `msg.sender` = the address calling the function.
- `require(condition, "message")` = if the condition is false, cancel everything and show the message.
- `_;` = "now run the actual function".

```solidity
modifier nonReentrant() { ... }
```
Security lock. It stops a hacker contract from calling back into our function *while* we're sending it ETH and draining money. This was the cause of the famous 2016 DAO hack.

**The functions:**
- `createCampaign`: makes a new Campaign. `deadline = block.timestamp + minutes`, where `block.timestamp` is the current blockchain time.
- `contribute`: marked **`payable`**, so it can receive ETH. `msg.value` = how much ETH was sent. Adds it to `raised` and to the sender's `contributions`.
- `refund`: only after the deadline and only if the goal was missed. It **sets your balance to 0 first, then sends the ETH**. This order ("checks → effects → interactions") is a key security pattern.
- `createRequest`: creator only, after a successful campaign. Proposes spending some amount.
- `approveRequest`: backers vote. Your vote counts as much as you contributed.
- `finalizeRequest`: creator only. `approvalWeight * 2 > raised` means "more than 50%". Then it sends ETH using `.call{value: amount}("")`.
- `campaignCount`, `getRequests`: `view` functions that only read data. They're free and need no MetaMask popup.

### `app.js`, the important parts
- `import { ethers } ...`: loads **ethers.js**, the library that lets JavaScript talk to Ethereum.
- `CONTRACT_ADDRESS`: where our contract lives on Sepolia.
- `ABI`: the "menu" of functions the contract has, so JavaScript knows how to call them.
- `connect()`: asks MetaMask for permission (`eth_requestAccounts`), switches to Sepolia, and creates a `contract` object.
- `send()`: calls a contract function → MetaMask popup → waits for the block (`tx.wait()`) → reloads the list.
- `loadCampaigns()`: reads every campaign from the blockchain and draws the cards.
- `esc()`: cleans text before showing it. Anyone can write anything on the blockchain, including malicious HTML, so this protects the site.

---

## Part 8: Common errors and fixes

| Problem | Fix |
|---|---|
| `npx: command not found` | Node.js isn't installed. (It is on your Mac, so restart VS Code.) |
| Page says "Please install MetaMask" | You're in Safari. Open the link in **Chrome**. |
| Nothing happens on Connect | Click the fox icon. A popup might be waiting there. |
| "could not decode result data" / "missing revert data" when loading | Wrong `CONTRACT_ADDRESS` in `app.js`, or MetaMask isn't on Sepolia. Re-copy the address and save. |
| "insufficient funds" | That account needs more SepoliaETH (Part 3). |
| Button doesn't appear after deadline | **Refresh** the page. Status is calculated when the page loads. |
| Remix: "Wait until funding closes" / "Needs >50% approval" etc. | Not a bug! It's the contract protecting the rules. Read the message. |
| Remix: accidentally sent money with every click | The VALUE field isn't 0. Set it back to 0. |
| Remix: red compile errors | The file wasn't fully copied. Copy the whole file again. |
| Changed the `.sol` file? | You must **re-deploy** (contracts can't be edited) and paste the **new** address into `app.js`. |
| `Port 3000 is in use` | `serve` picks another port automatically. Use the link it prints. |

---

## Part 9: Likely viva questions (with short answers)

1. **Why blockchain for crowdfunding?** Nobody, not even the creator, can misuse funds. Rules are enforced by code, and every transaction is public and permanent.
2. **What is a smart contract?** A program stored on the blockchain that runs automatically and can't be changed after deployment.
3. **What is gas?** A fee paid for computation on Ethereum. It prevents spam and pays validators.
4. **Why Sepolia and not mainnet?** Sepolia is a free test network. Same behaviour, no real money.
5. **What does `payable` mean?** The function can receive ETH.
6. **What is `msg.sender` / `msg.value`?** Who called the function / how much ETH they sent.
7. **How do you prevent double voting?** The `hasApproved` mapping records each voter per request.
8. **Why can requests only be created after the deadline?** So nobody can add money after voting starts and change the vote weights.
9. **What is a reentrancy attack, and how do you stop it?** A malicious contract calls back into our function before it finishes, to withdraw twice. We stop it with checks-effects-interactions + the `nonReentrant` lock.
10. **What is the role of MetaMask?** It holds the user's private key and signs transactions. The website never sees the key.
11. **What are events used for?** Permanent logs that UIs and Etherscan can read, which give transparency.
12. **What is an ABI?** The interface description that tells JavaScript which functions the contract has and how to encode calls.
13. **Difference between `view` and normal functions?** `view` only reads data, so it's free and needs no transaction. Normal functions change state and cost gas.
14. **Limitations?** Gas costs on mainnet; the creator could still misuse funds after they're released; the deadline depends on block time. Improvements: NFT badges for backers, IPFS for images, a voting deadline for requests.

# HumanBond — Two-Person DAO Mini App

On-chain partnership protocol for any two verified humans. Built on World Chain, powered by World ID.

## Deployed Contracts (World Chain Mainnet)

| Contract     | Address                                      |
|--------------|----------------------------------------------|
| HumanBond    | `0xB3cbCB0294995FE1aCD7187B94aEDBD4555c5A63` |
| VowNFT       | `0x8c64c304854F9284ddb976918dF37Bd4f5949F22` |
| MilestoneNFT | `0x566c4a366625F08A714dd092f8bD2F0E86f906f5` |
| TIME Token   | `0x39e629681a9db65D9352961d8dCD4C96C4A1169a` |

Smart contracts by Leticia Azevedo (@letiweb3).

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set env vars
cp .env.example .env.local
# → Edit NEXT_PUBLIC_WORLD_APP_ID

# 3. Dev server
npm run dev
```

---

## Setup Checklist

### 1. World Developer Portal
Go to https://developer.worldcoin.org and:
- Create a new **Mini App**
- Copy the **App ID** → set as `NEXT_PUBLIC_WORLD_APP_ID`
- Under **Actions**, create two actions:
  - Action name: `propose-bond`
  - Action name: `accept-bond`
- Set your Mini App URL (Vercel URL once deployed)

### 2. Deploy to Vercel
```bash
npx vercel --prod
```
Set environment variable in Vercel dashboard:
- `NEXT_PUBLIC_WORLD_APP_ID` = your app ID from step 1

### 3. Register Mini App URL
In the World Developer Portal, update your Mini App's URL to the Vercel production URL.

### 4. Test inside World App
- Open World App on your phone
- Go to Discover → paste your Vercel URL
- The Mini App will load inside World App

---

## App Flow

```
Home
  ├── Propose Bond → World ID verify → HumanBond.propose()
  ├── Inbox        → Accept proposal → World ID verify → HumanBond.accept()
  │                  → Vow NFTs minted, TIME yield starts
  └── Bond Dashboard (if active bond)
        ├── Claim TIME yield → HumanBond.claimYield()
        ├── Mint anniversary NFT → HumanBond.manualCheckAndMint()
        └── Dissolve → HumanBond.divorce()
```

---

## Protocol Notes

- **Non-discriminatory**: Open to any two verified humans regardless of relationship type
- **World ID Orb required**: Prevents Sybil attacks, enforces one-bond-per-human
- **TIME yield**: 1 TIME token per day, split 50/50 between partners
- **Soulbound NFTs**: Vow NFT and Milestone NFTs are non-transferable
- **History preserved**: Dissolution does not delete on-chain history

---

## Developer Rewards Eligibility

This Mini App targets the World Foundation Developer Rewards program.
- Weekly rewards based on WAU (weekly active users)
- Live on World Chain Mainnet with verified contracts
- See: https://world.org/developer-rewards

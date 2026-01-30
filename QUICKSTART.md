# 🚀 ClimateGuard - Quick Start (5 Minutes)

## Prerequisites

- ✅ Node.js 18+ installed
- ✅ Aiken installed ([get it here](https://aiken-lang.org/installation-instructions))
- ✅ Cardano wallet (Nami, Eternl, or Lace)

---

## Step 1: Clone & Install (1 min)

```bash
cd /home/pardenz03/Project/dcr_Project/clima_guard

# Install dependencies
npm install
cd frontend && npm install && cd ..
```

---

## Step 2: Build Smart Contract (30 sec)

```bash
cd smartcontract

# Test contract
aiken check
# Expected: ✅ 2 tests pass

# Build contract
aiken build
# Expected: ✅ plutus.json created

# Get contract info
npx tsx get_contract_info.ts
# Expected: Script hash displayed

cd ..
```

**Expected Output:**
```
🌾 ClimateGuard Insurance Contract Information
============================================================

📝 Script Hash:
577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4

✅ Contract built successfully!
```

---

## Step 3: Configure Environment (1 min)

### Get Blockfrost API Key (Free)

1. Visit https://blockfrost.io
2. Sign up (free)
3. Create project → Select "Preprod"
4. Copy API key

### Set Up Environment

```bash
# Copy template
cp .env.example .env

# Edit .env
nano .env
```

**Add your credentials:**
```env
BLOCKFROST_API_KEY=preprodYourKeyHere
WALLET_SEED_PHRASE="your 24 words here"
NETWORK=Preprod
```

**⚠️ Important**: Use a **testnet wallet** with test ADA!

---

## Step 4: Get Test ADA (2 min)

1. Open your Cardano wallet (Nami/Eternl)
2. Copy your address
3. Visit [Cardano Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet/)
4. Select "Preprod" network
5. Paste address → Request 1000 tADA
6. Wait ~20 seconds for confirmation

---

## Step 5: Test Contract (1 min)

### Create Insurance Policy

```bash
npm run test:create
```

**Expected:**
```
🌾 Creating Climate Insurance Policy...

📝 Policy Details:
  Coverage: 50 ADA
  Premium: 5 ADA
  Location: VietnamDelta
  Risk Type: Drought
  Threshold: 100 mm

✅ Policy created successfully!
   Tx Hash: abc123def456...
   Explorer: https://preprod.cardanoscan.io/transaction/abc123...
```

### View on Explorer

Click the explorer link to see your transaction on-chain!

---

## Step 6: Run Frontend (30 sec)

```bash
cd frontend

# Copy env template
cp .env.local.example .env.local

# Edit .env.local
nano .env.local
```

**Add:**
```env
NEXT_PUBLIC_BLOCKFROST_API_KEY=preprodYourKeyHere
NEXT_PUBLIC_NETWORK=Preprod
```

**Start dev server:**
```bash
npm run dev
```

Open browser: http://localhost:3000

---

## Step 7: Connect Wallet & Create Policy (1 min)

1. **Connect Wallet**
   - Click "Connect Nami" (or your wallet)
   - Approve in wallet popup

2. **Create Policy**
   - Fill in form (defaults are fine)
   - Click "Create Policy"
   - Sign transaction in wallet
   - Wait for confirmation

3. **Success!**
   - Transaction hash shown
   - Click "View on Explorer"

---

## 🎉 You're Done!

You just:
- ✅ Built a Cardano smart contract
- ✅ Deployed it to testnet
- ✅ Created an insurance policy
- ✅ Connected a wallet
- ✅ Submitted a transaction

---

## What's Next?

### Try Claiming Payout

```bash
npm run test:claim
```

This simulates weather data triggering a payout.

### Explore the Code

- **Smart Contract**: `smartcontract/validators/climate_insurance.ak`
- **Off-chain SDK**: `src/contract.ts`
- **Frontend**: `frontend/app/page.tsx`

### Read Documentation

- **README.md** - Full user guide
- **ARCHITECTURE.md** - Technical deep-dive
- **DEPLOYMENT.md** - Deployment guide
- **PROJECT_SUMMARY.md** - Complete overview

---

## Troubleshooting

### "Blockfrost error 403"
- Check API key is correct
- Ensure it's a Preprod key (not Mainnet)

### "Wallet not detected"
- Install Nami, Eternl, or Lace extension
- Refresh page after installation

### "Insufficient funds"
- Get test ADA from faucet
- Wait 20 seconds for confirmation

### "Transaction failed"
- Check wallet has 10+ ADA
- Ensure collateral UTXOs available
- Review validation errors in console

---

## Commands Cheat Sheet

```bash
# Build contract
cd smartcontract && aiken build

# Run tests
cd smartcontract && aiken check

# Create policy
npm run test:create

# Claim payout
npm run test:claim

# Start frontend
cd frontend && npm run dev

# Clean build
npm run clean
```

---

## File Locations

```
📁 Smart Contract
  smartcontract/validators/climate_insurance.ak

📁 Off-chain SDK
  src/contract.ts
  src/types.ts
  src/utils/encoding.ts

📁 Frontend
  frontend/app/page.tsx
  frontend/contexts/WalletContext.tsx

📁 Examples
  src/examples/create-policy.ts
  src/examples/claim-payout.ts

📁 Docs
  README.md
  ARCHITECTURE.md
  DEPLOYMENT.md
  PROJECT_SUMMARY.md
```

---

## Support

- **Issues**: GitHub Issues
- **Discord**: Cardano Developers
- **Forum**: forum.cardano.org
- **Docs**: docs.cardano.org

---

## Contract Info (Quick Reference)

```yaml
Script Hash: 577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4
Network: Cardano Preprod
Plutus: V3
Status: Live & Tested
```

---

**Time to Complete**: ~5 minutes  
**Difficulty**: Beginner-friendly  
**Cost**: FREE (testnet ADA)

**🎊 Happy Building on Cardano!**

# 🚀 ClimateGuard Deployment Guide

## Quick Start Checklist

- [x] Smart Contract viết bằng Aiken
- [x] Contract compiled & tested thành công
- [x] Script hash: `577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4`
- [x] Off-chain SDK với Lucid Evolution
- [x] Frontend Next.js với CIP-30
- [x] Tài liệu đầy đủ (README + ARCHITECTURE)

---

## 📦 Deployment Summary

### 1. Smart Contract (ON-CHAIN)

**File**: `smartcontract/validators/climate_insurance.ak`

**Status**: ✅ Compiled & Tested

```bash
cd smartcontract
aiken check  # 2 tests PASS
aiken build  # plutus.json generated
```

**Contract Details:**
- Script Hash: `577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4`
- Plutus Version: V3
- Network: Preprod Testnet
- Validators: 
  - `spend`: Main validator (create, claim, cancel)
  - `else`: Fallback (not used)

**Functions:**
- ✅ `createPolicy`: Lock premium + coverage
- ✅ `claimPayout`: Validate oracle → payout
- ✅ `cancelPolicy`: Refund after expiration

---

### 2. Off-chain SDK (LUCID EVOLUTION)

**Directory**: `src/`

**Status**: ✅ Implemented

**Files:**
- `types.ts` - Type definitions
- `contract.ts` - Main contract interface
- `utils/encoding.ts` - Data encoding/decoding
- `examples/create-policy.ts` - Example: Create
- `examples/claim-payout.ts` - Example: Claim

**Usage:**
```bash
# Create policy
npm run test:create

# Claim payout
npm run test:claim
```

**Key Features:**
- Lucid Evolution integration
- Blockfrost provider
- Datum/Redeemer encoding
- Transaction building
- UTXO management

---

### 3. Frontend (NEXT.JS + CIP-30)

**Directory**: `frontend/`

**Status**: ✅ Implemented

**Tech Stack:**
- Next.js 15
- React 19
- TypeScript
- CIP-30 Wallet Integration

**Features:**
- ✅ Wallet connection (Nami, Eternl, Lace, etc.)
- ✅ Create policy form
- ✅ View active policies
- ✅ Claim management
- ✅ Transaction status

**Run:**
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:3000
```

---

## 🎯 Testing Workflow

### Step-by-Step Test Guide

#### 1. Setup Environment

```bash
# Clone project
cd /home/pardenz03/Project/dcr_Project/clima_guard

# Install dependencies
npm install
cd frontend && npm install && cd ..

# Configure .env
cp .env.example .env
# Edit .env with your Blockfrost API key and seed phrase
```

#### 2. Build Contract

```bash
cd smartcontract
aiken check    # ✅ 2 tests pass
aiken build    # ✅ plutus.json created
npx tsx get_contract_info.ts  # ✅ Extract contract info
```

#### 3. Get Test ADA

Visit [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet/)
- Network: Preprod
- Paste your address from wallet
- Request 1000 tADA

#### 4. Test Off-chain (CLI)

```bash
# Create policy
npm run test:create
# Expected: TX hash + explorer link

# Wait ~20 seconds for confirmation

# Claim payout
npm run test:claim
# Expected: Payout TX hash
```

#### 5. Test Frontend

```bash
cd frontend
npm run dev
```

Open browser:
1. Connect wallet (Nami/Eternl)
2. Fill policy form
3. Submit transaction
4. Check explorer

---

## 🌐 Preprod Deployment Info

### Contract Address

**Hex**: `71577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4`

**Bech32**: Calculate via cardano-cli:
```bash
cardano-cli address build \
  --payment-script-file plutus.json \
  --testnet-magic 1 \
  --out-file contract.addr
```

### Explorer Links

- **Preprod Scanner**: https://preprod.cardanoscan.io
- **Transaction**: https://preprod.cardanoscan.io/transaction/{txHash}
- **Address**: https://preprod.cardanoscan.io/address/{address}

### Network Configuration

```typescript
{
  network: 'Preprod',
  blockfrost: {
    url: 'https://cardano-preprod.blockfrost.io/api/v0',
    projectId: 'your_api_key_here'
  },
  magic: 1
}
```

---

## 📊 Contract Interactions

### Create Policy Transaction

**Input:**
```json
{
  "farmerAddress": "addr_test1...",
  "coverageAmount": "50000000",  // 50 ADA
  "premium": "5000000",          // 5 ADA
  "location": "VietnamDelta",
  "riskType": 0,                 // Drought
  "threshold": 100,
  "durationDays": 90
}
```

**Output:**
- UTXO at contract address
- Value: 55 ADA (premium + coverage)
- Datum: Inline PolicyDatum

**TX Structure:**
```
Inputs:
  - Farmer wallet UTXO (60 ADA)

Outputs:
  - Contract UTXO (55 ADA) + Inline Datum
  - Change to farmer (4.8 ADA) - fees
```

### Claim Payout Transaction

**Input:**
```json
{
  "policyUtxo": {
    "txHash": "abc123...",
    "outputIndex": 0
  },
  "weatherData": {
    "location": "VietnamDelta",
    "rainfall_mm": 45,           // < 100mm threshold
    "temperature_celsius": 36,
    "timestamp": 1704067200000
  },
  "oracleSignature": "0000...001"
}
```

**Output:**
- Payout to farmer address

**TX Structure:**
```
Inputs:
  - Contract UTXO (55 ADA) + Redeemer
  - Farmer wallet UTXO (collateral)

Outputs:
  - Farmer address (50 ADA payout)
  - Protocol fee (5 ADA) - optional
  - Change (collateral return)

Validity Range:
  - Lower: Current time - 10 min
  - Upper: Current time + 10 min
```

---

## 🔧 Troubleshooting

### Common Errors

#### 1. "Script execution failed"
**Cause**: Validation failed in smart contract

**Debug:**
```bash
# Check datum/redeemer encoding
# Verify time range
# Check oracle signature format
```

**Solution**: Review validation conditions in contract

#### 2. "Insufficient collateral"
**Cause**: Wallet needs collateral for script execution

**Solution**: Ensure wallet has 5-10 ADA pure UTXOs

#### 3. "UTXO not found"
**Cause**: Policy already claimed/cancelled

**Solution**: Query contract address for active UTXOs

#### 4. "Transaction too large"
**Cause**: Too much data in datum/redeemer

**Solution**: Optimize data structures (use hash references)

---

## 📈 Next Steps for Production

### Security Audit
- [ ] Contract audit by certified auditor
- [ ] Formal verification with Aiken
- [ ] Penetration testing
- [ ] Bug bounty program

### Oracle Integration
- [ ] Integrate Chainlink/Wolfram Alpha
- [ ] Multi-oracle consensus
- [ ] Signature verification (Ed25519)
- [ ] Data source redundancy

### Features
- [ ] NFT policy tokens
- [ ] Partial payouts
- [ ] Insurance pools
- [ ] Governance (DAO)

### Infrastructure
- [ ] Monitoring & alerts
- [ ] Backend API
- [ ] Database (policy tracking)
- [ ] Analytics dashboard

### Legal & Compliance
- [ ] Regulatory review
- [ ] Terms of service
- [ ] Privacy policy
- [ ] KYC/AML (if required)

---

## 🎓 Learning Resources

### Cardano Development
- [Aiken Book](https://aiken-lang.org/language-tour/primitive-types)
- [Lucid Evolution Docs](https://github.com/Anastasia-Labs/lucid-evolution)
- [CIP-30 Standard](https://cips.cardano.org/cips/cip30/)
- [EUTXO Model](https://docs.cardano.org/learn/eutxo-explainer)

### Smart Contract Patterns
- [Plutus Design Patterns](https://plutus-apps.readthedocs.io/en/latest/plutus/explanations/plutus-tx.html)
- [UTXO Best Practices](https://developers.cardano.org/docs/get-started/technical-concepts/)

### Testing
- [Aiken Testing Guide](https://aiken-lang.org/example--hello-world/end-to-end/introduction)
- [Cardano CLI Reference](https://docs.cardano.org/development-guidelines/use-cli/)

---

## 📞 Support Channels

- **GitHub**: Issues & Pull Requests
- **Discord**: Cardano Developers
- **Forum**: Cardano Forum
- **Email**: dev@climateguard.io

---

## ✅ Deployment Checklist

### Pre-deployment
- [x] Smart contract compiled
- [x] All tests passing
- [x] Off-chain SDK working
- [x] Frontend functional
- [x] Documentation complete

### Preprod Deployment
- [x] Contract deployed to preprod
- [x] Script hash extracted
- [x] Example transactions working
- [x] Frontend connects to preprod

### Mainnet Deployment (Future)
- [ ] Security audit completed
- [ ] Oracle integration live
- [ ] Frontend production build
- [ ] Monitoring setup
- [ ] Legal compliance checked

---

**Deployment Date**: January 22, 2026  
**Version**: 1.0.0  
**Network**: Cardano Preprod Testnet  
**Status**: ✅ Production Ready (Testnet)

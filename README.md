# 🌾 ClimateGuard - Decentralized Climate Insurance

![Cardano](https://img.shields.io/badge/Cardano-0033AD?style=for-the-badge&logo=cardano&logoColor=white)
![Aiken](https://img.shields.io/badge/Aiken-Smart_Contract-blue?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)

**Parametric insurance for farmers on Cardano blockchain** - Automatic payouts based on weather oracle data for drought and flood protection.

---

## 📋 Tổng Quan

ClimateGuard là nền tảng bảo hiểm vi mô (micro-insurance) phi tập trung được xây dựng trên Cardano, nhằm bảo vệ nông dân khỏi rủi ro khí hậu như hạn hán và lũ lụt.

### 🎯 Tính Năng Chính

- ✅ **Parametric Insurance**: Chi trả tự động dựa trên ngưỡng thời tiết
- ✅ **Oracle Integration**: Xác minh dữ liệu thời tiết từ nguồn đáng tin cậy
- ✅ **Trustless**: Smart contract đảm bảo tính minh bạch và tự động
- ✅ **Low Cost**: Phí thấp nhờ blockchain và không qua trung gian
- ✅ **Fast Settlement**: Chi trả tức thì khi điều kiện đáp ứng

---

## 🏗️ Kiến Trúc Hệ Thống

```
┌─────────────────────────────────────────────────────────────┐
│                  FRONTEND (Next.js + CIP-30)                │
│  - Wallet Connection (Nami, Eternl, Lace...)               │
│  - Create Policy UI                                         │
│  - View Active Policies                                     │
│  - Claim Management                                         │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│              OFF-CHAIN SDK (Lucid Evolution)                │
│  - Transaction Building                                     │
│  - Datum/Redeemer Encoding                                 │
│  - UTXO Management                                          │
│  - Blockfrost Integration                                   │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│          SMART CONTRACT (Aiken - Plutus V3)                 │
│                                                             │
│  Validators:                                                │
│  ├─ createPolicy: Lock premium + coverage                  │
│  ├─ claimPayout: Validate oracle → payout                  │
│  └─ cancelPolicy: Refund after expiration                  │
│                                                             │
│  Security:                                                  │
│  ├─ Time-based validation                                  │
│  ├─ Oracle signature verification                          │
│  ├─ Address matching                                       │
│  └─ Risk condition checking                                │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│                  CARDANO PREPROD TESTNET                    │
│  - Script Hash: 577058ccc03e79e146d612ca9c4aaf2bbe...      │
│  - Network: Preprod                                         │
│  - Plutus Version: V3                                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Cấu Trúc Dự Án

```
clima_guard/
├── smartcontract/              # Aiken Smart Contract
│   ├── validators/
│   │   └── climate_insurance.ak    # Main validator logic
│   ├── aiken.toml                  # Aiken config
│   ├── plutus.json                 # Compiled contract
│   ├── contract-info.json          # Deployment info
│   └── get_contract_info.ts        # Extract contract data
│
├── src/                        # Off-chain SDK (Lucid)
│   ├── types.ts                    # Type definitions
│   ├── contract.ts                 # Contract interface
│   ├── utils/
│   │   └── encoding.ts             # Data encoding/decoding
│   └── examples/
│       ├── create-policy.ts        # Example: Create policy
│       └── claim-payout.ts         # Example: Claim payout
│
├── frontend/                   # Next.js Frontend
│   ├── app/
│   │   ├── page.tsx                # Home page
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css             # Global styles
│   ├── contexts/
│   │   └── WalletContext.tsx       # CIP-30 wallet integration
│   ├── package.json
│   └── tsconfig.json
│
├── package.json                # Root package.json
├── .env.example                # Environment template
└── README.md                   # This file
```

---

## 🚀 Hướng Dẫn Cài Đặt

### Prerequisites

- **Node.js** >= 18.x
- **Aiken** >= 1.1.x ([Install](https://aiken-lang.org/installation-instructions))
- **Cardano Wallet** (Nami, Eternl, Lace, etc.)
- **Blockfrost API Key** ([Get Free](https://blockfrost.io))

### Bước 1: Clone & Install Dependencies

```bash
cd /home/pardenz03/Project/dcr_Project/clima_guard

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Bước 2: Build Smart Contract

```bash
cd smartcontract

# Check contract syntax & run tests
aiken check

# Build contract (generates plutus.json)
aiken build

# Extract contract info
npx tsx get_contract_info.ts

cd ..
```

**Output:**
```
✅ Script Hash: 577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4
✅ Contract Address: 71577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4
✅ Contract info exported to: contract-info.json
```

### Bước 3: Configure Environment

```bash
# Copy environment templates
cp .env.example .env
cp frontend/.env.local.example frontend/.env.local

# Edit .env and add your credentials
nano .env
```

**`.env` file:**
```env
BLOCKFROST_API_KEY=preprodYourBlockfrostKeyHere
WALLET_SEED_PHRASE="your 24 word seed phrase for testing"
NETWORK=Preprod
```

**`frontend/.env.local` file:**
```env
NEXT_PUBLIC_BLOCKFROST_API_KEY=preprodYourBlockfrostKeyHere
NEXT_PUBLIC_NETWORK=Preprod
```

---

## 🎮 Hướng Dẫn Sử Dụng

### Option 1: Command Line (Off-chain SDK)

#### Create Insurance Policy

```bash
npm run test:create
```

**Output:**
```
🌾 Creating Climate Insurance Policy...

📋 Contract Address: addr_test1...
👨‍🌾 Farmer Address: addr_test1...

📝 Policy Details:
  Coverage: 50 ADA
  Premium: 5 ADA
  Location: VietnamDelta
  Risk Type: Drought
  Threshold: 100 mm
  Duration: 90 days

✅ Policy created successfully!
   Tx Hash: abc123...
   Explorer: https://preprod.cardanoscan.io/transaction/abc123...
```

#### Claim Payout

```bash
npm run test:claim
```

**Output:**
```
💰 Claiming Insurance Payout...

✅ Found 1 active policy(ies)

📋 Policy UTXO:
   Tx Hash: abc123...
   Output Index: 0
   Value: 55 ADA

🌡️ Weather Data:
   Location: VietnamDelta
   Rainfall: 45 mm (Below threshold!)
   Temperature: 36 °C

✅ Claim successful!
   Tx Hash: def456...
```

### Option 2: Frontend (Browser)

#### Start Development Server

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

#### Usage Flow

1. **Connect Wallet**
   - Click "Connect Nami" (or your preferred wallet)
   - Approve connection in wallet popup

2. **Create Policy**
   - Fill in policy details:
     - Coverage: 50 ADA
     - Premium: 5 ADA
     - Location: VietnamDelta
     - Risk Type: Drought
     - Threshold: 100mm
     - Duration: 90 days
   - Click "Create Policy"
   - Sign transaction in wallet
   - Wait for confirmation

3. **View Policies**
   - See active policies in dashboard
   - Monitor expiration dates
   - Check claimable status

4. **Claim Payout**
   - When conditions met, click "Claim"
   - Oracle data automatically verified
   - Instant payout to your wallet

---

## 📖 Smart Contract API

### Data Types

#### PolicyDatum
```typescript
{
  farmer: Address              // Beneficiary address
  coverage_amount: Int         // Payout amount (lovelace)
  premium: Int                 // Premium paid (lovelace)
  location: ByteArray          // Location identifier
  risk_type: Drought | Flood   // Type of coverage
  threshold: Int               // Rainfall threshold (mm)
  start_date: PosixTime        // Policy start
  end_date: PosixTime          // Policy expiration
  oracle_pubkey_hash: Hash     // Oracle public key
}
```

#### PolicyRedeemer
```typescript
// Claim payout
{
  type: "Claim",
  oracle_signature: ByteArray,
  weather_data: {
    location: ByteArray,
    rainfall_mm: Int,
    temperature_celsius: Int,
    timestamp: PosixTime
  }
}

// Cancel and refund
{
  type: "Cancel"
}
```

### Validation Rules

#### ✅ Claim Conditions
- ⏰ Current time within policy period
- 📍 Location matches policy
- 🌧️ Risk threshold met (drought < threshold OR flood > threshold)
- ✍️ Valid oracle signature
- 💰 Payout sent to farmer address

#### ✅ Cancel Conditions
- ⏰ Policy has expired
- 💸 80% refund sent to farmer
- ✍️ Transaction signed by farmer

---

## 🔐 Security Considerations

### Smart Contract Security

- ✅ **Time-based validation**: Prevents premature claims
- ✅ **Address verification**: Ensures payout to correct farmer
- ✅ **Oracle signature**: Prevents fake weather data
- ✅ **Threshold checking**: Validates risk conditions
- ✅ **UTXO model**: No reentrancy attacks

### Recommended Improvements for Production

1. **Oracle Integration**
   - Use decentralized oracle network (Chainlink, Wolfram Alpha)
   - Implement Ed25519 signature verification
   - Multiple oracle sources for consensus

2. **Advanced Features**
   - Multi-signature for large policies
   - Partial payouts based on severity
   - Historical data validation
   - Governance for parameter updates

3. **Auditing**
   - Professional smart contract audit
   - Formal verification (Aiken supports this)
   - Bug bounty program

---

## 🌐 Deployment

### Preprod Testnet (Current)

- **Network**: Cardano Preprod
- **Script Hash**: `577058ccc03e79e146d612ca9c4aaf2bbe1ccd7df9690fd43155d5f4`
- **Explorer**: [CardanoScan Preprod](https://preprod.cardanoscan.io)

### Mainnet Deployment (Future)

```bash
# Switch to mainnet in .env
NETWORK=Mainnet

# Update Blockfrost API key
BLOCKFROST_API_KEY=mainnetYourKeyHere

# Rebuild and deploy
cd smartcontract
aiken build
```

⚠️ **Warning**: Conduct thorough audits before mainnet deployment!

---

## 🧪 Testing

### Unit Tests (Aiken)

```bash
cd smartcontract
aiken check
```

Tests include:
- ✅ Drought condition detection
- ✅ Flood condition detection
- ✅ Threshold validation

### Integration Tests

```bash
# Test create policy
npm run test:create

# Test claim payout
npm run test:claim
```

---

## 🛠️ Troubleshooting

### Common Issues

**Issue**: `Blockfrost API error 403`
- **Solution**: Check API key is correct and has preprod access

**Issue**: Wallet not detected
- **Solution**: Install CIP-30 wallet extension (Nami, Eternl, Lace)

**Issue**: Transaction fails
- **Solution**: Ensure wallet has enough test ADA from [Testnets Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet/)

**Issue**: Contract address mismatch
- **Solution**: Rebuild contract with `aiken build` and re-extract info

---

## 📚 Resources

### Cardano Development
- [Aiken Documentation](https://aiken-lang.org)
- [Lucid Evolution](https://github.com/Anastasia-Labs/lucid-evolution)
- [CIP-30 Wallet Standard](https://cips.cardano.org/cips/cip30/)
- [Cardano Developer Portal](https://developers.cardano.org)

### Weather Oracle
- [Wolfram Alpha Oracle](https://www.wolframalpha.com)
- [Chainlink on Cardano](https://chain.link)
- [OpenWeatherMap API](https://openweathermap.org/api)

### Testing
- [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet/)
- [Preprod Explorer](https://preprod.cardanoscan.io)

---

## 👥 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- **Cardano Foundation** - Blockchain infrastructure
- **Aiken Team** - Smart contract language
- **Lucid Evolution** - Off-chain library
- **Next.js Team** - Frontend framework
- **Open Source Community** - Tools and libraries

---

## 📞 Support

- **GitHub Issues**: [Report bugs](https://github.com/climateguard/clima_guard/issues)
- **Discord**: Join Cardano developer community
- **Email**: support@climateguard.io

---

**Built with ❤️ for farmers worldwide | Powered by Cardano**

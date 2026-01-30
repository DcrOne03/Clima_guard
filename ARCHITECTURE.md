# 📐 ClimateGuard - Technical Architecture

## Table of Contents
1. [System Overview](#system-overview)
2. [Smart Contract Design](#smart-contract-design)
3. [Data Flow](#data-flow)
4. [Off-chain Architecture](#off-chain-architecture)
5. [Frontend Architecture](#frontend-architecture)
6. [Security Model](#security-model)

---

## System Overview

### High-Level Architecture

```
┌─────────────┐
│   Farmer    │
└──────┬──────┘
       │
       │ 1. Connect Wallet (CIP-30)
       ▼
┌─────────────────────┐
│  Frontend (Next.js) │
│  - React UI         │
│  - Wallet Context   │
│  - Transaction UI   │
└──────┬──────────────┘
       │
       │ 2. Build TX
       ▼
┌──────────────────────┐
│  Lucid Evolution SDK │
│  - TX Builder        │
│  - Datum Encoder     │
│  - UTXO Manager      │
└──────┬───────────────┘
       │
       │ 3. Submit TX
       ▼
┌─────────────────────────────┐
│  Smart Contract (Aiken)     │
│  ┌─────────────────────┐    │
│  │  Spend Validator    │    │
│  │  - create_policy    │    │
│  │  - claim_payout     │    │
│  │  - cancel_policy    │    │
│  └─────────────────────┘    │
└─────────┬───────────────────┘
          │
          │ 4. Validate & Execute
          ▼
┌─────────────────────────┐
│  Cardano Blockchain     │
│  - UTXO Ledger          │
│  - Preprod Testnet      │
└─────────────────────────┘
          ▲
          │ 5. Oracle Feed
┌─────────┴────────────┐
│  Weather Oracle      │
│  - Data Source       │
│  - Signature Service │
└──────────────────────┘
```

---

## Smart Contract Design

### File: `climate_insurance.ak`

#### Type Definitions

```aiken
// Climate risk types
pub type RiskType {
  Drought  // Rainfall below threshold
  Flood    // Rainfall above threshold
}

// Policy data stored in UTXO
pub type PolicyDatum {
  farmer: Address,
  coverage_amount: Int,        // Lovelace
  premium: Int,                // Lovelace
  location: ByteArray,         // e.g., "VietnamDelta"
  risk_type: RiskType,
  threshold: Int,              // Rainfall in mm
  start_date: PosixTime,       // MS since epoch
  end_date: PosixTime,
  oracle_pubkey_hash: VerificationKeyHash,
}

// Oracle weather data
pub type WeatherData {
  location: ByteArray,
  rainfall_mm: Int,
  temperature_celsius: Int,
  timestamp: PosixTime,
}

// Actions on policy
pub type PolicyRedeemer {
  Claim { 
    oracle_signature: ByteArray, 
    weather_data: WeatherData 
  }
  Cancel
}
```

#### Validator Logic

```aiken
validator climate_insurance {
  spend(datum_opt, redeemer, _own_ref, ctx) {
    expect Some(datum) = datum_opt
    let tx = ctx.transaction
    
    when redeemer is {
      // === CLAIM PAYOUT ===
      Claim { oracle_signature, weather_data } -> {
        // 1. Time validation
        expect valid_time_range(
          tx.validity_range, 
          datum.start_date, 
          datum.end_date
        )
        
        // 2. Location match
        expect weather_data.location == datum.location
        
        // 3. Risk condition check
        let triggered = check_risk_condition(
          datum.risk_type,
          datum.threshold,
          weather_data
        )
        expect triggered
        
        // 4. Oracle verification
        expect verify_oracle_data(
          datum.oracle_pubkey_hash,
          weather_data,
          oracle_signature
        )
        
        // 5. Payout to farmer
        expect payout_to_farmer(
          tx.outputs,
          datum.farmer,
          datum.coverage_amount
        )
        
        True
      }
      
      // === CANCEL & REFUND ===
      Cancel -> {
        // 1. Policy expired
        expect policy_expired(tx.validity_range, datum.end_date)
        
        // 2. Refund (80%)
        let refund = datum.premium * 80 / 100
        expect payout_to_farmer(tx.outputs, datum.farmer, refund)
        
        // 3. Farmer signature
        expect signed_by_farmer(tx.extra_signatories, datum.farmer)
        
        True
      }
    }
  }
}
```

#### Helper Functions

**Time Validation:**
```aiken
fn valid_time_range(
  validity_range: ValidityRange,
  start: PosixTime,
  end: PosixTime,
) -> Bool {
  // TX validity must be within policy period
  when validity_range.lower_bound.bound_type is {
    Finite(tx_start) -> 
      when validity_range.upper_bound.bound_type is {
        Finite(tx_end) -> 
          tx_start >= start && tx_end <= end
        _ -> False
      }
    _ -> False
  }
}
```

**Risk Condition Check:**
```aiken
fn check_risk_condition(
  risk_type: RiskType,
  threshold: Int,
  weather: WeatherData,
) -> Bool {
  when risk_type is {
    Drought -> weather.rainfall_mm < threshold
    Flood -> weather.rainfall_mm > threshold
  }
}
```

**Payout Verification:**
```aiken
fn payout_to_farmer(
  outputs: List<Output>,
  farmer_address: Address,
  required_amount: Int,
) -> Bool {
  // Recursively check outputs
  when outputs is {
    [] -> False
    [output, ..rest] ->
      if output.address == farmer_address {
        let ada = assets.lovelace_of(output.value)
        ada >= required_amount
      } else {
        payout_to_farmer(rest, farmer_address, required_amount)
      }
  }
}
```

---

## Data Flow

### Flow 1: Create Policy

```
Farmer (Frontend)
    │
    │ Parameters:
    │ - Coverage: 50 ADA
    │ - Premium: 5 ADA
    │ - Location: "VietnamDelta"
    │ - Risk: Drought
    │ - Threshold: 100mm
    │ - Duration: 90 days
    ▼
Lucid SDK
    │
    │ 1. Create PolicyDatum
    │ 2. Encode to Plutus Data (CBOR)
    │ 3. Build TX:
    │    - Input: Farmer's UTXOs (55 ADA)
    │    - Output: Contract UTXO (55 ADA) with inline datum
    ▼
Sign & Submit
    │
    ▼
Blockchain
    │
    │ Result: Policy UTXO locked in contract
    │ TxHash: abc123...
    ▼
Explorer
```

### Flow 2: Claim Payout

```
Oracle Service
    │
    │ Weather Data:
    │ - Location: "VietnamDelta"
    │ - Rainfall: 45mm (< 100mm threshold!)
    │ - Temp: 36°C
    │ - Timestamp: 1704067200000
    │
    │ 1. Fetch from API
    │ 2. Sign data with private key
    ▼
Farmer (Frontend)
    │
    │ 1. Get oracle signature
    │ 2. Find policy UTXO
    ▼
Lucid SDK
    │
    │ 1. Create Claim redeemer
    │ 2. Build TX:
    │    - Spend: Policy UTXO (55 ADA)
    │    - Output: Farmer address (50 ADA coverage)
    │    - Redeemer: { Claim, signature, weather_data }
    │    - ValidityRange: current ± 10 min
    ▼
Smart Contract Validation
    │
    │ ✓ Time in range
    │ ✓ Location matches
    │ ✓ Rainfall 45mm < 100mm threshold
    │ ✓ Oracle signature valid
    │ ✓ Payout to correct farmer
    ▼
Execute Payout
    │
    │ Result: 50 ADA sent to farmer
    │ TxHash: def456...
    ▼
Success
```

---

## Off-chain Architecture

### File Structure

```
src/
├── types.ts              # TypeScript type definitions
├── contract.ts           # Main contract interface
├── utils/
│   └── encoding.ts       # Datum/Redeemer encoding
└── examples/
    ├── create-policy.ts  # CLI example: create
    └── claim-payout.ts   # CLI example: claim
```

### Key Classes

#### ClimateInsurance Class

```typescript
class ClimateInsurance {
  private lucid: Lucid;
  private scriptCbor: string;
  private scriptAddress: Address;

  // Initialize with Lucid instance
  constructor(lucid: Lucid) {
    this.lucid = lucid;
    // Load contract from plutus.json
    const contractInfo = JSON.parse(fs.readFileSync(...));
    this.scriptCbor = contractInfo.compiledCode;
    this.scriptAddress = lucid.utils.validatorToAddress({
      type: 'PlutusV3',
      script: this.scriptCbor
    });
  }

  // Create new policy
  async createPolicy(params: CreatePolicyParams): Promise<TxComplete> {
    const datum = encodePolicyDatum({
      farmer: params.farmerAddress,
      coverage_amount: params.coverageAmount,
      premium: params.premium,
      location: params.location,
      risk_type: params.riskType,
      threshold: params.threshold,
      start_date: Date.now(),
      end_date: Date.now() + params.durationDays * 86400000,
      oracle_pubkey_hash: params.oraclePubKeyHash,
    });

    return await this.lucid
      .newTx()
      .pay.ToAddressWithData(
        this.scriptAddress,
        { kind: 'inline', value: datum },
        { lovelace: params.premium + params.coverageAmount }
      )
      .complete();
  }

  // Claim payout
  async claimPayout(params: ClaimPayoutParams): Promise<TxComplete> {
    const utxos = await this.lucid.utxosByOutRef([params.policyUtxo]);
    const policyUtxo = utxos[0];

    const redeemer = encodePolicyRedeemer({
      type: 'Claim',
      oracle_signature: params.oracleSignature,
      weather_data: params.weatherData,
    });

    return await this.lucid
      .newTx()
      .collectFrom([policyUtxo], redeemer)
      .attach.SpendingValidator({
        type: 'PlutusV3',
        script: this.scriptCbor
      })
      .validFrom(Date.now() - 600000)
      .validTo(Date.now() + 600000)
      .complete();
  }

  // Get active policies
  async getPolicies(address: Address): Promise<UTxO[]> {
    const scriptUtxos = await this.lucid.utxosAt(this.scriptAddress);
    return scriptUtxos.filter(utxo => {
      const datum = decodePolicyDatum(utxo.datum);
      return datum.farmer === address;
    });
  }
}
```

---

## Frontend Architecture

### Technology Stack

- **Framework**: Next.js 15 (React 19)
- **Styling**: CSS Modules + Global CSS
- **State Management**: React Context API
- **Wallet**: CIP-30 Integration
- **Blockchain**: Lucid Evolution

### Component Structure

```
frontend/
├── app/
│   ├── page.tsx           # Main dashboard
│   ├── layout.tsx         # Root layout with providers
│   └── globals.css        # Global styles
│
├── contexts/
│   └── WalletContext.tsx  # Wallet connection state
│
└── components/            # (Future modular components)
    ├── WalletButton.tsx
    ├── PolicyForm.tsx
    └── PolicyList.tsx
```

### Wallet Context

```typescript
interface WalletContextType {
  lucid: Lucid | null;
  address: string | null;
  walletName: string | null;
  connecting: boolean;
  connectWallet: (walletName: string) => Promise<void>;
  disconnectWallet: () => void;
  availableWallets: string[];
}
```

**Features:**
- Auto-detect installed wallets (Nami, Eternl, Lace, etc.)
- Persistent connection (localStorage)
- CIP-30 API integration
- Lucid initialization with Blockfrost

---

## Security Model

### Threat Model

| Threat | Mitigation |
|--------|-----------|
| **Fake weather data** | Oracle signature verification |
| **Premature claim** | Time-based validation |
| **Wrong payout recipient** | Address matching in validator |
| **Replay attacks** | UTXO consumption (spent once) |
| **Front-running** | Not applicable (deterministic) |
| **Oracle failure** | Multiple oracle support (future) |

### Access Control

```
┌────────────────────────────────────────┐
│         Smart Contract UTXOs           │
├────────────────────────────────────────┤
│  Action        │  Who Can Execute     │
├────────────────┼─────────────────────  │
│  Create Policy │  Anyone (pays)       │
│  Claim Payout  │  Anyone (with oracle)│
│  Cancel Policy │  Farmer only (sig)   │
└────────────────────────────────────────┘
```

### Validation Checklist

#### Claim Transaction
- [ ] Current time within policy period
- [ ] Weather location matches policy
- [ ] Risk threshold met (drought OR flood)
- [ ] Oracle signature verified
- [ ] Payout ≥ coverage amount
- [ ] Payout address = farmer address
- [ ] TX validity range set correctly

#### Cancel Transaction
- [ ] Current time > policy end date
- [ ] Refund ≥ 80% of premium
- [ ] Refund address = farmer address
- [ ] Transaction signed by farmer

---

## Performance Considerations

### Transaction Costs (Estimated)

| Operation | TX Size | Fee | Collateral |
|-----------|---------|-----|------------|
| Create Policy | ~300 bytes | ~0.2 ADA | N/A |
| Claim Payout | ~500 bytes | ~0.4 ADA | ~5 ADA |
| Cancel Policy | ~400 bytes | ~0.3 ADA | ~5 ADA |

### Optimization Strategies

1. **Datum Size**: Keep datum minimal (currently ~200 bytes)
2. **Redeemer**: Use constructor indices (0 = Claim, 1 = Cancel)
3. **UTXO Consolidation**: Merge small UTXOs before transactions
4. **Batch Processing**: Future feature for multiple claims

---

## Future Enhancements

### Phase 2: Advanced Features
- [ ] Multi-oracle consensus
- [ ] Partial payouts (severity-based)
- [ ] NFT policy tokens
- [ ] DAO governance

### Phase 3: Production Ready
- [ ] Professional audit
- [ ] Mainnet deployment
- [ ] Insurance pool mechanism
- [ ] Reinsurance layer

---

**Document Version**: 1.0.0  
**Last Updated**: January 2026  
**Authors**: ClimateGuard Development Team

use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use aiken/interval.{Finite}
use aiken/primitive/bytearray
use cardano/address.{Address, VerificationKey}
use cardano/assets
use cardano/script_context.{ScriptContext}
use cardano/transaction.{
  Output, OutputReference, Transaction, ValidityRange,
}

// ============================================================================
// TYPES & DATA STRUCTURES
// ============================================================================

/// PosixTime in milliseconds since epoch
pub type PosixTime =
  Int

/// Type of climate risk covered by the policy
pub type RiskType {
  Drought  // Hạn hán - rainfall below threshold
  Flood    // Lũ lụt - rainfall above threshold
}

/// Insurance policy datum stored in UTXO
pub type PolicyDatum {
  farmer: Address,
  coverage_amount: Int,
  premium: Int,
  location: ByteArray,
  risk_type: RiskType,
  threshold: Int,
  start_date: PosixTime,
  end_date: PosixTime,
  oracle_pubkey_hash: VerificationKeyHash,
}

/// Weather data from oracle
pub type WeatherData {
  location: ByteArray,
  rainfall_mm: Int,
  temperature_celsius: Int,
  timestamp: PosixTime,
}

/// Actions that can be performed on a policy
pub type PolicyRedeemer {
  Claim { oracle_signature: ByteArray, weather_data: WeatherData }
  Cancel
}

// ============================================================================
// VALIDATOR LOGIC
// ============================================================================

/// Main validator for climate insurance contract
validator climate_insurance {
  spend(
    datum_opt: Option<PolicyDatum>,
    redeemer: PolicyRedeemer,
    _own_ref: OutputReference,
    ctx: ScriptContext,
  ) {
    // Extract datum
    expect Some(datum) = datum_opt
    
    // Get transaction info
    let tx = ctx.transaction
    
    when redeemer is {
      // ====================================================================
      // CLAIM: Farmer claims payout when conditions are met
      // ====================================================================
      Claim { oracle_signature, weather_data } -> {
        // 1. Verify policy is active (within date range)
        expect valid_time_range(tx.validity_range, datum.start_date, datum.end_date)
        
        // 2. Verify weather data location matches policy
        expect weather_data.location == datum.location
        
        // 3. Verify risk condition is triggered
        let condition_met = check_risk_condition(datum.risk_type, datum.threshold, weather_data)
        expect condition_met
        
        // 4. Verify oracle signature (simplified - in production use proper crypto verification)
        // In real implementation, verify_signature(oracle_pubkey_hash, weather_data, oracle_signature)
        expect verify_oracle_data(datum.oracle_pubkey_hash, weather_data, oracle_signature)
        
        // 5. Verify payout goes to farmer
        expect payout_to_farmer(tx.outputs, datum.farmer, datum.coverage_amount)
        
        True
      }
      
      // ====================================================================
      // CANCEL: Refund premium if policy expired without claim
      // ====================================================================
      Cancel -> {
        // 1. Verify policy has expired
        expect policy_expired(tx.validity_range, datum.end_date)
        
        // 2. Verify refund goes to farmer (partial refund: premium - service fee)
        let refund_amount = datum.premium * 80 / 100  // 80% refund
        expect payout_to_farmer(tx.outputs, datum.farmer, refund_amount)
        
        // 3. Verify farmer signed the transaction
        expect signed_by_farmer(tx.extra_signatories, datum.farmer)
        
        True
      }
    }
  }

  else(_) {
    fail @"Unsupported script purpose"
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/// Check if current time is within valid range
fn valid_time_range(
  validity_range: ValidityRange,
  start: PosixTime,
  end: PosixTime,
) -> Bool {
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

/// Check if policy has expired
fn policy_expired(validity_range: ValidityRange, end_date: PosixTime) -> Bool {
  when validity_range.lower_bound.bound_type is {
    Finite(tx_start) -> tx_start > end_date
    _ -> False
  }
}

/// Check if risk condition is met based on weather data
fn check_risk_condition(
  risk_type: RiskType,
  threshold: Int,
  weather: WeatherData,
) -> Bool {
  when risk_type is {
    Drought -> weather.rainfall_mm < threshold  // Rainfall below threshold = drought
    Flood -> weather.rainfall_mm > threshold    // Rainfall above threshold = flood
  }
}

/// Verify oracle data signature (simplified version)
/// In production, implement proper cryptographic signature verification
fn verify_oracle_data(
  _oracle_pubkey_hash: VerificationKeyHash,
  _weather_data: WeatherData,
  signature: ByteArray,
) -> Bool {
  // Simplified verification - check signature is not empty
  // Real implementation would use crypto.verify_signature()
  // with proper message hashing and ECDSA/EdDSA verification
  bytearray.length(signature) > 0
}

/// Verify payout is sent to farmer's address
fn payout_to_farmer(
  outputs: List<Output>,
  farmer_address: Address,
  required_amount: Int,
) -> Bool {
  when outputs is {
    [] -> False
    [output, ..rest] ->
      if output.address == farmer_address {
        let ada_amount = assets.lovelace_of(output.value)
        ada_amount >= required_amount
      } else {
        payout_to_farmer(rest, farmer_address, required_amount)
      }
  }
}

/// Check if farmer signed the transaction
fn signed_by_farmer(
  signatories: List<VerificationKeyHash>,
  farmer_address: Address,
) -> Bool {
  when farmer_address.payment_credential is {
    VerificationKey(pkh) ->
      list.has(signatories, pkh)
    _ -> False
  }
}

// ============================================================================
// TESTS
// ============================================================================

test check_drought_condition() {
  let weather = WeatherData {
    location: "Vietnam_Delta",
    rainfall_mm: 50,
    temperature_celsius: 35,
    timestamp: 1704067200000,
  }
  
  let drought_triggered = check_risk_condition(Drought, 100, weather)
  let flood_not_triggered = check_risk_condition(Flood, 200, weather)
  
  drought_triggered && !flood_not_triggered
}

test check_flood_condition() {
  let weather = WeatherData {
    location: "Vietnam_Delta",
    rainfall_mm: 250,
    temperature_celsius: 28,
    timestamp: 1704067200000,
  }
  
  let flood_triggered = check_risk_condition(Flood, 200, weather)
  let drought_not_triggered = check_risk_condition(Drought, 100, weather)
  
  flood_triggered && !drought_not_triggered
}

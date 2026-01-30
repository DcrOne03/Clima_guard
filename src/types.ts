/**
 * Climate Insurance Types
 * Type definitions matching the Aiken smart contract
 */

export type PosixTime = number; // Milliseconds since epoch

export enum RiskType {
  Drought = 0,
  Flood = 1,
}

export interface PolicyDatum {
  farmer: string; // Bech32 address
  coverage_amount: bigint; // Lovelace
  premium: bigint; // Lovelace
  location: string; // Location identifier
  risk_type: RiskType;
  threshold: number; // Rainfall threshold in mm
  start_date: PosixTime;
  end_date: PosixTime;
  oracle_pubkey_hash: string; // Hex string
}

export interface WeatherData {
  location: string;
  rainfall_mm: number;
  temperature_celsius: number;
  timestamp: PosixTime;
}

export interface PolicyRedeemer {
  type: 'Claim' | 'Cancel';
  oracle_signature?: string; // Hex string (for Claim)
  weather_data?: WeatherData; // (for Claim)
}

export interface CreatePolicyParams {
  farmerAddress: string;
  coverageAmount: bigint; // in Lovelace
  premium: bigint; // in Lovelace
  location: string;
  riskType: RiskType;
  threshold: number;
  durationDays: number; // Policy duration
  oraclePubKeyHash: string;
}

export interface ClaimPayoutParams {
  policyUtxo: {
    txHash: string;
    outputIndex: number;
  };
  weatherData: WeatherData;
  oracleSignature: string;
}

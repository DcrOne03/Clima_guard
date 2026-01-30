/**
 * Data Encoding/Decoding Utilities
 * Convert between TypeScript types and Plutus Data (CBOR)
 */

import { Data } from '@lucid-evolution/lucid';
import { PolicyDatum, RiskType, WeatherData, PolicyRedeemer } from './types.js';

/**
 * Encode PolicyDatum to Plutus Data
 */
export function encodePolicyDatum(datum: PolicyDatum): string {
  // PolicyDatum structure in Aiken:
  // {
  //   farmer: Address,
  //   coverage_amount: Int,
  //   premium: Int,
  //   location: ByteArray,
  //   risk_type: RiskType (Drought=0, Flood=1),
  //   threshold: Int,
  //   start_date: PosixTime,
  //   end_date: PosixTime,
  //   oracle_pubkey_hash: VerificationKeyHash
  // }
  
  const datumFields = Data.to({
    fields: [
      // farmer address (as Address type with payment credential)
      datum.farmer,
      // coverage_amount
      datum.coverage_amount,
      // premium
      datum.premium,
      // location (as ByteArray)
      Data.toBytes(datum.location),
      // risk_type (Constructor: 0 for Drought, 1 for Flood)
      { alternative: datum.risk_type, fields: [] },
      // threshold
      BigInt(datum.threshold),
      // start_date
      BigInt(datum.start_date),
      // end_date
      BigInt(datum.end_date),
      // oracle_pubkey_hash
      datum.oracle_pubkey_hash,
    ]
  });

  return datumFields;
}

/**
 * Decode PolicyDatum from Plutus Data
 */
export function decodePolicyDatum(datumCbor: string): PolicyDatum {
  const fields = Data.from(datumCbor) as any;
  
  return {
    farmer: fields.fields[0],
    coverage_amount: fields.fields[1],
    premium: fields.fields[2],
    location: Data.fromBytes(fields.fields[3]),
    risk_type: fields.fields[4].alternative as RiskType,
    threshold: Number(fields.fields[5]),
    start_date: Number(fields.fields[6]),
    end_date: Number(fields.fields[7]),
    oracle_pubkey_hash: fields.fields[8],
  };
}

/**
 * Encode WeatherData to Plutus Data
 */
export function encodeWeatherData(data: WeatherData): any {
  return {
    fields: [
      Data.toBytes(data.location),
      BigInt(data.rainfall_mm),
      BigInt(data.temperature_celsius),
      BigInt(data.timestamp),
    ]
  };
}

/**
 * Encode PolicyRedeemer to Plutus Data
 */
export function encodePolicyRedeemer(redeemer: PolicyRedeemer): string {
  if (redeemer.type === 'Claim') {
    // Claim { oracle_signature, weather_data }
    return Data.to({
      alternative: 0,
      fields: [
        redeemer.oracle_signature!,
        encodeWeatherData(redeemer.weather_data!),
      ]
    });
  } else {
    // Cancel
    return Data.to({
      alternative: 1,
      fields: []
    });
  }
}

/**
 * ClimateGuard Insurance Contract Interface
 * Main SDK for interacting with the climate insurance smart contract
 */

import {
  Lucid,
  Blockfrost,
  UTxO,
  TxComplete,
  TxSigned,
  Address,
  OutRef,
  Constr,
  Data,
} from '@lucid-evolution/lucid';
import * as fs from 'fs';
import * as path from 'path';
import {
  CreatePolicyParams,
  ClaimPayoutParams,
  PolicyDatum,
  RiskType,
  PolicyRedeemer,
} from './types.js';
import { encodePolicyDatum, encodePolicyRedeemer } from './utils/encoding.js';

export class ClimateInsurance {
  private lucid: Lucid;
  private scriptCbor: string;
  private scriptAddress: Address;

  constructor(lucid: Lucid) {
    this.lucid = lucid;
    
    // Load contract from plutus.json
    const contractInfo = JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), 'smartcontract', 'contract-info.json'),
        'utf-8'
      )
    );
    
    this.scriptCbor = contractInfo.compiledCode;
    
    // Calculate script address
    const script = {
      type: 'PlutusV3' as const,
      script: this.scriptCbor,
    };
    
    this.scriptAddress = this.lucid.utils.validatorToAddress(script);
  }

  /**
   * Get the contract's script address
   */
  getContractAddress(): Address {
    return this.scriptAddress;
  }

  /**
   * Create a new insurance policy
   * Locks premium + coverage amount in the contract
   */
  async createPolicy(params: CreatePolicyParams): Promise<TxComplete> {
    const now = Date.now();
    const startDate = now;
    const endDate = now + params.durationDays * 24 * 60 * 60 * 1000;

    // Create datum
    const datum: PolicyDatum = {
      farmer: params.farmerAddress,
      coverage_amount: params.coverageAmount,
      premium: params.premium,
      location: params.location,
      risk_type: params.riskType,
      threshold: params.threshold,
      start_date: startDate,
      end_date: endDate,
      oracle_pubkey_hash: params.oraclePubKeyHash,
    };

    // Total amount to lock = premium + coverage
    const totalLocked = params.premium + params.coverageAmount;

    // Build transaction
    const tx = await this.lucid
      .newTx()
      .pay.ToAddressWithData(
        this.scriptAddress,
        {
          kind: 'inline',
          value: encodePolicyDatum(datum),
        },
        { lovelace: totalLocked }
      )
      .complete();

    return tx;
  }

  /**
   * Claim payout when risk condition is met
   */
  async claimPayout(params: ClaimPayoutParams): Promise<TxComplete> {
    // Get the policy UTXO
    const utxoRef: OutRef = {
      txHash: params.policyUtxo.txHash,
      outputIndex: params.policyUtxo.outputIndex,
    };

    const utxos = await this.lucid.utxosByOutRef([utxoRef]);
    
    if (utxos.length === 0) {
      throw new Error('Policy UTXO not found');
    }

    const policyUtxo = utxos[0];

    // Create redeemer
    const redeemer: PolicyRedeemer = {
      type: 'Claim',
      oracle_signature: params.oracleSignature,
      weather_data: params.weatherData,
    };

    const redeemerData = encodePolicyRedeemer(redeemer);

    // Get datum from UTXO
    if (!policyUtxo.datum) {
      throw new Error('Policy UTXO has no datum');
    }

    const script = {
      type: 'PlutusV3' as const,
      script: this.scriptCbor,
    };

    // Set validity range (current time ± 10 minutes)
    const now = Date.now();
    const validFrom = now - 10 * 60 * 1000;
    const validTo = now + 10 * 60 * 1000;

    // Build transaction to spend from contract
    const tx = await this.lucid
      .newTx()
      .collectFrom([policyUtxo], redeemerData)
      .attach.SpendingValidator(script)
      .validFrom(validFrom)
      .validTo(validTo)
      .complete();

    return tx;
  }

  /**
   * Cancel policy and get refund (after expiration)
   */
  async cancelPolicy(policyUtxo: { txHash: string; outputIndex: number }): Promise<TxComplete> {
    const utxoRef: OutRef = {
      txHash: policyUtxo.txHash,
      outputIndex: policyUtxo.outputIndex,
    };

    const utxos = await this.lucid.utxosByOutRef([utxoRef]);
    
    if (utxos.length === 0) {
      throw new Error('Policy UTXO not found');
    }

    const utxo = utxos[0];

    // Create Cancel redeemer
    const redeemer: PolicyRedeemer = {
      type: 'Cancel',
    };

    const redeemerData = encodePolicyRedeemer(redeemer);

    const script = {
      type: 'PlutusV3' as const,
      script: this.scriptCbor,
    };

    // Set validity range to after policy expiration
    // For testing, use current time + buffer
    const now = Date.now();
    const validFrom = now;
    const validTo = now + 30 * 60 * 1000; // 30 min window

    const tx = await this.lucid
      .newTx()
      .collectFrom([utxo], redeemerData)
      .attach.SpendingValidator(script)
      .validFrom(validFrom)
      .validTo(validTo)
      .addSigner(await this.lucid.wallet().address())
      .complete();

    return tx;
  }

  /**
   * Get all active policies for an address
   */
  async getPolicies(address: Address): Promise<UTxO[]> {
    const scriptUtxos = await this.lucid.utxosAt(this.scriptAddress);
    
    // Filter UTXOs that have this address as farmer in datum
    return scriptUtxos.filter(utxo => {
      if (!utxo.datum) return false;
      
      try {
        const fields = Data.from(utxo.datum) as any;
        const farmerAddress = fields.fields[0];
        return farmerAddress === address;
      } catch {
        return false;
      }
    });
  }
}

/**
 * Initialize Lucid with Blockfrost
 */
export async function initializeLucid(
  blockfrostApiKey: string,
  network: 'Mainnet' | 'Preprod' | 'Preview' = 'Preprod',
  seedPhrase?: string
): Promise<Lucid> {
  const lucid = await Lucid(
    new Blockfrost(
      `https://cardano-${network.toLowerCase()}.blockfrost.io/api/v0`,
      blockfrostApiKey
    ),
    network
  );

  if (seedPhrase) {
    lucid.selectWallet.fromSeed(seedPhrase);
  }

  return lucid;
}

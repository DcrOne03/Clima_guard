/**
 * Example: Claim Payout
 * 
 * Run: npm run test:claim
 */

import dotenv from 'dotenv';
import { initializeLucid, ClimateInsurance } from '../index.js';

dotenv.config();

async function main() {
  console.log('💰 Claiming Insurance Payout...\n');

  const lucid = await initializeLucid(
    process.env.BLOCKFROST_API_KEY!,
    'Preprod',
    process.env.WALLET_SEED_PHRASE
  );

  const insurance = new ClimateInsurance(lucid);
  const farmerAddress = await lucid.wallet().address();

  console.log('👨‍🌾 Farmer Address:', farmerAddress);
  
  // Find farmer's policies
  console.log('\n🔍 Searching for active policies...');
  const policies = await insurance.getPolicies(farmerAddress);
  
  if (policies.length === 0) {
    console.log('❌ No active policies found for this address');
    return;
  }

  console.log('✅ Found', policies.length, 'active policy(ies)');
  
  // Use first policy for example
  const policyUtxo = policies[0];
  console.log('\n📋 Policy UTXO:');
  console.log('   Tx Hash:', policyUtxo.txHash);
  console.log('   Output Index:', policyUtxo.outputIndex);
  console.log('   Value:', Number(policyUtxo.assets.lovelace) / 1_000_000, 'ADA');

  // Simulated weather data from oracle
  const weatherData = {
    location: 'VietnamDelta',
    rainfall_mm: 45, // Below drought threshold of 100mm
    temperature_celsius: 36,
    timestamp: Date.now(),
  };

  // Simulated oracle signature (in production, this would come from a real oracle)
  const oracleSignature = '0000000000000000000000000000000000000000000000000000000000000001';

  console.log('\n🌡️  Weather Data:');
  console.log('   Location:', weatherData.location);
  console.log('   Rainfall:', weatherData.rainfall_mm, 'mm');
  console.log('   Temperature:', weatherData.temperature_celsius, '°C');
  console.log('   Timestamp:', new Date(weatherData.timestamp).toLocaleString());

  try {
    console.log('\n🔨 Building claim transaction...');
    const tx = await insurance.claimPayout({
      policyUtxo: {
        txHash: policyUtxo.txHash,
        outputIndex: policyUtxo.outputIndex,
      },
      weatherData,
      oracleSignature,
    });

    console.log('✍️  Signing transaction...');
    const signedTx = await tx.sign.withWallet().complete();
    
    console.log('📤 Submitting transaction...');
    const txHash = await signedTx.submit();
    
    console.log('\n✅ Claim successful!');
    console.log('   Tx Hash:', txHash);
    console.log('   Explorer: https://preprod.cardanoscan.io/transaction/' + txHash);
    
  } catch (error) {
    console.error('\n❌ Error claiming payout:', error);
    throw error;
  }
}

main().catch(console.error);

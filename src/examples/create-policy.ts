/**
 * Example: Create Insurance Policy
 * 
 * Run: npm run test:create
 */

import dotenv from 'dotenv';
import { initializeLucid, ClimateInsurance, RiskType } from '../index.js';

dotenv.config();

async function main() {
  console.log('🌾 Creating Climate Insurance Policy...\n');

  // Initialize Lucid with environment variables
  const lucid = await initializeLucid(
    process.env.BLOCKFROST_API_KEY!,
    'Preprod',
    process.env.WALLET_SEED_PHRASE
  );

  const insurance = new ClimateInsurance(lucid);
  
  console.log('📋 Contract Address:', insurance.getContractAddress());
  
  const farmerAddress = await lucid.wallet().address();
  console.log('👨‍🌾 Farmer Address:', farmerAddress);

  // Policy parameters
  const params = {
    farmerAddress: farmerAddress,
    coverageAmount: 50_000_000n, // 50 ADA coverage
    premium: 5_000_000n, // 5 ADA premium
    location: 'VietnamDelta',
    riskType: RiskType.Drought,
    threshold: 100, // 100mm rainfall threshold
    durationDays: 90, // 3 months
    oraclePubKeyHash: '0000000000000000000000000000000000000000000000000000000000000000', // Placeholder
  };

  console.log('\n📝 Policy Details:');
  console.log('  Coverage:', Number(params.coverageAmount) / 1_000_000, 'ADA');
  console.log('  Premium:', Number(params.premium) / 1_000_000, 'ADA');
  console.log('  Location:', params.location);
  console.log('  Risk Type:', params.riskType === RiskType.Drought ? 'Drought' : 'Flood');
  console.log('  Threshold:', params.threshold, 'mm');
  console.log('  Duration:', params.durationDays, 'days');

  try {
    console.log('\n🔨 Building transaction...');
    const tx = await insurance.createPolicy(params);
    
    console.log('✍️  Signing transaction...');
    const signedTx = await tx.sign.withWallet().complete();
    
    console.log('📤 Submitting transaction...');
    const txHash = await signedTx.submit();
    
    console.log('\n✅ Policy created successfully!');
    console.log('   Tx Hash:', txHash);
    console.log('   Explorer: https://preprod.cardanoscan.io/transaction/' + txHash);
    
  } catch (error) {
    console.error('\n❌ Error creating policy:', error);
    throw error;
  }
}

main().catch(console.error);

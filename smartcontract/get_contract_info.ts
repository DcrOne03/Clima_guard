/**
 * Get Smart Contract Information for Deployment
 * 
 * This script extracts contract information from plutus.json
 * and calculates the contract address on Cardano preprod testnet
 */

import * as fs from 'fs';
import * as crypto from 'crypto';

interface PlutusBlueprint {
  validators: Array<{
    title: string;
    hash: string;
    compiledCode: string;
  }>;
}

// Read plutus.json
const plutusJson: PlutusBlueprint = JSON.parse(
  fs.readFileSync('./plutus.json', 'utf-8')
);

// Get the spend validator (first one)
const validator = plutusJson.validators.find(v => 
  v.title.includes('spend')
);

if (!validator) {
  console.error('❌ Spend validator not found!');
  process.exit(1);
}

console.log('🌾 ClimateGuard Insurance Contract Information\n');
console.log('=' .repeat(60));

// Script Hash
console.log('\n📝 Script Hash:');
console.log(validator.hash);

// Calculate Script Address for preprod (testnet = 0x00)
// Script credential: type 1 (script) + hash
const scriptCredential = Buffer.concat([
  Buffer.from([0x71]), // testnet + script credential (0x70 | 0x01)
  Buffer.from(validator.hash, 'hex')
]);

// Bech32 encoding would be done by cardano-cli or libraries
// For now, show hex format
console.log('\n🏠 Contract Address (hex):');
console.log(scriptCredential.toString('hex'));

// Contract info for deployment
console.log('\n📋 Deployment Information:');
console.log('  Network: Cardano Preprod Testnet');
console.log('  Plutus Version: V3');
console.log('  Compiled Code Length:', validator.compiledCode.length, 'chars');

console.log('\n✅ Contract built successfully!');
console.log('\n📌 Next Steps:');
console.log('  1. Fund the contract address with test ADA');
console.log('  2. Use Lucid Evolution to interact with the contract');
console.log('  3. Deploy frontend with CIP-30 wallet integration');
console.log('=' .repeat(60));

// Export contract info for off-chain usage
const contractInfo = {
  scriptHash: validator.hash,
  compiledCode: validator.compiledCode,
  network: 'preprod',
  plutusVersion: 'v3'
};

fs.writeFileSync(
  './contract-info.json',
  JSON.stringify(contractInfo, null, 2)
);

console.log('\n💾 Contract info exported to: contract-info.json\n');

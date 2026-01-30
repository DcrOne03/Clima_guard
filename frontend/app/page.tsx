/**
 * Home Page - ClimateGuard Dashboard
 */

'use client';

import { useState } from 'react';
import { useWallet } from '../contexts/WalletContext';

export default function Home() {
  const { address, walletName, connecting, connectWallet, disconnectWallet, availableWallets } = useWallet();
  const [showWalletModal, setShowWalletModal] = useState(false);

  // Policy creation form state
  const [coverageAmount, setCoverageAmount] = useState('50');
  const [premium, setPremium] = useState('5');
  const [location, setLocation] = useState('VietnamDelta');
  const [riskType, setRiskType] = useState('drought');
  const [threshold, setThreshold] = useState('100');
  const [duration, setDuration] = useState('90');
  const [creating, setCreating] = useState(false);
  const [txHash, setTxHash] = useState('');

  const handleCreatePolicy = async () => {
    if (!address) {
      alert('Please connect your wallet first');
      return;
    }

    setCreating(true);
    setTxHash('');

    try {
      // In production, call the actual contract SDK
      // For now, simulate transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockTxHash = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
      setTxHash(mockTxHash);
      
      alert('Policy created successfully!\n\nNote: This is a demo. Integrate with actual SDK for production.');
      
    } catch (error: any) {
      console.error('Error creating policy:', error);
      alert(`Failed to create policy: ${error.message}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <header style={{ textAlign: 'center', padding: '2rem 0' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🌾 ClimateGuard</h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
          Decentralized Climate Insurance for Farmers
        </p>
      </header>

      {/* Wallet Connection */}
      <div className="card">
        <h2 style={{ marginBottom: '1rem' }}>💳 Wallet Connection</h2>
        
        {!address ? (
          <div>
            <p style={{ marginBottom: '1rem' }}>
              Connect your Cardano wallet to create and manage insurance policies
            </p>
            
            {availableWallets.length > 0 ? (
              <div className="grid grid-2">
                {availableWallets.map(name => (
                  <button
                    key={name}
                    className="button"
                    onClick={() => connectWallet(name)}
                    disabled={connecting}
                  >
                    {connecting ? <span className="loading"></span> : `Connect ${name.charAt(0).toUpperCase() + name.slice(1)}`}
                  </button>
                ))}
              </div>
            ) : (
              <div className="alert alert-info">
                <p>No Cardano wallet detected.</p>
                <p>Please install a CIP-30 compatible wallet like Nami, Eternl, or Lace.</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="alert alert-success">
              <p><strong>Connected:</strong> {walletName}</p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', wordBreak: 'break-all' }}>
                {address}
              </p>
            </div>
            <button className="button button-secondary" onClick={disconnectWallet}>
              Disconnect
            </button>
          </div>
        )}
      </div>

      {/* Create Policy Form */}
      {address && (
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>📝 Create Insurance Policy</h2>
          
          <form onSubmit={(e) => { e.preventDefault(); handleCreatePolicy(); }}>
            <div className="grid grid-2">
              <div>
                <label className="label">Coverage Amount (ADA)</label>
                <input
                  type="number"
                  className="input"
                  value={coverageAmount}
                  onChange={(e) => setCoverageAmount(e.target.value)}
                  min="10"
                  step="1"
                  required
                />
              </div>

              <div>
                <label className="label">Premium (ADA)</label>
                <input
                  type="number"
                  className="input"
                  value={premium}
                  onChange={(e) => setPremium(e.target.value)}
                  min="1"
                  step="0.1"
                  required
                />
              </div>

              <div>
                <label className="label">Location</label>
                <input
                  type="text"
                  className="input"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., VietnamDelta"
                  required
                />
              </div>

              <div>
                <label className="label">Risk Type</label>
                <select
                  className="select"
                  value={riskType}
                  onChange={(e) => setRiskType(e.target.value)}
                >
                  <option value="drought">Drought</option>
                  <option value="flood">Flood</option>
                </select>
              </div>

              <div>
                <label className="label">Rainfall Threshold (mm)</label>
                <input
                  type="number"
                  className="input"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  min="0"
                  step="1"
                  required
                />
              </div>

              <div>
                <label className="label">Duration (days)</label>
                <input
                  type="number"
                  className="input"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  min="7"
                  max="365"
                  step="1"
                  required
                />
              </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <button
                type="submit"
                className="button"
                disabled={creating}
                style={{ width: '100%', padding: '1rem' }}
              >
                {creating ? (
                  <>
                    <span className="loading"></span>
                    <span style={{ marginLeft: '0.5rem' }}>Creating Policy...</span>
                  </>
                ) : (
                  'Create Policy'
                )}
              </button>
            </div>

            {txHash && (
              <div className="alert alert-success" style={{ marginTop: '1rem' }}>
                <p><strong>✅ Policy Created!</strong></p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', wordBreak: 'break-all' }}>
                  Tx: {txHash}
                </p>
                <a
                  href={`https://preprod.cardanoscan.io/transaction/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#4ade80', textDecoration: 'underline' }}
                >
                  View on Explorer →
                </a>
              </div>
            )}
          </form>

          <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
            <p><strong>ℹ️ How it works:</strong></p>
            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li>Your premium + coverage amount will be locked in the smart contract</li>
              <li>If weather conditions meet the threshold, you can claim the payout</li>
              <li>Oracle verifies weather data before payout</li>
              <li>After expiration without claim, you can cancel and get 80% refund</li>
            </ul>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '2rem 0', opacity: 0.8 }}>
        <p>Built on Cardano | Smart Contract: Aiken | Off-chain: Lucid Evolution</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
          Preprod Testnet | For demonstration purposes
        </p>
      </footer>
    </div>
  );
}

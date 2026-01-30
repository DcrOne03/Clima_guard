/**
 * Cardano Wallet Context
 * Handles CIP-30 wallet connection
 */

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Lucid, Blockfrost, UTxO } from '@lucid-evolution/lucid';

interface WalletContextType {
  lucid: Lucid | null;
  address: string | null;
  walletName: string | null;
  connecting: boolean;
  connectWallet: (walletName: string) => Promise<void>;
  disconnectWallet: () => void;
  availableWallets: string[];
}

const WalletContext = createContext<WalletContextType>({
  lucid: null,
  address: null,
  walletName: null,
  connecting: false,
  connectWallet: async () => {},
  disconnectWallet: () => {},
  availableWallets: [],
});

export const useWallet = () => useContext(WalletContext);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [lucid, setLucid] = useState<Lucid | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [availableWallets, setAvailableWallets] = useState<string[]>([]);

  // Initialize Lucid
  useEffect(() => {
    const initLucid = async () => {
      try {
        const network = process.env.NEXT_PUBLIC_NETWORK || 'Preprod';
        const apiKey = process.env.NEXT_PUBLIC_BLOCKFROST_API_KEY;

        if (!apiKey) {
          console.warn('Blockfrost API key not configured');
          return;
        }

        const lucidInstance = await Lucid(
          new Blockfrost(
            `https://cardano-${network.toLowerCase()}.blockfrost.io/api/v0`,
            apiKey
          ),
          network as any
        );

        setLucid(lucidInstance);
      } catch (error) {
        console.error('Failed to initialize Lucid:', error);
      }
    };

    initLucid();
  }, []);

  // Detect available wallets
  useEffect(() => {
    const detectWallets = () => {
      const wallets: string[] = [];
      
      if (typeof window !== 'undefined' && window.cardano) {
        // Common Cardano wallets
        const walletList = ['nami', 'eternl', 'flint', 'typhon', 'gerowallet', 'lace'];
        
        walletList.forEach(name => {
          if (window.cardano[name]) {
            wallets.push(name);
          }
        });
      }
      
      setAvailableWallets(wallets);
    };

    detectWallets();
    
    // Re-detect on interval (wallets might be installed/enabled later)
    const interval = setInterval(detectWallets, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const connectWallet = async (name: string) => {
    if (!lucid) {
      alert('Lucid not initialized');
      return;
    }

    setConnecting(true);

    try {
      // Check if wallet exists
      if (!window.cardano || !window.cardano[name]) {
        throw new Error(`${name} wallet not found. Please install it first.`);
      }

      // Enable wallet
      const api = await window.cardano[name].enable();
      
      // Select wallet in Lucid
      lucid.selectWallet.fromAPI(api);

      // Get address
      const addr = await lucid.wallet().address();
      
      setAddress(addr);
      setWalletName(name);
      
      // Store in localStorage
      localStorage.setItem('connectedWallet', name);
      
    } catch (error: any) {
      console.error('Wallet connection failed:', error);
      alert(`Failed to connect: ${error.message}`);
    } finally {
      setConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAddress(null);
    setWalletName(null);
    localStorage.removeItem('connectedWallet');
  };

  // Auto-reconnect on page load
  useEffect(() => {
    const autoConnect = async () => {
      const savedWallet = localStorage.getItem('connectedWallet');
      if (savedWallet && lucid && !address) {
        await connectWallet(savedWallet);
      }
    };

    autoConnect();
  }, [lucid]);

  return (
    <WalletContext.Provider
      value={{
        lucid,
        address,
        walletName,
        connecting,
        connectWallet,
        disconnectWallet,
        availableWallets,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

// Type declarations for CIP-30 wallets
declare global {
  interface Window {
    cardano: {
      [key: string]: {
        enable: () => Promise<any>;
        isEnabled: () => Promise<boolean>;
        apiVersion: string;
        name: string;
        icon: string;
      };
    };
  }
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAccount, useConnect, useDisconnect, useBalance, useSwitchChain } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { WalletState } from '../types';
import { BASE_NETWORK, BASE_SEPOLIA } from '../lib/constants';

export function useWallet() {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
  });

  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const { data: balance } = useBalance({
    address: address,
  });

  // Update wallet state when account changes
  useEffect(() => {
    setWalletState({
      address,
      isConnected,
      chainId,
      balance: balance?.formatted,
    });
  }, [address, isConnected, chainId, balance]);

  const connectWallet = useCallback(async () => {
    try {
      // Try Coinbase Wallet first, then fallback to injected
      const coinbaseConnector = connectors.find(c => c.id === 'coinbaseWallet');
      if (coinbaseConnector) {
        connect({ connector: coinbaseConnector });
      } else {
        connect({ connector: injected() });
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    }
  }, [connect, connectors]);

  const disconnectWallet = useCallback(() => {
    disconnect();
  }, [disconnect]);

  const switchToBase = useCallback(async () => {
    try {
      // Try Base mainnet first, fallback to Sepolia for testing
      const targetChain = process.env.NODE_ENV === 'production' ? BASE_NETWORK : BASE_SEPOLIA;
      await switchChain({ chainId: targetChain.chainId });
    } catch (error) {
      console.error('Failed to switch to Base network:', error);
      throw error;
    }
  }, [switchChain]);

  const isOnBaseNetwork = useCallback(() => {
    const targetChainId = process.env.NODE_ENV === 'production' ? BASE_NETWORK.chainId : BASE_SEPOLIA.chainId;
    return chainId === targetChainId;
  }, [chainId]);

  return {
    ...walletState,
    connectWallet,
    disconnectWallet,
    switchToBase,
    isOnBaseNetwork,
  };
}


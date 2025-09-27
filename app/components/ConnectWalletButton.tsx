'use client';

import { useWallet } from '../hooks/useWallet';
import { ConnectWalletButtonProps } from '../types';
import { Wallet, Loader2, CheckCircle } from 'lucide-react';

export function ConnectWalletButton({
  variant = 'default',
  onConnect,
  onDisconnect,
}: ConnectWalletButtonProps) {
  const { address, isConnected, connectWallet, disconnectWallet, isOnBaseNetwork, switchToBase } = useWallet();

  const handleClick = async () => {
    if (isConnected) {
      if (onDisconnect) {
        onDisconnect();
      } else {
        disconnectWallet();
      }
    } else {
      try {
        if (onConnect) {
          onConnect();
        } else {
          await connectWallet();
        }
      } catch (error) {
        console.error('Failed to connect wallet:', error);
      }
    }
  };

  const handleSwitchNetwork = async () => {
    try {
      await switchToBase();
    } catch (error) {
      console.error('Failed to switch network:', error);
    }
  };

  const getButtonContent = () => {
    if (variant === 'loading') {
      return (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Connecting...
        </>
      );
    }

    if (variant === 'connected' || isConnected) {
      const displayAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';
      return (
        <>
          <CheckCircle className="w-4 h-4" />
          {displayAddress}
        </>
      );
    }

    return (
      <>
        <Wallet className="w-4 h-4" />
        Connect Wallet
      </>
    );
  };

  const getButtonClasses = () => {
    const baseClasses = "btn-primary flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all duration-200";

    if (variant === 'loading') {
      return `${baseClasses} opacity-75 cursor-not-allowed`;
    }

    if (variant === 'connected' || isConnected) {
      return `${baseClasses} bg-green-600 hover:bg-green-700`;
    }

    return baseClasses;
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleClick}
        className={getButtonClasses()}
        disabled={variant === 'loading'}
      >
        {getButtonContent()}
      </button>

      {isConnected && !isOnBaseNetwork() && (
        <button
          onClick={handleSwitchNetwork}
          className="btn-secondary flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm"
        >
          Switch to Base Network
        </button>
      )}
    </div>
  );
}


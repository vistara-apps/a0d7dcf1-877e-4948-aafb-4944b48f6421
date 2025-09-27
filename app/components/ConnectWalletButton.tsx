'use client'

import { useState } from 'react'
import { MiniKit } from '@coinbase/onchainkit'

export function ConnectWalletButton() {
  const [isConnected, setIsConnected] = useState(false)
  const [address, setAddress] = useState<string>('')

  const connectWallet = async () => {
    try {
      // Initialize MiniKit
      await MiniKit.install()

      // Request wallet connection
      const response = await MiniKit.requestAccounts()

      if (response.accounts && response.accounts.length > 0) {
        setAddress(response.accounts[0])
        setIsConnected(true)
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error)
    }
  }

  const disconnectWallet = () => {
    setIsConnected(false)
    setAddress('')
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-2">
        <div className="bg-primary text-white px-4 py-2 rounded-md font-medium">
          {address.slice(0, 6)}...{address.slice(-4)}
        </div>
        <button
          onClick={disconnectWallet}
          className="text-body hover:text-primary transition-colors"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={connectWallet}
      className="bg-primary text-white px-6 py-3 rounded-md font-semibold hover:bg-primary/90 transition-colors"
    >
      Connect Wallet
    </button>
  )
}


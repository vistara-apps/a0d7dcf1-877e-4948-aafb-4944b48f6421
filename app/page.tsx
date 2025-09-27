'use client'

import { ConnectWalletButton } from './components/ConnectWalletButton'
import { DrawCard } from './components/DrawCard'

export default function Home() {
  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="border-b border-surface">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-display font-bold text-primary">FairDraw Protocol</h1>
              <p className="text-body text-muted-foreground">Trustless draws with on-chain insurance</p>
            </div>
            <ConnectWalletButton />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-heading mb-6">
            Trustless Draws with Complete Peace of Mind
          </h2>
          <p className="text-body max-w-2xl mx-auto mb-8">
            Experience verifiable, fair draws secured by smart contracts and backed by decentralized insurance.
            No more doubts about randomness or organizer reliability.
          </p>
          <div className="flex gap-4 justify-center">
            <button className="bg-primary text-white px-6 py-3 rounded-md font-semibold hover:bg-primary/90 transition-colors">
              Create a Draw
            </button>
            <button className="border border-primary text-primary px-6 py-3 rounded-md font-semibold hover:bg-primary/10 transition-colors">
              Browse Draws
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-surface">
        <div className="container mx-auto px-4">
          <h3 className="text-heading text-center mb-12">Why Choose FairDraw?</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-2xl">🎲</span>
              </div>
              <h4 className="text-lg font-semibold mb-2">Verifiable Randomness</h4>
              <p className="text-body">Chainlink VRF ensures cryptographically secure and auditable random outcomes.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-2xl">🔒</span>
              </div>
              <h4 className="text-lg font-semibold mb-2">Smart Contract Escrow</h4>
              <p className="text-body">Funds are held securely in escrow with automatic, trustless payouts.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-2xl">🛡️</span>
              </div>
              <h4 className="text-lg font-semibold mb-2">Decentralized Insurance</h4>
              <p className="text-body">Optional insurance protects against organizer insolvency and smart contract exploits.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Draws */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-heading text-center mb-12">Recent Draws</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Placeholder draw cards - will be replaced with real data */}
            <DrawCard
              id="1"
              title="Weekly Prize Draw"
              prize="100 USDC"
              participants={45}
              maxParticipants={100}
              endTime={new Date(Date.now() + 86400000)}
              status="active"
              hasInsurance={true}
            />
            <DrawCard
              id="2"
              title="NFT Giveaway"
              prize="Rare NFT"
              participants={23}
              maxParticipants={50}
              endTime={new Date(Date.now() + 172800000)}
              status="active"
              hasInsurance={false}
            />
            <DrawCard
              id="3"
              title="Community Fund"
              prize="500 USDC"
              participants={89}
              maxParticipants={89}
              endTime={new Date(Date.now() - 3600000)}
              status="completed"
              hasInsurance={true}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-body text-muted-foreground">
            Built on Base • Powered by Chainlink VRF • Secured by Smart Contracts
          </p>
        </div>
      </footer>
    </div>
  )
}


'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ConnectWalletButton } from '../components/ConnectWalletButton'
import { InsuranceToggle } from '../components/InsuranceToggle'
import { ParticipantList } from '../components/ParticipantList'

export default function JoinDrawPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const drawId = searchParams.get('id')

  const [drawData, setDrawData] = useState<any>(null)
  const [participants, setParticipants] = useState<any[]>([])
  const [insuranceEnabled, setInsuranceEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isJoining, setIsJoining] = useState(false)

  useEffect(() => {
    // TODO: Fetch draw data from contract
    // Mock data for now
    if (drawId) {
      setDrawData({
        id: drawId,
        title: 'Weekly Prize Draw',
        prize: '1.0 ETH',
        entryFee: '0.05',
        maxParticipants: 50,
        currentParticipants: 23,
        endTime: new Date(Date.now() + 86400000),
        creator: '0x1234...5678',
        description: 'Weekly prize draw with 1 ETH prize pool!'
      })

      setParticipants([
        { walletAddress: '0x1234567890123456789012345678901234567890', entryTimestamp: Date.now() - 3600000, isInsured: true },
        { walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', entryTimestamp: Date.now() - 7200000, isInsured: false },
        // Add more mock participants
      ])
    }
  }, [drawId])

  const calculateTotalCost = () => {
    if (!drawData) return '0'
    const entryFee = parseFloat(drawData.entryFee)
    const insurancePremium = insuranceEnabled ? entryFee * 0.05 : 0
    return (entryFee + insurancePremium).toFixed(4)
  }

  const handleJoinDraw = async () => {
    setIsJoining(true)
    try {
      // TODO: Integrate with smart contract
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Redirect to draw page
      router.push(`/draw/${drawId}`)
    } catch (error) {
      console.error('Failed to join draw:', error)
    } finally {
      setIsJoining(false)
    }
  }

  if (!drawData) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-body">Loading draw details...</p>
        </div>
      </div>
    )
  }

  const isFull = drawData.currentParticipants >= drawData.maxParticipants
  const timeLeft = Math.max(0, drawData.endTime.getTime() - Date.now())
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60))
  const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="border-b border-surface">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-display font-bold text-primary">
              FairDraw Protocol
            </Link>
            <ConnectWalletButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Draw Details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-surface rounded-lg p-6">
                <h1 className="text-heading mb-2">{drawData.title}</h1>
                <p className="text-body text-muted-foreground mb-4">{drawData.description}</p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Prize Pool</p>
                    <p className="text-2xl font-bold text-primary">{drawData.prize}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Entry Fee</p>
                    <p className="text-lg font-semibold">{drawData.entryFee} ETH</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Participants</p>
                    <p className="text-lg font-semibold">{drawData.currentParticipants}/{drawData.maxParticipants}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time Left</p>
                    <p className="text-lg font-semibold">{hoursLeft}h {minutesLeft}m</p>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground">
                  Created by: <span className="font-mono">{drawData.creator}</span>
                </div>
              </div>

              {/* Participants */}
              <ParticipantList participants={participants} variant="expandable" />
            </div>

            {/* Join Panel */}
            <div className="space-y-6">
              <div className="bg-surface rounded-lg p-6 sticky top-6">
                <h3 className="text-lg font-semibold mb-4">Join This Draw</h3>

                {isFull ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">This draw is full!</p>
                    <Link href="/" className="btn-secondary w-full text-center">
                      Browse Other Draws
                    </Link>
                  </div>
                ) : (
                  <>
                    <InsuranceToggle
                      entryFee={drawData.entryFee}
                      onChange={setInsuranceEnabled}
                    />

                    <div className="mt-6 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Entry Fee:</span>
                        <span>{drawData.entryFee} ETH</span>
                      </div>
                      {insuranceEnabled && (
                        <div className="flex justify-between text-sm">
                          <span>Insurance:</span>
                          <span>{(parseFloat(drawData.entryFee) * 0.05).toFixed(4)} ETH</span>
                        </div>
                      )}
                      <hr className="border-border" />
                      <div className="flex justify-between font-semibold">
                        <span>Total:</span>
                        <span>{calculateTotalCost()} ETH</span>
                      </div>
                    </div>

                    <button
                      onClick={handleJoinDraw}
                      disabled={isJoining}
                      className="btn-primary w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isJoining ? 'Joining Draw...' : 'Join Draw'}
                    </button>
                  </>
                )}
              </div>

              {/* Draw Rules */}
              <div className="bg-surface rounded-lg p-6">
                <h4 className="font-semibold mb-3">Draw Rules</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• Winner selected using Chainlink VRF</li>
                  <li>• Prize distributed automatically</li>
                  <li>• Insurance covers organizer default</li>
                  <li>• All transactions are on-chain</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}


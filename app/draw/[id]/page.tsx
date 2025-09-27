'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ConnectWalletButton } from '../../components/ConnectWalletButton'
import { ParticipantList } from '../../components/ParticipantList'

export default function DrawDetailPage() {
  const params = useParams()
  const router = useRouter()
  const drawId = params.id as string

  const [drawData, setDrawData] = useState<any>(null)
  const [participants, setParticipants] = useState<any[]>([])
  const [outcome, setOutcome] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // TODO: Fetch draw data from contract
    // Mock data for now
    const mockData = {
      id: drawId,
      title: 'Weekly Prize Draw',
      prize: '1.0 ETH',
      entryFee: '0.05',
      maxParticipants: 50,
      currentParticipants: 23,
      status: 'active', // 'active', 'completed', 'cancelled'
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(Date.now() + 3600000),
      creator: '0x1234567890123456789012345678901234567890',
      description: 'Weekly prize draw with 1 ETH prize pool!',
      randomnessProof: '0xabcdef1234567890...'
    }

    const mockParticipants = Array.from({ length: 23 }, (_, i) => ({
      walletAddress: `0x${Math.random().toString(16).substr(2, 40)}`,
      entryTimestamp: Date.now() - Math.random() * 3600000,
      isInsured: Math.random() > 0.5
    }))

    setDrawData(mockData)
    setParticipants(mockParticipants)

    // Mock outcome if completed
    if (mockData.status === 'completed') {
      setOutcome({
        winnerAddress: mockParticipants[Math.floor(Math.random() * mockParticipants.length)].walletAddress,
        timestamp: Date.now() - 1800000,
        randomnessValue: Math.floor(Math.random() * 1000000)
      })
    }

    setIsLoading(false)
  }, [drawId])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-body">Loading draw details...</p>
        </div>
      </div>
    )
  }

  if (!drawData) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-body text-muted-foreground">Draw not found</p>
          <Link href="/" className="btn-primary mt-4">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const isActive = drawData.status === 'active'
  const isCompleted = drawData.status === 'completed'
  const timeLeft = isActive ? Math.max(0, drawData.endTime.getTime() - Date.now()) : 0
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60))
  const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))

  const statusColors = {
    active: 'bg-accent text-white',
    completed: 'bg-primary text-white',
    cancelled: 'bg-red-500 text-white'
  }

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
          {/* Draw Header */}
          <div className="bg-surface rounded-lg p-6 mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-heading mb-2">{drawData.title}</h1>
                <p className="text-body text-muted-foreground">{drawData.description}</p>
              </div>
              <div className={`px-4 py-2 rounded-full text-sm font-medium ${statusColors[drawData.status]}`}>
                {drawData.status.charAt(0).toUpperCase() + drawData.status.slice(1)}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                <p className="text-sm text-muted-foreground">
                  {isActive ? 'Time Left' : isCompleted ? 'Ended' : 'Status'}
                </p>
                <p className="text-lg font-semibold">
                  {isActive ? `${hoursLeft}h ${minutesLeft}m` : isCompleted ? 'Completed' : 'Cancelled'}
                </p>
              </div>
            </div>

            <div className="mt-4 text-sm text-muted-foreground">
              Created by: <span className="font-mono">{drawData.creator}</span>
            </div>
          </div>

          {/* Outcome Section */}
          {isCompleted && outcome && (
            <div className="bg-accent/10 border border-accent/20 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold mb-4 text-accent">🎉 Draw Completed!</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Winner:</span>
                  <span className="font-mono font-medium">{outcome.winnerAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prize Amount:</span>
                  <span className="font-semibold text-primary">{drawData.prize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Completed:</span>
                  <span>{new Date(outcome.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Randomness Proof:</span>
                  <span className="font-mono text-xs">{drawData.randomnessProof}</span>
                </div>
              </div>
            </div>
          )}

          {/* Progress Bar for Active Draws */}
          {isActive && (
            <div className="bg-surface rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold mb-4">Draw Progress</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Participants</span>
                  <span>{drawData.currentParticipants}/{drawData.maxParticipants}</span>
                </div>
                <div className="w-full bg-bg rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(drawData.currentParticipants / drawData.maxParticipants) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Participants */}
          <ParticipantList participants={participants} variant="expandable" />

          {/* Actions */}
          <div className="mt-8 flex gap-4">
            <Link href="/" className="btn-secondary">
              ← Back to Home
            </Link>
            {isActive && (
              <Link href={`/join-draw?id=${drawId}`} className="btn-primary">
                Join This Draw
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}


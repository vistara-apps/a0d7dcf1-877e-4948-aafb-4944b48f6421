'use client'

import { useState } from 'react'

interface Participant {
  walletAddress: string
  entryTimestamp: number
  isInsured: boolean
  insurancePolicyId?: number
}

interface ParticipantListProps {
  participants: Participant[]
  variant?: 'compact' | 'expandable'
  maxVisible?: number
}

export function ParticipantList({
  participants,
  variant = 'compact',
  maxVisible = 5
}: ParticipantListProps) {
  const [expanded, setExpanded] = useState(false)

  const visibleParticipants = expanded ? participants : participants.slice(0, maxVisible)
  const hasMore = participants.length > maxVisible

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString()
  }

  if (variant === 'compact') {
    return (
      <div className="bg-surface rounded-lg p-4">
        <h4 className="font-semibold mb-3">Participants ({participants.length})</h4>
        <div className="space-y-2">
          {visibleParticipants.map((participant, index) => (
            <div key={index} className="flex items-center justify-between py-2 px-3 bg-bg rounded">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm">{formatAddress(participant.walletAddress)}</span>
                {participant.isInsured && (
                  <span className="text-xs bg-accent text-white px-2 py-1 rounded">Insured</span>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {formatTimestamp(participant.entryTimestamp)}
              </span>
            </div>
          ))}
          {hasMore && !expanded && (
            <button
              onClick={() => setExpanded(true)}
              className="w-full text-center text-sm text-primary hover:text-primary/80 py-2"
            >
              Show all {participants.length} participants
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-surface rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold">Participants ({participants.length})</h4>
        {hasMore && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm text-primary hover:text-primary/80"
          >
            {expanded ? 'Show less' : `Show all ${participants.length}`}
          </button>
        )}
      </div>

      <div className="overflow-hidden">
        <div className="space-y-3">
          {visibleParticipants.map((participant, index) => (
            <div key={index} className="border border-border rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm font-medium">
                  {formatAddress(participant.walletAddress)}
                </span>
                {participant.isInsured && (
                  <div className="flex items-center gap-1">
                    <span className="text-accent">🛡️</span>
                    <span className="text-xs text-accent font-medium">Insured</span>
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                Joined: {formatTimestamp(participant.entryTimestamp)}
                {participant.insurancePolicyId && (
                  <span className="ml-2">
                    Policy ID: {participant.insurancePolicyId}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


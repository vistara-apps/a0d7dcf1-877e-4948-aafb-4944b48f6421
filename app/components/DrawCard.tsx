'use client'

import { formatDistanceToNow } from 'date-fns'

interface DrawCardProps {
  id: string
  title: string
  prize: string
  participants: number
  maxParticipants: number
  endTime: Date
  status: 'active' | 'completed' | 'cancelled'
  hasInsurance: boolean
}

export function DrawCard({
  id,
  title,
  prize,
  participants,
  maxParticipants,
  endTime,
  status,
  hasInsurance
}: DrawCardProps) {
  const isActive = status === 'active'
  const isCompleted = status === 'completed'
  const timeLeft = isActive ? formatDistanceToNow(endTime, { addSuffix: true }) : null

  const statusColors = {
    active: 'bg-accent text-white',
    completed: 'bg-primary text-white',
    cancelled: 'bg-red-500 text-white'
  }

  return (
    <div className="bg-surface rounded-lg p-6 shadow-card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">{title}</h3>
          <p className="text-2xl font-bold text-primary">{prize}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[status]}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Participants</span>
          <span className="font-medium">{participants}/{maxParticipants}</span>
        </div>

        {isActive && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Ends</span>
            <span className="font-medium">{timeLeft}</span>
          </div>
        )}

        {hasInsurance && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Insurance Available</span>
            <span className="text-accent">🛡️</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {isActive && (
          <button className="flex-1 bg-primary text-white py-2 px-4 rounded-md font-medium hover:bg-primary/90 transition-colors">
            Join Draw
          </button>
        )}
        <button className="flex-1 border border-primary text-primary py-2 px-4 rounded-md font-medium hover:bg-primary/10 transition-colors">
          View Details
        </button>
      </div>
    </div>
  )
}


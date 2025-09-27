'use client'

import { useState } from 'react'

interface InsuranceToggleProps {
  onChange?: (enabled: boolean) => void
  defaultEnabled?: boolean
  entryFee?: string
}

export function InsuranceToggle({
  onChange,
  defaultEnabled = false,
  entryFee = "0"
}: InsuranceToggleProps) {
  const [enabled, setEnabled] = useState(defaultEnabled)

  const handleToggle = () => {
    const newState = !enabled
    setEnabled(newState)
    onChange?.(newState)
  }

  const insurancePremium = enabled ? (parseFloat(entryFee) * 0.05).toFixed(4) : "0"

  return (
    <div className="bg-surface rounded-lg p-4 border border-border">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-semibold text-sm">Draw Insurance</h4>
          <p className="text-xs text-muted-foreground">Protect your entry fee against organizer risks</p>
        </div>
        <button
          onClick={handleToggle}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            enabled ? 'bg-accent' : 'bg-gray-200'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {enabled && (
        <div className="text-sm">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Insurance Premium:</span>
            <span className="font-medium text-accent">{insurancePremium} ETH</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Covers full entry fee if you don't win and organizer defaults
          </p>
        </div>
      )}
    </div>
  )
}


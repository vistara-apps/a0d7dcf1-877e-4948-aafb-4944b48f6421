'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ConnectWalletButton } from '../components/ConnectWalletButton'
import { InsuranceToggle } from '../components/InsuranceToggle'

export default function CreateDrawPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    prizeAmount: '',
    entryFee: '',
    maxParticipants: '',
    duration: '3600', // 1 hour default
    description: ''
  })
  const [insuranceEnabled, setInsuranceEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const calculateTotalCost = () => {
    const entryFee = parseFloat(formData.entryFee) || 0
    const insurancePremium = insuranceEnabled ? entryFee * 0.05 : 0
    return (entryFee + insurancePremium).toFixed(4)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // TODO: Integrate with smart contract
      // For now, simulate creation
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Redirect to the created draw
      router.push('/draw/1')
    } catch (error) {
      console.error('Failed to create draw:', error)
    } finally {
      setIsLoading(false)
    }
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
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-heading mb-2">Create a New Draw</h1>
            <p className="text-body text-muted-foreground">
              Set up your trustless draw with verifiable randomness and optional insurance protection.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Prize Amount */}
            <div className="bg-surface rounded-lg p-6">
              <label className="block text-sm font-medium mb-2">
                Prize Amount (ETH)
              </label>
              <input
                type="number"
                step="0.001"
                value={formData.prizeAmount}
                onChange={(e) => handleInputChange('prizeAmount', e.target.value)}
                className="input w-full"
                placeholder="0.1"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                The total prize pool that winners will compete for
              </p>
            </div>

            {/* Entry Fee */}
            <div className="bg-surface rounded-lg p-6">
              <label className="block text-sm font-medium mb-2">
                Entry Fee (ETH)
              </label>
              <input
                type="number"
                step="0.001"
                value={formData.entryFee}
                onChange={(e) => handleInputChange('entryFee', e.target.value)}
                className="input w-full"
                placeholder="0.01"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Cost for participants to enter the draw
              </p>
            </div>

            {/* Max Participants */}
            <div className="bg-surface rounded-lg p-6">
              <label className="block text-sm font-medium mb-2">
                Maximum Participants
              </label>
              <input
                type="number"
                min="2"
                max="1000"
                value={formData.maxParticipants}
                onChange={(e) => handleInputChange('maxParticipants', e.target.value)}
                className="input w-full"
                placeholder="100"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Maximum number of participants allowed (2-1000)
              </p>
            </div>

            {/* Duration */}
            <div className="bg-surface rounded-lg p-6">
              <label className="block text-sm font-medium mb-2">
                Draw Duration
              </label>
              <select
                value={formData.duration}
                onChange={(e) => handleInputChange('duration', e.target.value)}
                className="input w-full"
              >
                <option value="1800">30 minutes</option>
                <option value="3600">1 hour</option>
                <option value="7200">2 hours</option>
                <option value="21600">6 hours</option>
                <option value="86400">24 hours</option>
                <option value="604800">7 days</option>
              </select>
            </div>

            {/* Insurance Toggle */}
            <InsuranceToggle
              entryFee={formData.entryFee}
              onChange={setInsuranceEnabled}
            />

            {/* Description */}
            <div className="bg-surface rounded-lg p-6">
              <label className="block text-sm font-medium mb-2">
                Description (Optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="input w-full h-24 resize-none"
                placeholder="Describe your draw..."
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.description.length}/500 characters
              </p>
            </div>

            {/* Cost Summary */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
              <h3 className="font-semibold mb-3">Cost Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Entry Fee:</span>
                  <span>{formData.entryFee || '0'} ETH</span>
                </div>
                {insuranceEnabled && (
                  <div className="flex justify-between">
                    <span>Insurance Premium:</span>
                    <span>{(parseFloat(formData.entryFee) * 0.05 || 0).toFixed(4)} ETH</span>
                  </div>
                )}
                <hr className="border-border" />
                <div className="flex justify-between font-semibold">
                  <span>Total Cost:</span>
                  <span>{calculateTotalCost()} ETH</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating Draw...' : 'Create Draw'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}


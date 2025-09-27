'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConnectWalletButton } from '../components/ConnectWalletButton';
import { useWallet } from '../hooks/useWallet';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function CreateDrawPage() {
  const { isConnected, isOnBaseNetwork, switchToBase } = useWallet();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    entryFee: '',
    maxParticipants: '',
    duration: '', // in days
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      alert('Please connect your wallet first');
      return;
    }

    if (!isOnBaseNetwork()) {
      await switchToBase();
      return;
    }

    // Validate form
    if (!formData.title.trim()) {
      alert('Please enter a title');
      return;
    }

    if (!formData.entryFee || parseFloat(formData.entryFee) <= 0) {
      alert('Please enter a valid entry fee');
      return;
    }

    if (!formData.maxParticipants || parseInt(formData.maxParticipants) < 2) {
      alert('Maximum participants must be at least 2');
      return;
    }

    if (!formData.duration || parseInt(formData.duration) < 1) {
      alert('Duration must be at least 1 day');
      return;
    }

    setIsLoading(true);

    try {
      // In production, this would interact with the smart contract
      console.log('Creating draw with data:', formData);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Redirect to draws page or show success
      router.push('/');
    } catch (error) {
      console.error('Failed to create draw:', error);
      alert('Failed to create draw. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Create a Draw</h1>
            <p className="text-muted-foreground mb-6">
              Connect your wallet to create a fair draw with insurance protection.
            </p>
            <ConnectWalletButton />
            <div className="mt-6">
              <Link href="/">
                <Button variant="outline" className="flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Create a Draw</h1>
              <p className="text-muted-foreground">Set up your fair draw with insurance protection</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Draw Details</CardTitle>
              <CardDescription>
                Configure your draw parameters. All funds will be held in escrow and prizes distributed automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Draw Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Weekly Mega Draw"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your draw and any special rules..."
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="entryFee">Entry Fee (ETH) *</Label>
                    <Input
                      id="entryFee"
                      type="number"
                      step="0.01"
                      min="0.001"
                      placeholder="0.1"
                      value={formData.entryFee}
                      onChange={(e) => handleInputChange('entryFee', e.target.value)}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Minimum 0.001 ETH
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxParticipants">Max Participants *</Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      min="2"
                      max="1000"
                      placeholder="100"
                      value={formData.maxParticipants}
                      onChange={(e) => handleInputChange('maxParticipants', e.target.value)}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Between 2 and 1000 participants
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (days) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    max="30"
                    placeholder="7"
                    value={formData.duration}
                    onChange={(e) => handleInputChange('duration', e.target.value)}
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Draw will run for this many days (1-30 days)
                  </p>
                </div>

                {!isOnBaseNetwork() && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800">
                      You need to be on the Base network to create draws. Click the button below to switch.
                    </p>
                    <Button
                      type="button"
                      onClick={switchToBase}
                      className="mt-2"
                      variant="outline"
                    >
                      Switch to Base Network
                    </Button>
                  </div>
                )}

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    disabled={isLoading || !isOnBaseNetwork()}
                    className="flex-1"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Creating Draw...
                      </>
                    ) : (
                      'Create Draw'
                    )}
                  </Button>
                  <Link href="/">
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


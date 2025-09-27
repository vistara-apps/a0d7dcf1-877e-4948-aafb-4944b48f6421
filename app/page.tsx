'use client';

import { useState, useEffect } from 'react';
import { ConnectWalletButton } from './components/ConnectWalletButton';
import { DrawCard } from './components/DrawCard';
import { useWallet } from './hooks/useWallet';
import { Draw } from './types';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Plus, Trophy, Users, DollarSign } from 'lucide-react';
import Link from 'next/link';

// Mock data for demonstration - in production this would come from the blockchain
const mockDraws: Draw[] = [
  {
    drawId: '1',
    creatorAddress: '0x123...',
    startTime: new Date(Date.now() - 86400000), // 1 day ago
    endTime: new Date(Date.now() + 86400000), // 1 day from now
    entryFee: '1000000000000000000', // 1 ETH
    maxParticipants: 10,
    prizePool: '5000000000000000000', // 5 ETH
    status: 'ACTIVE',
    currentParticipants: 5,
    title: 'Weekly Mega Draw',
    description: 'Win up to 10 ETH in our weekly lottery draw!'
  },
  {
    drawId: '2',
    creatorAddress: '0x456...',
    startTime: new Date(Date.now() - 172800000), // 2 days ago
    endTime: new Date(Date.now() - 3600000), // 1 hour ago
    entryFee: '500000000000000000', // 0.5 ETH
    maxParticipants: 20,
    prizePool: '8000000000000000000', // 8 ETH
    status: 'COMPLETED',
    currentParticipants: 16,
    title: 'Community Giveaway',
    description: 'Special community draw with insurance protection'
  }
];

export default function HomePage() {
  const { isConnected, address } = useWallet();
  const [draws, setDraws] = useState<Draw[]>(mockDraws);
  const [stats, setStats] = useState({
    totalDraws: 0,
    activeDraws: 0,
    totalPrizePool: '0',
    totalParticipants: 0
  });

  useEffect(() => {
    // Calculate stats from draws
    const activeDraws = draws.filter(d => d.status === 'ACTIVE').length;
    const totalPrizePool = draws.reduce((sum, draw) => sum + BigInt(draw.prizePool), BigInt(0));
    const totalParticipants = draws.reduce((sum, draw) => sum + draw.currentParticipants, 0);

    setStats({
      totalDraws: draws.length,
      activeDraws,
      totalPrizePool: totalPrizePool.toString(),
      totalParticipants
    });
  }, [draws]);

  const handleJoinDraw = (drawId: string) => {
    // In production, this would trigger the join draw flow
    console.log('Joining draw:', drawId);
  };

  const handleViewDraw = (drawId: string) => {
    // Navigate to draw details
    console.log('Viewing draw:', drawId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-foreground">FairDraw Protocol</h1>
              <p className="text-muted-foreground">Trustless draws with on-chain insurance</p>
            </div>
            <div className="flex items-center gap-4">
              <ConnectWalletButton />
              {isConnected && (
                <Link href="/create-draw">
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Create Draw
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <section className="py-8 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Draws</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalDraws}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Draws</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeDraws}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Prize Pool</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Number(stats.totalPrizePool) / 1e18} ETH
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalParticipants}</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!isConnected ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-4">Connect Your Wallet</h2>
            <p className="text-muted-foreground mb-6">
              Connect your Base wallet to participate in draws and create your own fair draws with insurance protection.
            </p>
            <ConnectWalletButton />
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-semibold">Available Draws</h2>
              <Link href="/create-draw">
                <Button variant="outline" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create New Draw
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {draws.map((draw) => (
                <DrawCard
                  key={draw.drawId}
                  draw={draw}
                  variant={draw.status === 'ACTIVE' ? 'active' : 'completed'}
                  onJoin={handleJoinDraw}
                  onView={handleViewDraw}
                />
              ))}
            </div>

            {draws.length === 0 && (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No draws available</h3>
                <p className="text-muted-foreground mb-6">
                  Be the first to create a fair draw with insurance protection!
                </p>
                <Link href="/create-draw">
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Create Your First Draw
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}


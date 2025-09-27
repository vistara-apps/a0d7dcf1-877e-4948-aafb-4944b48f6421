'use client';

import { DrawCardProps, DrawStatus } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Clock, Users, DollarSign, Shield, Trophy } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { formatEther } from 'viem';

export function DrawCard({ draw, variant = 'active', onJoin, onView }: DrawCardProps) {
  const getStatusColor = (status: DrawStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-500';
      case 'COMPLETED':
        return 'bg-blue-500';
      case 'DRAWING':
        return 'bg-yellow-500';
      case 'CANCELLED':
      case 'FAILED':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: DrawStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'Active';
      case 'COMPLETED':
        return 'Completed';
      case 'DRAWING':
        return 'Drawing Winner';
      case 'CANCELLED':
        return 'Cancelled';
      case 'FAILED':
        return 'Failed';
      default:
        return 'Unknown';
    }
  };

  const formatEntryFee = (fee: string) => {
    return `${formatEther(BigInt(fee))} ETH`;
  };

  const formatPrizePool = (pool: string) => {
    return `${formatEther(BigInt(pool))} ETH`;
  };

  const isJoinable = draw.status === 'ACTIVE' && draw.currentParticipants < draw.maxParticipants;
  const isCompleted = draw.status === 'COMPLETED';
  const hasInsurance = variant === 'insurable';

  return (
    <Card className="card p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-2">{draw.title}</h3>
          {draw.description && (
            <p className="text-muted-foreground text-sm mb-3">{draw.description}</p>
          )}
        </div>
        <Badge className={`${getStatusColor(draw.status)} text-white`}>
          {getStatusText(draw.status)}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Entry Fee</p>
            <p className="font-medium">{formatEntryFee(draw.entryFee)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Participants</p>
            <p className="font-medium">{draw.currentParticipants}/{draw.maxParticipants}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Prize Pool</p>
            <p className="font-medium">{formatPrizePool(draw.prizePool)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">
              {draw.status === 'ACTIVE' ? 'Ends' : 'Ended'}
            </p>
            <p className="font-medium text-sm">
              {formatDistanceToNow(new Date(Number(draw.endTime) * 1000), { addSuffix: true })}
            </p>
          </div>
        </div>
      </div>

      {hasInsurance && (
        <div className="flex items-center gap-2 mb-4 p-3 bg-accent/50 rounded-md">
          <Shield className="w-4 h-4 text-accent-foreground" />
          <span className="text-sm text-accent-foreground">Insurance Available</span>
        </div>
      )}

      <div className="flex gap-2">
        {isJoinable && onJoin && (
          <Button
            onClick={() => onJoin(draw.drawId)}
            className="flex-1"
            disabled={draw.currentParticipants >= draw.maxParticipants}
          >
            Join Draw
          </Button>
        )}

        {onView && (
          <Button
            onClick={() => onView(draw.drawId)}
            variant="outline"
            className="flex-1"
          >
            View Details
          </Button>
        )}

        {isCompleted && (
          <Button
            onClick={() => onView(draw.drawId)}
            variant="outline"
            className="flex-1"
          >
            View Results
          </Button>
        )}
      </div>
    </Card>
  );
}

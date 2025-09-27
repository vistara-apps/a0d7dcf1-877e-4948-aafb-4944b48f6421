// Data Model Types for FairDraw Protocol

export interface Draw {
  drawId: string;
  creatorAddress: string;
  startTime: Date;
  endTime: Date;
  entryFee: string; // in wei
  maxParticipants: number;
  prizePool: string; // in wei
  status: DrawStatus;
  randomnessProof?: string;
  currentParticipants: number;
  description?: string;
  title?: string;
}

export interface Participant {
  participantId: string;
  drawId: string;
  walletAddress: string;
  entryTimestamp: Date;
  isInsured: boolean;
  insurancePolicyId?: string;
  entryTxHash?: string;
}

export interface Outcome {
  outcomeId: string;
  drawId: string;
  winnerAddress: string;
  timestamp: Date;
  randomnessValue: string;
  prizeAmount: string;
  payoutTxHash?: string;
}

export interface InsurancePolicy {
  policyId: string;
  participantId: string;
  drawId: string;
  coverageDetails: CoverageDetails;
  premiumAmount: string; // in wei
  coverageStatus: InsuranceStatus;
  payoutAmount?: string;
  claimTxHash?: string;
}

export interface CoverageDetails {
  coverageType: CoverageType;
  coverageAmount: string; // in wei
  riskFactors: string[];
  expiryDate: Date;
}

export type DrawStatus =
  | 'CREATED'
  | 'ACTIVE'
  | 'DRAWING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'FAILED';

export type InsuranceStatus =
  | 'ACTIVE'
  | 'CLAIMED'
  | 'EXPIRED'
  | 'CANCELLED';

export type CoverageType =
  | 'ORGANIZER_DEFAULT'
  | 'SMART_CONTRACT_EXPLOIT'
  | 'NETWORK_FAILURE'
  | 'COMPREHENSIVE';

export interface TransactionState {
  hash?: string;
  status: 'idle' | 'pending' | 'success' | 'error';
  error?: string;
}

export interface WalletState {
  address?: string;
  isConnected: boolean;
  chainId?: number;
  balance?: string;
}

// UI Component Props
export interface DrawCardProps {
  draw: Draw;
  variant?: 'active' | 'completed' | 'insurable';
  onJoin?: (drawId: string) => void;
  onView?: (drawId: string) => void;
}

export interface ParticipantListProps {
  participants: Participant[];
  variant?: 'compact' | 'expandable';
  maxVisible?: number;
}

export interface InsuranceToggleProps {
  isInsured: boolean;
  onToggle: (insured: boolean) => void;
  premium?: string;
  disabled?: boolean;
}

export interface ConnectWalletButtonProps {
  variant?: 'default' | 'loading' | 'connected';
  onConnect?: () => void;
  onDisconnect?: () => void;
}

// Farcaster Frame Types
export interface FrameAction {
  type: 'create_draw' | 'join_draw' | 'view_draw';
  drawId?: string;
  amount?: string;
  insured?: boolean;
}

export interface FrameState {
  draw?: Draw;
  participants?: Participant[];
  userAddress?: string;
  isInsured?: boolean;
}


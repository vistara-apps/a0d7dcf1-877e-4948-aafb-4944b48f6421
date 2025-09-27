// Constants for FairDraw Protocol

// Design System Constants (matching the specified design system)
export const DESIGN_SYSTEM = {
  colors: {
    primary: 'hsl(220, 100%, 50%)',
    accent: 'hsl(160, 70%, 45%)',
    bg: 'hsl(220, 10%, 98%)',
    surface: 'hsl(0, 0%, 100%)',
  },
  typography: {
    display: 'text-5xl font-bold',
    heading: 'text-2xl font-semibold',
    body: 'text-base leading-7 font-normal',
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
  },
  spacing: {
    sm: 12,
    md: 16,
    lg: 24,
  },
  shadows: {
    card: '0 4px 16px hsla(0, 0%, 0%, 0.08)',
  },
  layout: {
    grid: '12-col fluid',
    gutter: '16px',
    container: 'max-w-screen-lg px-4',
  },
  motion: {
    duration: {
      fast: 100,
      base: 200,
    },
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

// Base Network Configuration
export const BASE_NETWORK = {
  chainId: 8453, // Base mainnet
  chainName: 'Base',
  rpcUrls: ['https://mainnet.base.org'],
  blockExplorerUrls: ['https://basescan.org'],
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
};

export const BASE_SEPOLIA = {
  chainId: 84532, // Base Sepolia testnet
  chainName: 'Base Sepolia',
  rpcUrls: ['https://sepolia.base.org'],
  blockExplorerUrls: ['https://sepolia.basescan.org'],
  nativeCurrency: {
    name: 'Sepolia Ether',
    symbol: 'ETH',
    decimals: 18,
  },
};

// Chainlink VRF Configuration
export const CHAINLINK_VRF = {
  vrfCoordinator: '0x271682DEB8C4E0901D1a1550aD2e64D568E69909', // Base mainnet
  keyHash: '0x8af398995b04c28e9951adb9721ef74c74f93e6a478f39e7e0777be13527e7ef', // 500 gwei
  subscriptionId: process.env.NEXT_PUBLIC_VRF_SUBSCRIPTION_ID,
  requestConfirmations: 3,
  callbackGasLimit: 100000,
};

// Contract Addresses (to be updated after deployment)
export const CONTRACT_ADDRESSES = {
  FAIR_DRAW: process.env.NEXT_PUBLIC_FAIR_DRAW_CONTRACT || '',
  INSURANCE_POOL: process.env.NEXT_PUBLIC_INSURANCE_POOL_CONTRACT || '',
  VRF_CONSUMER: process.env.NEXT_PUBLIC_VRF_CONSUMER_CONTRACT || '',
};

// Insurance Coverage Types
export const INSURANCE_TYPES = {
  ORGANIZER_DEFAULT: {
    name: 'Organizer Default Protection',
    description: 'Protection against organizer failing to pay out prizes',
    coverage: 100, // 100% coverage
    premiumMultiplier: 0.05, // 5% of entry fee
  },
  SMART_CONTRACT_EXPLOIT: {
    name: 'Smart Contract Exploit Protection',
    description: 'Protection against smart contract vulnerabilities',
    coverage: 100,
    premiumMultiplier: 0.03, // 3% of entry fee
  },
  NETWORK_FAILURE: {
    name: 'Network Failure Protection',
    description: 'Protection against blockchain network issues',
    coverage: 80, // 80% coverage
    premiumMultiplier: 0.02, // 2% of entry fee
  },
  COMPREHENSIVE: {
    name: 'Comprehensive Coverage',
    description: 'Full protection against all major risks',
    coverage: 100,
    premiumMultiplier: 0.08, // 8% of entry fee
  },
};

// Draw Status Constants
export const DRAW_STATUSES = {
  CREATED: 'CREATED',
  ACTIVE: 'ACTIVE',
  DRAWING: 'DRAWING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  FAILED: 'FAILED',
} as const;

// Transaction Gas Limits
export const GAS_LIMITS = {
  CREATE_DRAW: 300000,
  JOIN_DRAW: 200000,
  CLAIM_INSURANCE: 150000,
  WITHDRAW_PRIZE: 100000,
};

// Time Constants
export const TIME_CONSTANTS = {
  DRAW_MIN_DURATION: 60 * 60 * 24, // 24 hours in seconds
  DRAW_MAX_DURATION: 60 * 60 * 24 * 30, // 30 days in seconds
  INSURANCE_CLAIM_PERIOD: 60 * 60 * 24 * 7, // 7 days in seconds
};

// API Endpoints
export const API_ENDPOINTS = {
  FRAMES: {
    CREATE_DRAW: '/api/frames/create-draw',
    JOIN_DRAW: '/api/frames/join-draw',
    VIEW_DRAW: '/api/frames/view-draw',
  },
  DRAWS: '/api/draws',
  PARTICIPANTS: '/api/participants',
  INSURANCE: '/api/insurance',
};

// Farcaster Frame Configuration
export const FARCASTER_CONFIG = {
  APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'https://fairdraw.vercel.app',
  FRAME_TITLE: 'FairDraw Protocol',
  FRAME_DESCRIPTION: 'Trustless draws with on-chain insurance',
  FRAME_IMAGE: '/api/frames/image',
};

// Error Messages
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet to continue',
  INSUFFICIENT_BALANCE: 'Insufficient balance for this transaction',
  NETWORK_ERROR: 'Network error. Please try again',
  TRANSACTION_FAILED: 'Transaction failed. Please try again',
  INVALID_DRAW: 'Invalid draw parameters',
  DRAW_FULL: 'This draw is already full',
  DRAW_EXPIRED: 'This draw has expired',
  INSURANCE_UNAVAILABLE: 'Insurance is not available for this draw',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  DRAW_CREATED: 'Draw created successfully!',
  DRAW_JOINED: 'Successfully joined the draw!',
  INSURANCE_PURCHASED: 'Insurance purchased successfully!',
  PRIZE_CLAIMED: 'Prize claimed successfully!',
  WALLET_CONNECTED: 'Wallet connected successfully!',
};


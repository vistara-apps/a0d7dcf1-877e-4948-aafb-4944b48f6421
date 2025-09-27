# FairDraw Protocol

Trustless draws with on-chain insurance for complete peace of mind.

## Overview

FairDraw Protocol is a decentralized platform that enables fair, transparent draws secured by smart contracts and optional insurance coverage. Built on the Base network, it uses Chainlink VRF for cryptographically secure randomness and provides participants with insurance protection against various risks.

## Features

- **Verifiable Draw Creation**: Create draws with configurable parameters secured by Chainlink VRF
- **Smart Contract Escrow**: All funds held in trustless escrow with automatic payout
- **Participant Verification**: Decentralized identity integration for draw integrity
- **Insurance Protection**: Optional coverage against organizer default, smart contract exploits, and network failures
- **Audit Trail**: Complete blockchain transparency and verifiability
- **Farcaster Integration**: Social features for draw sharing and participation

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript, Tailwind CSS
- **Blockchain**: Base Network, Solidity 0.8.19
- **Smart Contracts**: OpenZeppelin, Chainlink VRF v2.5
- **Wallet Integration**: Wagmi, Coinbase Wallet SDK
- **Social**: Farcaster Frames
- **Development**: Hardhat, Ethers.js

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A Base network wallet (Coinbase Wallet recommended)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/vistara-apps/a0d7dcf1-877e-4948-aafb-4944b48f6421.git
cd fairdraw-protocol
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env.local
```

4. Configure your environment variables in `.env.local`

### Smart Contract Development

1. Install Hardhat dependencies:
```bash
npm install
```

2. Compile contracts:
```bash
npm run compile
```

3. Deploy to Base Sepolia testnet:
```bash
npm run deploy:testnet
```

### Running the Application

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── components/         # React components
│   │   ├── ui/            # Reusable UI components
│   │   └── ...
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utilities and configurations
│   ├── types/             # TypeScript type definitions
│   └── ...
├── contracts/             # Solidity smart contracts
├── scripts/               # Deployment and utility scripts
├── hardhat.config.ts      # Hardhat configuration
└── ...
```

## Smart Contracts

### FairDraw.sol
Main contract handling draw creation, participation, and payouts.

### VRFConsumer.sol
Handles Chainlink VRF integration for random number generation.

## API Routes

- `/api/frames/create-draw` - Farcaster frame for draw creation
- `/api/frames/join-draw` - Farcaster frame for draw participation

## Environment Variables

See `.env.example` for required environment variables including:
- Contract addresses
- Chainlink VRF configuration
- WalletConnect project ID
- API keys

## Deployment

### Smart Contracts
```bash
# Deploy to Base mainnet
npm run deploy

# Verify contracts on BaseScan
npm run verify
```

### Frontend
```bash
# Build for production
npm run build

# Start production server
npm start
```

## Testing

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## Security

This project implements several security measures:
- Smart contract audits recommended before mainnet deployment
- Reentrancy protection using OpenZeppelin's ReentrancyGuard
- Access control with Ownable pattern
- Input validation and bounds checking

## License

MIT License - see LICENSE file for details.

## Disclaimer

This is experimental software. Use at your own risk. Always test thoroughly on testnets before mainnet deployment.


# SoccerLeagueX Client

A decentralized fantasy football platform frontend built on **OneChain Testnet** with **OneChain Wallet** integration.

## Project Overview

SoccerLeagueX is a Web3 fantasy football platform where users can compete head-to-head in fantasy football matches, stake tokens, predict outcomes, and win rewards on the OneChain blockchain.

## Technologies Used

This project is built with:

- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **React 18** - UI framework
- **shadcn/ui** - UI component library
- **Tailwind CSS** - Styling
- **OneChain Wallet** - Wallet integration via `@onelabs/sui` SDK
- **React Query** - Data fetching and caching
- **Sonner** - Toast notifications

## Getting Started

### Prerequisites

- Node.js 18+ & npm
- OneChain Wallet Chrome extension installed
- Testnet tokens on OneChain Testnet

### Installation

```sh
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the client directory
cd soccerleaguex/client

# Step 3: Install dependencies
npm install

# Step 4: Set up environment variables
cp .env.example .env
```

### Environment Variables

Edit `.env`:

```env
VITE_ONECHAIN_RPC_URL=https://rpc-testnet.onelabs.cc:443
VITE_ONECHAIN_CHAIN_ID=0x1
VITE_ONECHAIN_EXPLORER_URL=https://explorer-testnet.onelabs.cc
VITE_RESULTS_CONSUMER_ADDRESS=0x...
VITE_PREDICTION_CONTRACT_ADDRESS=0x...
VITE_GAME_TOKEN_ADDRESS=0x...
VITE_PLAYER_NFT_ADDRESS=0x...
VITE_GAME_CONTRACT_ADDRESS=0x...
```

### Development

```sh
# Start development server
npm run dev
```

Visit `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Features

- **Wallet Connection** - Connect with OneChain Wallet
- **Match Creation** - Create fantasy football matches
- **Match Joining** - Join existing matches
- **Match History** - View your match history
- **Leaderboard** - See top performers
- **GameFi Dashboard** - Mint player NFTs, join matches, claim rewards
- **Real-time Updates** - Live match status updates
- **Transaction Tracking** - View transactions on OneChain Explorer

## Project Structure

```
client/
├── src/
│   ├── components/     # React components
│   │   ├── ui/         # shadcn/ui components
│   │   └── ...         # Feature components
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Page components
│   ├── lib/            # Configuration & utilities
│   ├── types/          # TypeScript types
│   └── utils/          # Helper functions
├── public/             # Static assets
└── package.json
```

## Wallet Integration

This app uses **OneChain Wallet** for blockchain interactions:

1. Install the OneChain Wallet Chrome extension
2. Create or import a wallet
3. Switch to OneChain Testnet
4. Connect your wallet in the app

The app uses `@onelabs/sui` SDK for wallet and transaction interactions.

## Routes

- `/` - Landing page
- `/app` - Main dashboard
- `/gamefi` - GameFi MVP dashboard
- `/create` - Create a match
- `/my-matches` - Your matches
- `/leaderboard` - Leaderboard

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

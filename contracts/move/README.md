# Move Contracts for OneChain GameFi MVP

## Quick Start

### 1. Install Sui CLI

```bash
# Install Rust if you don't have it
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Sui CLI
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui
```

### 2. Build Contracts

```bash
cd contracts/move
sui move build
```

### 3. Get Your Keypair

You need to get your Ed25519 keypair from your seed phrase. You can use this script:

```typescript
import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { fromHEX } from '@onelabs/sui/utils'

// Option 1: From seed phrase (mnemonic)
const keypair = Ed25519Keypair.deriveKeypairFromSeed(seed)

// Option 2: From private key (if you have it in hex)
const privateKeyBytes = fromHEX('your_private_key_hex')
const keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes)

console.log('Address:', keypair.toSuiAddress())
console.log('Private Key (base64):', keypair.getSecretKey())
```

### 4. Deploy

```bash
# Set your address (the one with tokens)
export SUI_ADDRESS=0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2

# Publish contracts
sui client publish --gas-budget 100000000

# Or use the TypeScript script
npx ts-node scripts/deploy-move.ts
```

## Contract Structure

- **game_token.move**: Game token (Coin) with minting
- **player_nft.move**: Player NFT (Object)
- **game.move**: Game logic (join match, claim reward)

## Frontend Integration

After deployment, update the frontend to use Move contracts via `@onelabs/sui` SDK instead of ethers.js.


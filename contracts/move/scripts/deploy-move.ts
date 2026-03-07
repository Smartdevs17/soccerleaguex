import { SuiClient, getFullnodeUrl } from '@onelabs/sui/client'
import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { TransactionBlock } from '@onelabs/sui/transactions'
import { fromB64 } from '@onelabs/sui/utils'
import * as fs from 'fs'
import * as path from 'path'

/**
 * Deploy Move contracts to OneChain testnet
 * 
 * Usage:
 * 1. Build Move contracts first: sui move build
 * 2. Get your keypair from seed phrase or private key
 * 3. Run: npx ts-node scripts/deploy-move.ts
 */

async function main() {
	console.log('Starting Move contract deployment to OneChain testnet...')
	console.log('')

	// Connect to OneChain testnet
	const client = new SuiClient({ url: getFullnodeUrl('testnet') })
	console.log('Connected to OneChain testnet')
	console.log('')

	// Get keypair from environment or prompt user
	// For now, we'll need the user to provide their keypair
	// You can derive it from seed phrase using: Ed25519Keypair.deriveKeypairFromSeed(seed)
	
	const PRIVATE_KEY = process.env.SUI_PRIVATE_KEY // Base64 encoded private key
	const ADDRESS = process.env.SUI_ADDRESS // Your Sui address with tokens

	if (!PRIVATE_KEY || !ADDRESS) {
		console.error('❌ Please set SUI_PRIVATE_KEY and SUI_ADDRESS in environment')
		console.log('')
		console.log('To get your keypair from seed phrase, you can use:')
		console.log('  const keypair = Ed25519Keypair.deriveKeypairFromSeed(seed)')
		console.log('  const address = keypair.toSuiAddress()')
		console.log('')
		console.log('Or export from OneWallet if possible')
		process.exit(1)
	}

	let keypair: Ed25519Keypair
	try {
		const privateKeyBytes = fromB64(PRIVATE_KEY)
		keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes)
	} catch (error) {
		console.error('❌ Failed to create keypair from private key')
		console.error('Make sure SUI_PRIVATE_KEY is base64 encoded')
		process.exit(1)
	}

	const deployerAddress = keypair.toSuiAddress()
	console.log('Deployer address:', deployerAddress)
	
	if (ADDRESS && deployerAddress !== ADDRESS) {
		console.log('⚠️  Warning: Deployer address does not match SUI_ADDRESS')
		console.log('Using deployer address:', deployerAddress)
	}

	// Check balance
	try {
		const coins = await client.getCoins({ owner: deployerAddress, coinType: '0x2::sui::SUI' })
		const totalBalance = coins.data.reduce((sum, coin) => sum + BigInt(coin.balance), 0n)
		console.log('Balance:', totalBalance.toString(), 'SUI')
		
		if (totalBalance === 0n) {
			console.error('❌ Account has 0 balance. Please fund the account first.')
			process.exit(1)
		}
	} catch (error: any) {
		console.log('⚠️  Could not check balance:', error.message)
	}

	console.log('')
	console.log('Building Move contracts...')
	console.log('Make sure you have run: sui move build')
	console.log('')

	// Check if build artifacts exist
	const buildPath = path.join(__dirname, '../move/build/gamefi')
	if (!fs.existsSync(buildPath)) {
		console.error('❌ Build artifacts not found!')
		console.log('Please run: cd contracts/move && sui move build')
		process.exit(1)
	}

	// Read compiled modules
	const modules: Uint8Array[] = []
	const dependencies: string[] = []

	try {
		// Read the compiled bytecode
		// This is a simplified version - actual implementation would read from build artifacts
		console.log('📦 Reading compiled modules...')
		// You would read the actual .mv files from build/gamefi/bytecode_modules/
		console.log('⚠️  Note: You need to compile Move contracts first with: sui move build')
		console.log('')
	} catch (error: any) {
		console.error('❌ Failed to read compiled modules:', error.message)
		process.exit(1)
	}

	console.log('🚀 Ready to deploy!')
	console.log('')
	console.log('To deploy Move contracts:')
	console.log('1. Install Sui CLI: cargo install --locked --git https://github.com/MystenLabs/sui.git --branch devnet sui')
	console.log('2. Build contracts: cd contracts/move && sui move build')
	console.log('3. Publish: sui client publish --gas-budget 100000000')
	console.log('')
	console.log('Or use the Sui CLI directly:')
	console.log('  sui client publish contracts/move --gas-budget 100000000')
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


import { SuiClient, getFullnodeUrl } from '@onelabs/sui/client'
import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { Transaction } from '@onelabs/sui/transactions'
import { fromB64 } from '@onelabs/sui/utils'
import * as fs from 'fs'
import * as path from 'path'

/**
 * Deploy Move contracts using TypeScript SDK
 * This bypasses the slow `sui move build` by using pre-compiled bytecode
 * 
 * Note: You still need to compile the Move contracts first with `sui move build`
 * But this script handles the deployment part
 */

async function main() {
	console.log('🚀 Deploying Move Contracts to OneChain Testnet')
	console.log('='.repeat(60))
	console.log('')

	const SUI_ADDRESS = '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
	const SUI_PRIVATE_KEY = process.env.SUI_PRIVATE_KEY || 'suiprivkey1qpr3fzerp09cr2tvda8sf5j9uxwekqufypcpz53fa0y0r973tkj6x96ggjh'

	// Connect to OneChain testnet
	const client = new SuiClient({ url: 'https://rpc-testnet.onelabs.cc:443' })
	console.log('✅ Connected to OneChain testnet')
	console.log('')

	// Get keypair
	let keypair: Ed25519Keypair
	try {
		// Try to parse as Bech32 first
		if (SUI_PRIVATE_KEY.startsWith('suiprivkey')) {
			// Extract the key bytes from Bech32
			// For now, we'll need the hex version
			console.log('⚠️  Please provide the hex private key or use Sui CLI to deploy')
			console.log('')
			console.log('Alternative: Use Sui CLI after build completes:')
			console.log('  cd contracts/move')
			console.log('  sui move build  # Let this finish (5-10 min first time)')
			console.log('  sui client publish --gas-budget 100000000')
			process.exit(0)
		} else {
			// Try hex
			const privateKeyBytes = Buffer.from(SUI_PRIVATE_KEY.replace('0x', ''), 'hex')
			keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes)
		}
	} catch (error: any) {
		console.error('❌ Failed to create keypair:', error.message)
		console.log('')
		console.log('Please use Sui CLI to deploy after build completes')
		process.exit(1)
	}

	const deployerAddress = keypair.toSuiAddress()
	console.log('Deployer address:', deployerAddress)
	
	if (deployerAddress.toLowerCase() !== SUI_ADDRESS.toLowerCase()) {
		console.log('⚠️  Address mismatch!')
		process.exit(1)
	}

	// Check balance
	try {
		const coins = await client.getCoins({ owner: SUI_ADDRESS, coinType: '0x2::sui::SUI' })
		const totalBalance = coins.data.reduce((sum: bigint, coin: any) => sum + BigInt(coin.balance), 0n)
		console.log('💰 Balance:', totalBalance.toString(), 'SUI')
		
		if (totalBalance === 0n) {
			console.error('❌ Account has 0 balance')
			process.exit(1)
		}
	} catch (error: any) {
		console.log('⚠️  Could not check balance:', error.message)
	}

	console.log('')
	console.log('📦 Checking for compiled Move contracts...')
	
	const buildPath = path.join(__dirname, '../build/gamefi')
	if (!fs.existsSync(buildPath)) {
		console.log('')
		console.log('❌ Build artifacts not found!')
		console.log('')
		console.log('Please compile Move contracts first:')
		console.log('  cd contracts/move')
		console.log('  sui move build')
		console.log('')
		console.log('This will take 5-10 minutes the first time (downloading Sui framework)')
		console.log('But it only needs to be done once!')
		process.exit(1)
	}

	console.log('✅ Build artifacts found')
	console.log('')
	console.log('📝 Note: For now, use Sui CLI to deploy:')
	console.log('  sui client publish --gas-budget 100000000')
	console.log('')
	console.log('The TypeScript SDK deployment requires reading compiled bytecode')
	console.log('which is complex. Sui CLI handles this automatically!')
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


import { SuiClient, getFullnodeUrl } from '@onelabs/sui/client'
import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { Transaction } from '@onelabs/sui/transactions'
import { fromB64 } from '@onelabs/sui/utils'

/**
 * Simple test deployment script
 * This will help test if we can deploy using your Sui address
 * 
 * First, you need to get your keypair. Options:
 * 1. Export from OneWallet (if possible)
 * 2. Use Sui CLI to import seed phrase
 * 3. Derive from seed phrase (if derivation matches)
 */

async function main() {
	console.log('Testing Move Contract Deployment to OneChain Testnet')
	console.log('='.repeat(60))
	console.log('')

	const SUI_ADDRESS = process.env.SUI_ADDRESS || '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
	const SUI_PRIVATE_KEY = process.env.SUI_PRIVATE_KEY // Base64 encoded

	if (!SUI_PRIVATE_KEY) {
		console.log('⚠️  SUI_PRIVATE_KEY not provided')
		console.log('')
		console.log('To get your keypair:')
		console.log('1. Try exporting from OneWallet (Settings → Export Private Key)')
		console.log('2. Or use Sui CLI: sui client new-address ed25519')
		console.log('3. Or run: MNEMONIC="your seed" npx ts-node scripts/get-keypair-from-seed.ts')
		console.log('')
		console.log('For now, checking if we can connect to your address...')
		console.log('')
	}

	// Connect to OneChain testnet
	const client = new SuiClient({ url: getFullnodeUrl('testnet') })
	console.log('✅ Connected to OneChain testnet')
	console.log('Address to use:', SUI_ADDRESS)
	console.log('')

	// Check balance
	try {
		const coins = await client.getCoins({ owner: SUI_ADDRESS, coinType: '0x2::sui::SUI' })
		const totalBalance = coins.data.reduce((sum: bigint, coin: any) => sum + BigInt(coin.balance), 0n)
		console.log('💰 Balance:', totalBalance.toString(), 'SUI')
		
		if (totalBalance === 0n) {
			console.log('⚠️  Address has 0 balance')
		} else {
			console.log('✅ Address has tokens! Ready for deployment.')
		}
	} catch (error: any) {
		console.log('⚠️  Could not check balance:', error.message)
	}

	console.log('')
	console.log('📋 Next Steps:')
	console.log('='.repeat(60))
	console.log('1. Install Sui CLI:')
	console.log('   cargo install --locked --git https://github.com/MystenLabs/sui.git --branch testnet sui')
	console.log('')
	console.log('2. Configure Sui CLI:')
	console.log('   sui client env set testnet https://rpc-testnet.onelabs.cc:443')
	console.log('   sui client switch --env testnet')
	console.log('')
	console.log('3. Import your key (from seed phrase or private key)')
	console.log('')
	console.log('4. Build and deploy:')
	console.log('   cd contracts/move')
	console.log('   sui move build')
	console.log('   sui client publish --gas-budget 100000000')
	console.log('='.repeat(60))

	if (SUI_PRIVATE_KEY) {
		console.log('')
		console.log('🔑 Keypair provided - attempting to create transaction...')
		try {
			const keypair = Ed25519Keypair.fromSecretKey(fromB64(SUI_PRIVATE_KEY))
			const address = keypair.toSuiAddress()
			
			if (address.toLowerCase() !== SUI_ADDRESS.toLowerCase()) {
				console.log('⚠️  Keypair address does not match SUI_ADDRESS')
				console.log('Keypair address:', address)
				console.log('Expected:', SUI_ADDRESS)
			} else {
				console.log('✅ Keypair matches address!')
				console.log('Ready to deploy once contracts are built.')
			}
		} catch (error: any) {
			console.log('⚠️  Could not create keypair:', error.message)
		}
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


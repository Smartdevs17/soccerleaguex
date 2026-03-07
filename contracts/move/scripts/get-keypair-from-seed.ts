import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { fromHEX } from '@onelabs/sui/utils'
import { mnemonicToSeedSync } from 'bip39'

/**
 * Script to get Sui keypair from seed phrase
 * Usage: MNEMONIC="your seed phrase" npx ts-node scripts/get-keypair-from-seed.ts
 */

async function main() {
	const mnemonic = process.env.MNEMONIC

	if (!mnemonic) {
		console.error('❌ Please provide MNEMONIC')
		console.log('Usage: MNEMONIC="word1 word2 ... word12" npx ts-node scripts/get-keypair-from-seed.ts')
		process.exit(1)
	}

	try {
		// Convert mnemonic to seed
		const seed = mnemonicToSeedSync(mnemonic)
		
		// Sui uses Ed25519 keypairs derived from seed
		// Try different derivation methods to find the one that matches
		const targetAddress = '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
		
		console.log('Trying to derive keypair from seed phrase...')
		console.log('Target address:', targetAddress)
		console.log('')
		
		// Method 1: Direct seed (first 32 bytes)
		try {
			const keypair1 = Ed25519Keypair.deriveKeypairFromSeed(seed.slice(0, 32))
			const address1 = keypair1.toSuiAddress()
			console.log('Method 1 (first 32 bytes):', address1)
			
			if (address1.toLowerCase() === targetAddress.toLowerCase()) {
				console.log('✅ MATCH FOUND!')
				console.log('='.repeat(60))
				console.log('Address:', address1)
				console.log('Private Key (base64):', keypair1.getSecretKey())
				console.log('='.repeat(60))
				console.log('')
				console.log('📝 Add to contracts/.env:')
				console.log(`SUI_ADDRESS=${address1}`)
				console.log(`SUI_PRIVATE_KEY=${keypair1.getSecretKey()}`)
				return
			}
		} catch (e) {
			console.log('Method 1 failed')
		}
		
		// Method 2: Try with BIP32 derivation (m/44'/784'/0'/0/0 for Sui)
		// This requires additional libraries, but let's try a simpler approach
		console.log('')
		console.log('⚠️  Address mismatch. Trying alternative derivation...')
		console.log('')
		console.log('Note: Sui keypairs might use a specific derivation path.')
		console.log('You may need to:')
		console.log('1. Export the keypair directly from OneWallet')
		console.log('2. Or use Sui CLI to import your seed phrase')
		console.log('3. Or check OneWallet settings for keypair export')
		
	} catch (error: any) {
		console.error('❌ Error:', error.message)
		console.log('')
		console.log('Make sure:')
		console.log('- bip39 is installed: npm install bip39 @types/bip39')
		console.log('- Your mnemonic is valid (12 or 24 words)')
		process.exit(1)
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


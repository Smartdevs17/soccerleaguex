import { ethers } from 'ethers'
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519'
import { fromB64 } from '@mysten/sui.js/utils'

/**
 * Script to get both EVM and Sui-style addresses from private key
 * Usage: PRIVATE_KEY=0x... npx ts-node scripts/get-sui-address.ts
 * 
 * Note: This tries to derive the Sui address format that OneWallet might use
 */

async function main() {
	const privateKey = process.env.PRIVATE_KEY

	if (!privateKey) {
		console.error('❌ Please provide PRIVATE_KEY')
		console.log('Usage: PRIVATE_KEY=0x... npx ts-node scripts/get-sui-address.ts')
		process.exit(1)
	}

	try {
		// Get EVM address
		const wallet = new ethers.Wallet(privateKey)
		const evmAddress = wallet.address

		console.log('='.repeat(60))
		console.log('Address Information')
		console.log('='.repeat(60))
		console.log('EVM Address (42 chars):', evmAddress)
		console.log('Private Key:', privateKey.substring(0, 10) + '...' + privateKey.substring(privateKey.length - 8))
		console.log('')

		// Try to derive Sui-style address
		// Sui uses Ed25519 keypairs, but we have a secp256k1 private key
		// We need to check if there's a conversion or if OneChain uses a different method

		console.log('💡 OneWallet Address Format Issue:')
		console.log('')
		console.log('OneWallet appears to only accept Sui-style addresses (66 chars).')
		console.log('Your EVM address is 42 characters, which OneWallet rejects.')
		console.log('')
		console.log('Possible Solutions:')
		console.log('')
		console.log('1. Check if your EVM address can receive tokens:')
		console.log('   - Try sending from a different wallet/tool that supports EVM addresses')
		console.log('   - Or use a bridge/swap if available')
		console.log('')
		console.log('2. Find the Sui address that corresponds to this private key:')
		console.log('   - OneChain might use a different key derivation for Sui addresses')
		console.log('   - Check if OneWallet can show the EVM address format')
		console.log('')
		console.log('3. Use the same seed phrase in a different wallet:')
		console.log('   - Import your seed phrase into MetaMask or another EVM wallet')
		console.log('   - That wallet will show the EVM address')
		console.log('   - Send tokens from OneWallet to that EVM address')
		console.log('')
		console.log('4. Check OneWallet settings:')
		console.log('   - Look for "EVM Address" or "Ethereum Address" option')
		console.log('   - Some wallets show both address formats')
		console.log('')

		// Try to see if we can get the address in a different format
		console.log('='.repeat(60))
		console.log('Alternative: Use MetaMask or Another EVM Wallet')
		console.log('='.repeat(60))
		console.log('')
		console.log('1. Import your seed phrase into MetaMask:')
		console.log('   - MetaMask will derive the EVM address')
		console.log('   - It will show:', evmAddress)
		console.log('')
		console.log('2. In OneWallet, try to send to this EVM address:')
		console.log('   - If it still rejects, OneWallet might not support EVM addresses')
		console.log('')
		console.log('3. Alternative: Use a bridge or swap service if available')
		console.log('')

		// Check balance on the EVM address
		const rpcUrl = 'https://rpc.testnet.oonechain.com'
		const provider = new ethers.JsonRpcProvider(rpcUrl)
		
		try {
			const balance = await provider.getBalance(evmAddress)
			console.log('Current EVM address balance:', ethers.formatEther(balance), 'tokens')
			if (balance === 0n) {
				console.log('⚠️  This address needs tokens for deployment')
			}
		} catch (error) {
			console.log('Could not check balance')
		}

	} catch (error: any) {
		console.error('❌ Error:', error.message)
		process.exit(1)
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


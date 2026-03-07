import { ethers } from 'ethers'

/**
 * Script to verify an address and check its balance on OneChain testnet
 * Usage: npx ts-node scripts/verify-address.ts
 */

async function main() {
	const address = '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
	const rpcUrl = process.env.ONECHAIN_RPC_URL || 'https://rpc.testnet.oonechain.com'

	console.log('Verifying address on OneChain testnet...')
	console.log('Address:', address)
	console.log('RPC:', rpcUrl)
	console.log('')

	// Create provider
	const provider = new ethers.JsonRpcProvider(rpcUrl)

	try {
		// Check if address is valid
		if (!ethers.isAddress(address)) {
			console.log('❌ Invalid address format')
			console.log('Note: This address is longer than standard Ethereum format.')
			console.log('It might be a Sui-style address. Checking if it works anyway...')
		} else {
			console.log('✅ Address format is valid')
		}

		// Try to get balance
		try {
			const balance = await provider.getBalance(address)
			console.log('✅ Balance check successful')
			console.log('Balance:', ethers.formatEther(balance), 'ETH/tokens')
			console.log('Balance (wei):', balance.toString())
		} catch (error: any) {
			console.log('⚠️  Could not fetch balance:', error.message)
			console.log('This might be because:')
			console.log('1. The address format is different (Sui-style)')
			console.log('2. The RPC endpoint needs the address in a different format')
		}

		// Try to get transaction count
		try {
			const txCount = await provider.getTransactionCount(address)
			console.log('Transaction count:', txCount)
		} catch (error: any) {
			console.log('⚠️  Could not fetch transaction count:', error.message)
		}

	} catch (error: any) {
		console.error('Error:', error.message)
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


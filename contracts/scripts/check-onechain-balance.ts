import { ethers } from 'ethers'

/**
 * Script to check balance on OneChain testnet with multiple methods
 * Usage: PRIVATE_KEY=0x... npx ts-node scripts/check-onechain-balance.ts
 */

async function main() {
	const privateKey = process.env.PRIVATE_KEY

	if (!privateKey) {
		console.error('❌ Please provide PRIVATE_KEY')
		console.log('Usage: PRIVATE_KEY=0x... npx ts-node scripts/check-onechain-balance.ts')
		process.exit(1)
	}

	const wallet = new ethers.Wallet(privateKey)
	const evmAddress = wallet.address

	console.log('='.repeat(60))
	console.log('OneChain Testnet Balance Check')
	console.log('='.repeat(60))
	console.log('EVM Address:', evmAddress)
	console.log('Private Key:', privateKey.substring(0, 10) + '...' + privateKey.substring(privateKey.length - 8))
	console.log('')

	const rpcUrl = 'https://rpc.testnet.oonechain.com'
	const provider = new ethers.JsonRpcProvider(rpcUrl)

	console.log('Checking balance using multiple methods...')
	console.log('RPC:', rpcUrl)
	console.log('')

	// Method 1: Standard getBalance
	try {
		const balance1 = await provider.getBalance(evmAddress)
		console.log('Method 1 (getBalance):', ethers.formatEther(balance1), 'tokens')
	} catch (error: any) {
		console.log('Method 1 failed:', error.message)
	}

	// Method 2: Direct RPC call
	try {
		const balance2 = await provider.send('eth_getBalance', [evmAddress, 'latest'])
		const balance2BigInt = BigInt(balance2)
		console.log('Method 2 (eth_getBalance):', ethers.formatEther(balance2BigInt), 'tokens')
	} catch (error: any) {
		console.log('Method 2 failed:', error.message)
	}

	// Method 3: Check transaction count
	try {
		const txCount = await provider.getTransactionCount(evmAddress)
		console.log('Transaction count:', txCount)
	} catch (error: any) {
		console.log('Transaction count check failed:', error.message)
	}

	console.log('')
	console.log('='.repeat(60))
	console.log('💡 Important Notes:')
	console.log('')
	console.log('Your OneChain wallet shows:')
	console.log('  Sui-style address: 0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2')
	console.log('  Has 0.3 tokens')
	console.log('')
	console.log('The EVM address above might be different.')
	console.log('If it shows 0 balance, you may need to:')
	console.log('1. Transfer tokens from Sui address to EVM address')
	console.log('2. Or find the correct EVM address that has tokens')
	console.log('3. Or use OneChain wallet to send tokens to the EVM address')
	console.log('='.repeat(60))
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


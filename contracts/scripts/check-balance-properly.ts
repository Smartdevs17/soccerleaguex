import { ethers } from 'ethers'

/**
 * Script to properly check balance on OneChain testnet
 * Usage: ADDRESS=0x... npx ts-node scripts/check-balance-properly.ts
 * Or: PRIVATE_KEY=0x... npx ts-node scripts/check-balance-properly.ts
 */

async function main() {
	const address = process.env.ADDRESS
	const privateKey = process.env.PRIVATE_KEY

	let checkAddress: string

	if (privateKey) {
		const wallet = new ethers.Wallet(privateKey)
		checkAddress = wallet.address
		console.log('Using address from private key:')
	} else if (address) {
		checkAddress = address
		console.log('Using provided address:')
	} else {
		console.error('❌ Please provide either ADDRESS or PRIVATE_KEY')
		console.log('Usage:')
		console.log('  ADDRESS=0x... npx ts-node scripts/check-balance-properly.ts')
		console.log('  PRIVATE_KEY=0x... npx ts-node scripts/check-balance-properly.ts')
		process.exit(1)
	}

	console.log('Address:', checkAddress)
	console.log('')

	const rpcUrl = 'https://rpc.testnet.oonechain.com'
	const provider = new ethers.JsonRpcProvider(rpcUrl)

	console.log('Checking balance on OneChain testnet...')
	console.log('RPC:', rpcUrl)
	console.log('')

	try {
		// Method 1: Standard eth_getBalance
		console.log('Method 1: eth_getBalance')
		const balance1 = await provider.getBalance(checkAddress)
		console.log('Balance (wei):', balance1.toString())
		console.log('Balance (ETH):', ethers.formatEther(balance1))
		console.log('')

		// Method 2: Try with "latest" block explicitly
		console.log('Method 2: eth_getBalance with "latest" block')
		const balance2 = await provider.send('eth_getBalance', [checkAddress, 'latest'])
		console.log('Balance (hex):', balance2)
		const balance2BigInt = BigInt(balance2)
		console.log('Balance (ETH):', ethers.formatEther(balance2BigInt))
		console.log('')

		// Method 3: Check transaction count
		console.log('Method 3: Transaction count (nonce)')
		try {
			const txCount = await provider.getTransactionCount(checkAddress)
			console.log('Transaction count:', txCount)
		} catch (error: any) {
			console.log('Error:', error.message)
		}
		console.log('')

		// Method 4: Try to get code (to see if it's a contract)
		console.log('Method 4: Check if address is a contract')
		try {
			const code = await provider.getCode(checkAddress)
			console.log('Contract code length:', code.length)
			console.log('Is contract:', code !== '0x')
		} catch (error: any) {
			console.log('Error:', error.message)
		}
		console.log('')

		// Summary
		console.log('='.repeat(60))
		if (balance1 > 0n || balance2BigInt > 0n) {
			console.log('✅ Address HAS balance!')
			console.log('You can use this address/private key for deployment.')
		} else {
			console.log('⚠️  Address shows 0 balance')
			console.log('')
			console.log('Possible reasons:')
			console.log('1. Tokens are on a different address format (Sui vs EVM)')
			console.log('2. Tokens are in a different token contract (not native)')
			console.log('3. RPC balance check method differs')
			console.log('')
			console.log('Try:')
			console.log('- Check the explorer for your Sui-style address')
			console.log('- The EVM address might need tokens transferred to it')
		}
		console.log('='.repeat(60))

	} catch (error: any) {
		console.error('❌ Error checking balance:', error.message)
		console.log('')
		console.log('This might mean:')
		console.log('- The address format is incompatible')
		console.log('- The RPC endpoint needs different parameters')
		console.log('- OneChain uses a different balance query method')
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


import { ethers } from 'ethers'

/**
 * Script to get the EVM-compatible address from a private key
 * Usage: PRIVATE_KEY=your_private_key npx ts-node scripts/get-evm-address.ts
 */

async function main() {
	const privateKey = process.env.PRIVATE_KEY

	if (!privateKey) {
		console.error('❌ Please provide PRIVATE_KEY as environment variable')
		console.log('Usage: PRIVATE_KEY=0x... npx ts-node scripts/get-evm-address.ts')
		process.exit(1)
	}

	try {
		// Create wallet from private key
		const wallet = new ethers.Wallet(privateKey)
		
		console.log('✅ Private key loaded successfully')
		console.log('')
		console.log('EVM-Compatible Address:', wallet.address)
		console.log('Address length:', wallet.address.length, 'characters')
		console.log('')
		console.log('This is the address you should use for deployment.')
		console.log('You can verify it has testnet tokens on the block explorer.')
		console.log('')
		console.log('To deploy, update contracts/.env with:')
		console.log(`PRIVATE_KEY=${privateKey}`)
		console.log('')
		console.log('Then run:')
		console.log('npx hardhat run scripts/deploy-onechain.ts --network onechain-testnet')

	} catch (error: any) {
		console.error('❌ Error:', error.message)
		console.log('')
		console.log('Make sure your private key:')
		console.log('1. Starts with 0x')
		console.log('2. Is 66 characters long (0x + 64 hex characters)')
		console.log('3. Is valid hex')
		process.exit(1)
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


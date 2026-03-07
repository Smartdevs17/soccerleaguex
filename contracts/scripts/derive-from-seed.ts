import { ethers } from 'ethers'

/**
 * Script to derive private key and EVM address from seed phrase (mnemonic)
 * Usage: MNEMONIC="your twelve word seed phrase" npx ts-node scripts/derive-from-seed.ts
 * 
 * SECURITY: Only use with testnet seed phrases!
 */

async function main() {
	const mnemonic = process.env.MNEMONIC

	if (!mnemonic) {
		console.error('❌ Please provide MNEMONIC as environment variable')
		console.log('')
		console.log('Usage:')
		console.log('MNEMONIC="word1 word2 word3 ... word12" npx ts-node scripts/derive-from-seed.ts')
		console.log('')
		console.log('Or for 24-word phrases:')
		console.log('MNEMONIC="word1 word2 ... word24" npx ts-node scripts/derive-from-seed.ts')
		process.exit(1)
	}

	try {
		// Validate mnemonic
		if (!ethers.Mnemonic.isValidMnemonic(mnemonic)) {
			console.error('❌ Invalid mnemonic phrase')
			console.log('Make sure:')
			console.log('- It has 12 or 24 words')
			console.log('- Words are separated by spaces')
			console.log('- All words are valid BIP39 words')
			process.exit(1)
		}

		console.log('✅ Valid mnemonic phrase')
		console.log('')

		// Derive wallet from mnemonic (using default derivation path: m/44'/60'/0'/0/0)
		const wallet = ethers.Wallet.fromPhrase(mnemonic)

		console.log('📋 Derived Wallet Information (Default Path: m/44\'/60\'/0\'/0/0):')
		console.log('='.repeat(60))
		console.log('EVM Address:', wallet.address)
		console.log('Private Key:', wallet.privateKey)
		console.log('='.repeat(60))
		console.log('')

		// Check balance on OneChain testnet
		const rpcUrl = process.env.ONECHAIN_RPC_URL || 'https://rpc.testnet.oonechain.com'
		console.log('Checking balance on OneChain testnet...')
		console.log('RPC:', rpcUrl)
		console.log('')

		try {
			const provider = new ethers.JsonRpcProvider(rpcUrl)
			const balance = await provider.getBalance(wallet.address)
			const balanceFormatted = ethers.formatEther(balance)

			console.log('💰 Balance:', balanceFormatted, 'tokens')
			console.log('')

			if (balance === 0n) {
				console.log('⚠️  This address has 0 balance')
				console.log('Trying other derivation paths to find the address with tokens...')
				console.log('')
			} else {
				console.log('✅ This address has testnet tokens!')
				console.log('🎯 Use this private key for deployment!')
				console.log('')
				console.log('📝 Next Steps:')
				console.log('='.repeat(60))
				console.log('1. Copy the Private Key above')
				console.log('2. Update contracts/.env:')
				console.log(`   PRIVATE_KEY=${wallet.privateKey}`)
				console.log('3. Run deployment:')
				console.log('   npx hardhat run scripts/deploy-onechain.ts --network onechain-testnet')
				console.log('='.repeat(60))
				return
			}
		} catch (error: any) {
			console.log('⚠️  Could not check balance:', error.message)
			console.log('Trying other derivation paths anyway...')
			console.log('')
		}

		// Try other common derivation paths
		console.log('💡 Trying other derivation paths...')
		console.log('')

		const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic)
		const commonPaths = [
			{ path: "m/44'/60'/0'/0/0", name: "Default (Account 0)" },
			{ path: "m/44'/60'/0'/0/1", name: "Account 1" },
			{ path: "m/44'/60'/0'/0/2", name: "Account 2" },
			{ path: "m/44'/60'/0'/0/3", name: "Account 3" },
			{ path: "m/44'/60'/0'/0/4", name: "Account 4" },
		]

		const provider = new ethers.JsonRpcProvider(rpcUrl)
		let foundAddressWithTokens = false

		for (const { path, name } of commonPaths) {
			try {
				const derivedWallet = hdNode.derivePath(path)
				const balance = await provider.getBalance(derivedWallet.address)
				const balanceFormatted = ethers.formatEther(balance)

				if (balance > 0n) {
					console.log(`✅ Found address with tokens at ${name} (${path}):`)
					console.log('='.repeat(60))
					console.log('EVM Address:', derivedWallet.address)
					console.log('Private Key:', derivedWallet.privateKey)
					console.log('Balance:', balanceFormatted, 'tokens')
					console.log('='.repeat(60))
					console.log('')
					console.log('🎯 Use this private key for deployment!')
					console.log('')
					foundAddressWithTokens = true
					break
				} else {
					console.log(`   ${name} (${path}): ${derivedWallet.address} (0 balance)`)
				}
			} catch (error: any) {
				console.log(`   ${name} (${path}): Error - ${error.message}`)
			}
		}

		if (!foundAddressWithTokens) {
			console.log('')
			console.log('⚠️  No addresses with tokens found in the first 5 accounts.')
			console.log('You may need to:')
			console.log('1. Check if your tokens are in a different account index')
			console.log('2. Verify the address in your OneChain wallet matches one of the addresses above')
			console.log('3. Check the block explorer to see which address has tokens')
			console.log('')
			console.log('📝 If you find the address with tokens above, use its private key:')
			console.log('Update contracts/.env:')
			console.log('   PRIVATE_KEY=0x_the_private_key_for_that_address')
		}

	} catch (error: any) {
		console.error('❌ Error:', error.message)
		console.log('')
		console.log('Common issues:')
		console.log('- Invalid mnemonic phrase')
		console.log('- Wrong word count (should be 12 or 24 words)')
		console.log('- Typos in words')
		process.exit(1)
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


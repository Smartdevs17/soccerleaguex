import { ethers } from 'ethers'

/**
 * Script to find the EVM address that has tokens by trying many derivation paths
 * Usage: MNEMONIC="your seed phrase" TARGET_ADDRESS="0x..." npx ts-node scripts/find-address-with-tokens.ts
 * 
 * This script will try many derivation paths to find which EVM address has tokens
 */

async function main() {
	const mnemonic = process.env.MNEMONIC
	const targetAddress = process.env.TARGET_ADDRESS?.toLowerCase()

	if (!mnemonic) {
		console.error('❌ Please provide MNEMONIC as environment variable')
		process.exit(1)
	}

	try {
		if (!ethers.Mnemonic.isValidMnemonic(mnemonic)) {
			console.error('❌ Invalid mnemonic phrase')
			process.exit(1)
		}

		console.log('✅ Valid mnemonic phrase')
		if (targetAddress) {
			console.log('🎯 Looking for address:', targetAddress)
		}
		console.log('')

		const rpcUrl = 'https://rpc.testnet.oonechain.com'
		const provider = new ethers.JsonRpcProvider(rpcUrl)
		const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic)

		console.log('Searching through derivation paths...')
		console.log('This may take a minute...')
		console.log('')

		// Try many derivation paths
		const pathsToTry = [
			// Standard Ethereum paths
			{ path: "m/44'/60'/0'/0/0", name: "Ethereum Account 0" },
			{ path: "m/44'/60'/0'/0/1", name: "Ethereum Account 1" },
			{ path: "m/44'/60'/0'/0/2", name: "Ethereum Account 2" },
			{ path: "m/44'/60'/0'/0/3", name: "Ethereum Account 3" },
			{ path: "m/44'/60'/0'/0/4", name: "Ethereum Account 4" },
			{ path: "m/44'/60'/0'/0/5", name: "Ethereum Account 5" },
			{ path: "m/44'/60'/0'/0/6", name: "Ethereum Account 6" },
			{ path: "m/44'/60'/0'/0/7", name: "Ethereum Account 7" },
			{ path: "m/44'/60'/0'/0/8", name: "Ethereum Account 8" },
			{ path: "m/44'/60'/0'/0/9", name: "Ethereum Account 9" },
			
			// Try different coin types (in case OneChain uses different)
			{ path: "m/44'/784'/0'/0/0", name: "Sui-style Account 0 (coin 784)" },
			{ path: "m/44'/784'/0'/0/1", name: "Sui-style Account 1" },
			
			// Try without hardened derivation
			{ path: "m/44/60/0/0/0", name: "Non-hardened Account 0" },
			{ path: "m/44/60/0/0/1", name: "Non-hardened Account 1" },
		]

		let foundAddress = false
		const addressesWithBalance: Array<{path: string, name: string, address: string, privateKey: string, balance: string}> = []

		for (const { path, name } of pathsToTry) {
			try {
				const wallet = hdNode.derivePath(path)
				const evmAddress = wallet.address.toLowerCase()
				
				// Check if this matches target address (if provided)
				if (targetAddress && evmAddress === targetAddress) {
					console.log(`✅ Found matching address at ${name} (${path}):`)
					console.log('='.repeat(60))
					console.log('EVM Address:', wallet.address)
					console.log('Private Key:', wallet.privateKey)
					
					try {
						const balance = await provider.getBalance(wallet.address)
						console.log('Balance:', ethers.formatEther(balance), 'tokens')
					} catch (e) {
						console.log('Balance: Could not check')
					}
					
					console.log('='.repeat(60))
					console.log('🎯 Use this private key for deployment!')
					foundAddress = true
					break
				}

				// Check balance
				try {
					const balance = await provider.getBalance(wallet.address)
					if (balance > 0n) {
						const balanceFormatted = ethers.formatEther(balance)
						addressesWithBalance.push({
							path,
							name,
							address: wallet.address,
							privateKey: wallet.privateKey,
							balance: balanceFormatted
						})
						console.log(`✅ ${name}: ${wallet.address} - ${balanceFormatted} tokens`)
					}
				} catch (error) {
					// Skip if balance check fails
				}
			} catch (error) {
				// Skip if derivation fails
			}
		}

		if (!foundAddress && addressesWithBalance.length > 0) {
			console.log('')
			console.log('📋 Found addresses with tokens:')
			console.log('='.repeat(60))
			for (const addr of addressesWithBalance) {
				console.log(`${addr.name} (${addr.path}):`)
				console.log(`  Address: ${addr.address}`)
				console.log(`  Private Key: ${addr.privateKey}`)
				console.log(`  Balance: ${addr.balance} tokens`)
				console.log('')
			}
			console.log('='.repeat(60))
			console.log('🎯 Use one of these private keys for deployment!')
		} else if (!foundAddress) {
			console.log('')
			console.log('⚠️  No addresses with tokens found in common derivation paths.')
			console.log('')
			console.log('💡 Note: Your OneChain wallet shows a Sui-style address (66 chars).')
			console.log('   For EVM deployment, we need the EVM address (42 chars).')
			console.log('   They might be different addresses from the same seed phrase.')
			console.log('')
			console.log('Try:')
			console.log('1. Check if your OneChain wallet can show the EVM address')
			console.log('2. Or use the private key from the script output above')
			console.log('3. The EVM address derived from your seed should work for deployment')
		}

		console.log('')
		console.log('📝 Next Steps:')
		console.log('='.repeat(60))
		console.log('1. Copy the Private Key from above')
		console.log('2. Update contracts/.env:')
		if (foundAddress || addressesWithBalance.length > 0) {
			const pk = foundAddress ? hdNode.derivePath(pathsToTry.find(p => {
				try {
					return hdNode.derivePath(p.path).address.toLowerCase() === targetAddress
				} catch { return false }
			})?.path || pathsToTry[0].path).privateKey : addressesWithBalance[0].privateKey
			console.log(`   PRIVATE_KEY=${pk}`)
		} else {
			console.log('   PRIVATE_KEY=0x_the_private_key_from_above')
		}
		console.log('3. Run deployment:')
		console.log('   npx hardhat run scripts/deploy-onechain.ts --network onechain-testnet')
		console.log('='.repeat(60))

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


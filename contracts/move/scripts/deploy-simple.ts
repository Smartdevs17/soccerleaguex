import { SuiClient } from '@onelabs/sui/client'
import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { Transaction } from '@onelabs/sui/transactions'
import { fromB64 } from '@onelabs/sui/utils'
import * as fs from 'fs'
import * as path from 'path'

/**
 * Simple deployment script using TypeScript SDK
 * Bypasses client gas coin issues
 */

async function main() {
	console.log('🚀 Deploying Move Contracts to OneChain Testnet')
	console.log('='.repeat(60))
	console.log('')

	const SUI_ADDRESS = '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
	
	// Connect to OneChain testnet
	const client = new SuiClient({ url: 'https://rpc-testnet.onelabs.cc:443' })
	console.log('✅ Connected to OneChain testnet')
	console.log('')

	// Create keypair from base64 private key (from keytool export)
	// The base64 key includes a flag byte, we need just the 32-byte secret key
	const privateKeyBytes = fromB64('AEcUiyMLy4GpbG9PBNJF4Z2bA4kgcBFSKevI8ZfRXaWj')
	// Extract the 32-byte secret key (skip first byte which is the flag)
	const secretKey = privateKeyBytes.slice(1)
	const keypair = Ed25519Keypair.fromSecretKey(secretKey)

	const deployerAddress = keypair.toSuiAddress()
	console.log('Deployer address:', deployerAddress)
	
	if (deployerAddress.toLowerCase() !== SUI_ADDRESS.toLowerCase()) {
		console.log('⚠️  Address mismatch!')
		process.exit(1)
	}

	console.log('✅ Address matches!')
	console.log('')

	// Check balance - try without coinType first
	try {
		let coins
		try {
			coins = await client.getCoins({ owner: SUI_ADDRESS })
		} catch (e) {
			coins = await client.getCoins({ owner: SUI_ADDRESS, coinType: '0x2::sui::SUI' })
		}
		
		const totalBalance = coins.data.reduce((sum: bigint, coin: any) => sum + BigInt(coin.balance), 0n)
		console.log('💰 Balance:', totalBalance.toString(), 'SUI')
		
		if (totalBalance === 0n) {
			console.log('⚠️  Balance shows 0, but continuing anyway (might be RPC query issue)')
			console.log(`   Found ${coins.data.length} coin objects`)
		} else {
			console.log(`   Found ${coins.data.length} coin objects`)
		}
	} catch (error: any) {
		console.log('⚠️  Could not check balance:', error.message)
		console.log('   Continuing anyway - balance check might have RPC issues')
	}

	console.log('')
	console.log('📦 Reading compiled Move modules...')
	
	const buildPath = path.join(__dirname, '../build/gamefi/bytecode_modules')
	if (!fs.existsSync(buildPath)) {
		console.error('❌ Build artifacts not found!')
		console.log('Please run: cd contracts/move && sui move build')
		process.exit(1)
	}

	// Read all .mv files (only test_token for now to isolate issue)
	// Try simple_no_init first (no init function) to test if init is the issue
	// If that works, we know init functions are the problem
	const moduleFiles = fs.readdirSync(buildPath).filter(f => 
		f.endsWith('.mv') && f.includes('simple_no_init')
	)
	
	// If no simple_no_init, fall back to main contracts
	if (moduleFiles.length === 0) {
		const allFiles = fs.readdirSync(buildPath).filter(f => f.endsWith('.mv'))
		console.log('⚠️  simple_no_init not found, trying main contracts...')
		console.log('Available modules:', allFiles.join(', '))
		// Use main contracts (exclude test files)
		const mainFiles = allFiles.filter(f => 
			!f.includes('test_token') && 
			!f.includes('simple_game')
		)
		moduleFiles.push(...mainFiles)
	}
	console.log(`Found ${moduleFiles.length} compiled modules:`)
	moduleFiles.forEach(f => console.log(`  - ${f}`))
	console.log('')

	// Read module bytecode - convert to number[][] format
	const modules: number[][] = []
	for (const file of moduleFiles) {
		const filePath = path.join(buildPath, file)
		const bytecode = fs.readFileSync(filePath)
		// Convert to number array
		const moduleBytes = Array.from(new Uint8Array(bytecode))
		modules.push(moduleBytes)
		console.log(`✅ Read ${file} (${bytecode.length} bytes)`)
	}

	if (modules.length === 0) {
		console.error('❌ No modules found!')
		process.exit(1)
	}

	console.log('')
	console.log('🚀 Publishing contracts...')
	console.log('')

	// Create publish transaction
	const tx = new Transaction()
	
	// Sui framework package IDs on OneChain (standard Sui addresses)
	// These are the published framework packages that our contracts depend on
	const frameworkDependencies = [
		'0x0000000000000000000000000000000000000000000000000000000000000001', // MoveStdlib
		'0x0000000000000000000000000000000000000000000000000000000000000002', // Sui framework
	]
	
	// Publish the package with framework dependencies
	tx.setGasBudget(100000000)
	tx.publish({ 
		modules, 
		dependencies: frameworkDependencies 
	})

	// Sign and execute
	try {
		const result = await client.signAndExecuteTransaction({
			signer: keypair,
			transaction: tx,
			options: {
				showEffects: true,
				showObjectChanges: true,
			},
		})

		// Check transaction status
		const status = (result.effects as any)?.status?.status
		if (status === 'failure') {
			console.error('❌ Deployment failed!')
			console.error('Error:', (result.effects as any)?.status?.error)
			console.error('Transaction Digest:', result.digest)
			process.exit(1)
		}

		console.log('✅ Deployment successful!')
		console.log('='.repeat(60))
		console.log('')
		console.log('📋 Deployment Results:')
		console.log('')
		console.log('Transaction Digest:', result.digest)
		console.log('Status:', status || 'success')
		console.log('')
		
		if (result.objectChanges && result.objectChanges.length > 0) {
			console.log('Published Objects:')
			for (const change of result.objectChanges) {
				if (change.type === 'published') {
					const published = change as any
					console.log(`  📦 Package ID: ${published.packageId}`)
				} else if (change.type === 'created') {
					const created = change as any
					console.log(`  🆔 ${created.objectType || 'Object'}: ${change.objectId}`)
				}
			}
		} else {
			console.log('⚠️  No object changes found in result')
			console.log('Fetching transaction details...')
			const txDetails = await client.getTransactionBlock({
				digest: result.digest,
				options: { showObjectChanges: true, showEffects: true }
			})
			if (txDetails.objectChanges) {
				for (const change of txDetails.objectChanges) {
					if (change.type === 'published') {
						const published = change as any
						console.log(`  📦 Package ID: ${published.packageId}`)
					} else if (change.type === 'created') {
						const created = change as any
						console.log(`  🆔 ${created.objectType || 'Object'}: ${change.objectId}`)
					}
				}
			}
		}

		console.log('')
		console.log('💾 Saving deployment info...')
		
		const publishedChange = result.objectChanges?.find((c: any) => c.type === 'published') as any
		const packageId = publishedChange?.packageId
		const objects = result.objectChanges?.filter((c: any) => c.type === 'created').map((c: any) => ({
			objectId: c.objectId,
			objectType: c.objectType,
		}))

		const deploymentInfo = {
			transactionDigest: result.digest,
			packageId: packageId,
			objects: objects,
			timestamp: new Date().toISOString(),
		}

		fs.writeFileSync(
			path.join(__dirname, '../../../deployment-info.json'),
			JSON.stringify(deploymentInfo, null, 2)
		)

		console.log('✅ Saved to: deployment-info.json')
		console.log('')
		console.log('🎉 Deployment complete!')
		console.log('')
		console.log('📝 Next steps:')
		console.log('1. Copy the Package ID and Object IDs')
		console.log('2. Update client/.env with these addresses')
		console.log('3. Update frontend to use Move contracts!')
		
	} catch (error: any) {
		console.error('❌ Deployment failed:', error.message)
		if (error.data) {
			console.error('Error details:', JSON.stringify(error.data, null, 2))
		}
		throw error
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


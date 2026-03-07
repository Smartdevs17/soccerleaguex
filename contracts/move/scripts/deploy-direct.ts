import { SuiClient } from '@onelabs/sui/client'
import { Ed25519Keypair } from '@onelabs/sui/keypairs/ed25519'
import { Transaction } from '@onelabs/sui/transactions'
import { fromB64 } from '@onelabs/sui/utils'
import * as fs from 'fs'
import * as path from 'path'

/**
 * Deploy Move contracts directly using TypeScript SDK
 * This bypasses the "No managed addresses" issue
 */

async function main() {
	console.log('🚀 Deploying Move Contracts to OneChain Testnet')
	console.log('='.repeat(60))
	console.log('')

	const SUI_ADDRESS = '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
	const SUI_PRIVATE_KEY = 'suiprivkey1qpr3fzerp09cr2tvda8sf5j9uxwekqufypcpz53fa0y0r973tkj6x96ggjh'

	// Connect to OneChain testnet
	const client = new SuiClient({ url: 'https://rpc-testnet.onelabs.cc:443' })
	console.log('✅ Connected to OneChain testnet')
	console.log('')

	// Get keypair from Bech32 private key
	let keypair: Ed25519Keypair
	try {
		// The private key is in Bech32 format starting with suiprivkey
		// We need to extract the bytes
		const keypairFromExport = Ed25519Keypair.fromSecretKey(
			fromB64('AEcUiyMLy4GpbG9PBNJF4Z2bA4kgcBFSKevI8ZfRXaWj')
		)
		keypair = keypairFromExport
	} catch (error: any) {
		console.error('❌ Failed to create keypair:', error.message)
		console.log('')
		console.log('Using exported private key bytes directly...')
		// Try with the base64 key from keytool export
		const privateKeyBytes = fromB64('AEcUiyMLy4GpbG9PBNJF4Z2bA4kgcBFSKevI8ZfRXaWj')
		keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes)
	}

	const deployerAddress = keypair.toSuiAddress()
	console.log('Deployer address:', deployerAddress)
	
	if (deployerAddress.toLowerCase() !== SUI_ADDRESS.toLowerCase()) {
		console.log('⚠️  Address mismatch!')
		console.log('Expected:', SUI_ADDRESS)
		console.log('Got:', deployerAddress)
		process.exit(1)
	}

	console.log('✅ Address matches!')
	console.log('')

	// Check balance
	try {
		const coins = await client.getCoins({ owner: SUI_ADDRESS, coinType: '0x2::sui::SUI' })
		const totalBalance = coins.data.reduce((sum: bigint, coin: any) => sum + BigInt(coin.balance), 0n)
		console.log('💰 Balance:', totalBalance.toString(), 'SUI')
		
		if (totalBalance === 0n) {
			console.error('❌ Account has 0 balance')
			process.exit(1)
		}
	} catch (error: any) {
		console.log('⚠️  Could not check balance:', error.message)
	}

	console.log('')
	console.log('📦 Reading compiled Move modules...')
	
	const buildPath = path.join(__dirname, '../build/gamefi/bytecode_modules')
	if (!fs.existsSync(buildPath)) {
		console.error('❌ Build artifacts not found!')
		console.log('Please run: cd contracts/move && sui move build')
		process.exit(1)
	}

	// Read all .mv files
	const moduleFiles = fs.readdirSync(buildPath).filter(f => f.endsWith('.mv'))
	console.log(`Found ${moduleFiles.length} compiled modules:`)
	moduleFiles.forEach(f => console.log(`  - ${f}`))
	console.log('')

	// Read module bytecode
	const modules: Uint8Array[] = []
	for (const file of moduleFiles) {
		const filePath = path.join(buildPath, file)
		const bytecode = fs.readFileSync(filePath)
		modules.push(new Uint8Array(bytecode))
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
	
	// Publish the package
	const publishResult = await tx.publish({
		modules,
		dependencies: [], // Sui framework dependencies are automatically included
	})

	// Sign and execute
	const result = await client.signAndExecuteTransaction({
		signer: keypair,
		transaction: tx,
		options: {
			showEffects: true,
			showObjectChanges: true,
		},
	})

	console.log('✅ Deployment successful!')
	console.log('='.repeat(60))
	console.log('')
	console.log('📋 Deployment Results:')
	console.log('')
	console.log('Transaction Digest:', result.digest)
	console.log('')
	
	if (result.objectChanges) {
		console.log('Published Objects:')
		result.objectChanges.forEach((change: any) => {
			if (change.type === 'published') {
				console.log(`  Package ID: ${change.packageId}`)
			} else if (change.type === 'created') {
				console.log(`  ${change.objectType}: ${change.objectId}`)
			}
		})
	}

	console.log('')
	console.log('💾 Saving deployment info...')
	
	const deploymentInfo = {
		transactionDigest: result.digest,
		packageId: result.objectChanges?.find((c: any) => c.type === 'published')?.packageId,
		objects: result.objectChanges?.filter((c: any) => c.type === 'created').map((c: any) => ({
			objectId: c.objectId,
			objectType: c.objectType,
		})),
		timestamp: new Date().toISOString(),
	}

	fs.writeFileSync(
		path.join(__dirname, '../../deployment-info.json'),
		JSON.stringify(deploymentInfo, null, 2)
	)

	console.log('✅ Saved to: deployment-info.json')
	console.log('')
	console.log('🎉 Deployment complete!')
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error('❌ Deployment failed:', error)
		process.exit(1)
	})



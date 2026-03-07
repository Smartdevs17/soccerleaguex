import { SuiClient } from '@onelabs/sui/client'

async function main() {
	const digest = process.argv[2] || '3QqjkQgkML4pYWJ9cX6CpMWEL9PYguKUC7bDJ7mLrxx9'
	
	const client = new SuiClient({ url: 'https://rpc-testnet.onelabs.cc:443' })
	
	console.log('Fetching transaction details for:', digest)
	console.log('')
	
	const tx = await client.getTransactionBlock({
		digest,
		options: {
			showObjectChanges: true,
			showEffects: true,
			showInput: true,
		},
	})
	
	console.log('📋 Deployment Information:')
	console.log('='.repeat(60))
	console.log('')
	console.log('Transaction Digest:', digest)
	console.log('')
	
	if (tx.objectChanges) {
		console.log('Published Objects:')
		for (const change of tx.objectChanges) {
			if (change.type === 'published') {
				const published = change as any
				console.log(`  📦 Package ID: ${published.packageId}`)
				console.log(`     Version: ${published.version}`)
			} else if (change.type === 'created') {
				const created = change as any
				console.log(`  🆔 Created: ${created.objectType || 'Object'}`)
				console.log(`     Object ID: ${change.objectId}`)
				console.log(`     Owner: ${JSON.stringify(change.owner)}`)
				console.log('')
			}
		}
	}
	
	// Also check effects
	if (tx.effects) {
		console.log('Effects:')
		console.log(`  Status: ${tx.effects.status?.status}`)
		if (tx.effects.created) {
			console.log(`  Created Objects: ${tx.effects.created.length}`)
		}
	}
	
	console.log('')
	console.log('💾 Full transaction data saved to transaction-details.json')
	
	const fs = require('fs')
	fs.writeFileSync(
		'transaction-details.json',
		JSON.stringify(tx, null, 2)
	)
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})



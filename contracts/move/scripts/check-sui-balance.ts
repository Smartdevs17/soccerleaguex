import { SuiClient } from '@onelabs/sui/client'

/**
 * Check balance on OneChain testnet using the correct RPC
 */

async function main() {
	const address = process.env.SUI_ADDRESS || '0x630b68df302decc013659de998306a4bb22e6e166de8be70a5672a1fc92ed6e2'
	
	// Use OneChain testnet RPC directly
	const onechainRpc = 'https://rpc-testnet.onelabs.cc:443'
	const client = new SuiClient({ url: onechainRpc })
	
	console.log('Checking balance on OneChain testnet...')
	console.log('Address:', address)
	console.log('RPC:', onechainRpc)
	console.log('')

	try {
		// Try to get coins
		const coins = await client.getCoins({ owner: address })
		console.log('Coins found:', coins.data.length)
		
		if (coins.data.length > 0) {
			const totalBalance = coins.data.reduce((sum: bigint, coin: any) => {
				return sum + BigInt(coin.balance)
			}, 0n)
			console.log('✅ Total balance:', totalBalance.toString(), 'SUI')
			console.log('')
			console.log('Coin details:')
			coins.data.forEach((coin: any, index: number) => {
				console.log(`  Coin ${index + 1}:`, coin.balance, 'SUI')
			})
		} else {
			console.log('⚠️  No coins found')
			console.log('')
			console.log('This might mean:')
			console.log('1. The RPC endpoint is different')
			console.log('2. The coin type is different on OneChain')
			console.log('3. The address format query is different')
		}
		
		// Try to get all objects owned by this address
		console.log('')
		console.log('Checking owned objects...')
		try {
			const objects = await client.getOwnedObjects({ owner: address })
			console.log('Owned objects:', objects.data.length)
		} catch (e: any) {
			console.log('Could not fetch objects:', e.message)
		}
		
	} catch (error: any) {
		console.error('❌ Error:', error.message)
		console.log('')
		console.log('The address might have tokens but the query method is different.')
		console.log('You can still try deploying - the tokens should be accessible.')
	}
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


import { ethers } from 'hardhat'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

async function main() {
	console.log('Starting OneChain deployment...')

	// Get deployer account
	const [deployer] = await ethers.getSigners()
	console.log('Deploying contracts with account:', deployer.address)
	
	// Try to get network info, but don't fail if it doesn't work
	let networkInfo = 'OneChain Testnet'
	try {
		const network = await ethers.provider.getNetwork()
		networkInfo = `${network.name} (${network.chainId})`
		console.log(`Deploying to network: ${networkInfo}`)
	} catch (error) {
		console.log(`Deploying to network: ${networkInfo} (chain ID validation skipped)`)
	}

	// Try to get balance, but don't fail if it doesn't work
	try {
		const balance = await ethers.provider.getBalance(deployer.address)
		console.log('Account balance:', ethers.formatEther(balance), 'ETH')
	} catch (error) {
		console.log('Account balance: Unable to fetch (RPC may not support standard methods)')
	}

	// Deploy GameToken
	console.log('\nDeploying GameToken...')
	const GameToken = await ethers.getContractFactory('GameToken')
	const gameToken = await GameToken.deploy(deployer.address)
	await gameToken.waitForDeployment()
	const gameTokenAddress = await gameToken.getAddress()
	console.log('✅ GameToken deployed to:', gameTokenAddress)

	// Deploy PlayerNFT
	console.log('\nDeploying PlayerNFT...')
	const PlayerNFT = await ethers.getContractFactory('PlayerNFT')
	const playerNFT = await PlayerNFT.deploy(deployer.address)
	await playerNFT.waitForDeployment()
	const playerNFTAddress = await playerNFT.getAddress()
	console.log('✅ PlayerNFT deployed to:', playerNFTAddress)

	// Deploy GameContract
	console.log('\nDeploying GameContract...')
	const GameContract = await ethers.getContractFactory('GameContract')
	const gameContract = await GameContract.deploy(gameTokenAddress, deployer.address)
	await gameContract.waitForDeployment()
	const gameContractAddress = await gameContract.getAddress()
	console.log('✅ GameContract deployed to:', gameContractAddress)

	// Set GameContract as authorized minter in GameToken
	console.log('\nAuthorizing GameContract to mint rewards...')
	const setGameContractTx = await gameToken.setGameContract(gameContractAddress)
	await setGameContractTx.wait()
	console.log('✅ GameContract authorized to mint rewards')

	// Save addresses to JSON file
	const addresses = {
		network: network.name,
		chainId: network.chainId.toString(),
		gameToken: gameTokenAddress,
		playerNFT: playerNFTAddress,
		gameContract: gameContractAddress,
		deployer: deployer.address,
		timestamp: new Date().toISOString(),
	}

	const addressesPath = path.join(__dirname, '../onechain-addresses.json')
	fs.writeFileSync(addressesPath, JSON.stringify(addresses, null, 2))
	console.log('\n✅ Contract addresses saved to:', addressesPath)

	// Update client .env file
	const clientEnvPath = path.join(__dirname, '../../client/.env')
	const clientEnvExamplePath = path.join(__dirname, '../../client/.env.example')
	
	let clientEnvContent = ''
	if (fs.existsSync(clientEnvPath)) {
		clientEnvContent = fs.readFileSync(clientEnvPath, 'utf-8')
	} else if (fs.existsSync(clientEnvExamplePath)) {
		clientEnvContent = fs.readFileSync(clientEnvExamplePath, 'utf-8')
	} else {
		// Create default .env content
		clientEnvContent = `# OneChain Configuration
VITE_ONECHAIN_RPC_URL=https://rpc-testnet.onelabs.cc:443
VITE_ONECHAIN_CHAIN_ID=0x1
VITE_ONECHAIN_EXPLORER_URL=https://explorer-testnet.onelabs.cc

# Contract Addresses
VITE_GAME_TOKEN_ADDRESS=
VITE_PLAYER_NFT_ADDRESS=
VITE_GAME_CONTRACT_ADDRESS=

# App Configuration
VITE_APP_NAME=SoccerLeagueX GameFi
VITE_APP_VERSION=1.0.0
`
	}

	// Update contract addresses in .env
	clientEnvContent = clientEnvContent.replace(
		/VITE_GAME_TOKEN_ADDRESS=.*/,
		`VITE_GAME_TOKEN_ADDRESS=${gameTokenAddress}`
	)
	clientEnvContent = clientEnvContent.replace(
		/VITE_PLAYER_NFT_ADDRESS=.*/,
		`VITE_PLAYER_NFT_ADDRESS=${playerNFTAddress}`
	)
	clientEnvContent = clientEnvContent.replace(
		/VITE_GAME_CONTRACT_ADDRESS=.*/,
		`VITE_GAME_CONTRACT_ADDRESS=${gameContractAddress}`
	)

	fs.writeFileSync(clientEnvPath, clientEnvContent)
	console.log('\n✅ Client .env file updated with contract addresses')

	console.log('\n📋 Deployment Summary:')
	console.log('====================')
	console.log('GameToken:', gameTokenAddress)
	console.log('PlayerNFT:', playerNFTAddress)
	console.log('GameContract:', gameContractAddress)
	console.log('====================')
	console.log('\n✅ All done! Client .env has been updated automatically.')
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error(error)
		process.exit(1)
	})


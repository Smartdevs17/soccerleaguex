import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { defineChain } from 'viem'
import { config } from './config'

// Define OneChain Testnet chain
const onechainTestnet = defineChain({
	id: parseInt(config.wallet.chainId, 16),
	name: 'OneChain Testnet',
	nativeCurrency: {
		decimals: 18,
		name: 'ONE',
		symbol: 'ONE',
	},
	rpcUrls: {
		default: {
			http: [config.wallet.rpcUrl],
		},
	},
	blockExplorers: {
		default: {
			name: 'OneChain Explorer',
			url: config.wallet.explorerUrl,
		},
	},
	testnet: true,
})

// Configure wagmi with OneChain Testnet
export const wagmiConfig = getDefaultConfig({
	appName: config.app.name,
	projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo-project-id',
	chains: [onechainTestnet],
	ssr: false,
})

// Export chain configuration
export const supportedChains = [onechainTestnet]

// Helper to check if connected to correct network
export const isCorrectNetwork = (chainId?: number): boolean => {
	return chainId === onechainTestnet.id
}

// Network display info
export const networkInfo = {
	name: 'OneChain Testnet',
	chainId: onechainTestnet.id,
	currency: 'ONE',
	explorer: config.wallet.explorerUrl,
	rpcUrl: config.wallet.rpcUrl,
}


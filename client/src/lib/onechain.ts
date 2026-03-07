import { BrowserProvider } from 'ethers'
import { config } from './config'

// OneChain testnet configuration
export const onechainConfig = {
	rpcUrl: import.meta.env.VITE_ONECHAIN_RPC_URL || 'https://rpc-testnet.onelabs.cc:443',
	chainId: import.meta.env.VITE_ONECHAIN_CHAIN_ID || '0x1', // Will need to verify actual chain ID
	chainName: 'OneChain Testnet',
	nativeCurrency: {
		name: 'ONE',
		symbol: 'ONE',
		decimals: 18,
	},
	blockExplorerUrl: import.meta.env.VITE_ONECHAIN_EXPLORER_URL || 'https://explorer-testnet.onelabs.cc',
}

// Check if OneWallet is installed
export const isOneWalletInstalled = (): boolean => {
	return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'
}

// Get OneWallet provider
export const getOneWalletProvider = (): BrowserProvider | null => {
	if (!isOneWalletInstalled()) {
		return null
	}

	try {
		// OneWallet injects window.ethereum (EVM-compatible)
		const provider = new BrowserProvider(window.ethereum)
		return provider
	} catch (error) {
		console.error('Failed to create OneWallet provider:', error)
		return null
	}
}

// Request wallet connection
export const connectOneWallet = async (): Promise<string | null> => {
	if (!isOneWalletInstalled()) {
		throw new Error('OneWallet extension not detected. Please install OneWallet from the Chrome Web Store.')
	}

	try {
		// Request account access
		const accounts = await window.ethereum.request({
			method: 'eth_requestAccounts',
		})

		if (accounts && accounts.length > 0) {
			return accounts[0] as string
		}

		return null
	} catch (error: any) {
		if (error.code === 4001) {
			throw new Error('User rejected the connection request.')
		}
		throw error
	}
}

// Get current account
export const getCurrentAccount = async (): Promise<string | null> => {
	if (!isOneWalletInstalled()) {
		return null
	}

	try {
		const accounts = await window.ethereum.request({
			method: 'eth_accounts',
		})

		if (accounts && accounts.length > 0) {
			return accounts[0] as string
		}

		return null
	} catch (error) {
		console.error('Failed to get current account:', error)
		return null
	}
}

// Get account balance
export const getAccountBalance = async (address: string): Promise<string> => {
	if (!isOneWalletInstalled()) {
		throw new Error('OneWallet not installed')
	}

	try {
		const provider = getOneWalletProvider()
		if (!provider) {
			throw new Error('Failed to get provider')
		}

		const balance = await provider.getBalance(address)
		return balance.toString()
	} catch (error) {
		console.error('Failed to get balance:', error)
		throw error
	}
}

// Switch to OneChain network
export const switchToOneChain = async (): Promise<void> => {
	if (!isOneWalletInstalled()) {
		throw new Error('OneWallet not installed')
	}

	try {
		await window.ethereum.request({
			method: 'wallet_switchEthereumChain',
			params: [{ chainId: onechainConfig.chainId }],
		})
	} catch (switchError: any) {
		// If the chain doesn't exist, try to add it
		if (switchError.code === 4902) {
			try {
				await window.ethereum.request({
					method: 'wallet_addEthereumChain',
					params: [
						{
							chainId: onechainConfig.chainId,
							chainName: onechainConfig.chainName,
							rpcUrls: [onechainConfig.rpcUrl],
							nativeCurrency: onechainConfig.nativeCurrency,
							blockExplorerUrls: [onechainConfig.blockExplorerUrl],
						},
					],
				})
			} catch (addError) {
				throw new Error('Failed to add OneChain network')
			}
		} else {
			throw switchError
		}
	}
}

// Listen for account changes
export const onAccountsChanged = (callback: (accounts: string[]) => void): (() => void) => {
	if (!isOneWalletInstalled()) {
		return () => {}
	}

	const handler = (accounts: string[]) => {
		callback(accounts)
	}

	window.ethereum.on('accountsChanged', handler)

	return () => {
		window.ethereum.removeListener('accountsChanged', handler)
	}
}

// Listen for chain changes
export const onChainChanged = (callback: (chainId: string) => void): (() => void) => {
	if (!isOneWalletInstalled()) {
		return () => {}
	}

	const handler = (chainId: string) => {
		callback(chainId)
	}

	window.ethereum.on('chainChanged', handler)

	return () => {
		window.ethereum.removeListener('chainChanged', handler)
	}
}

// Extend Window interface for TypeScript
declare global {
	interface Window {
		ethereum?: {
			request: (args: { method: string; params?: any[] }) => Promise<any>
			on: (event: string, handler: (...args: any[]) => void) => void
			removeListener: (event: string, handler: (...args: any[]) => void) => void
			isOneWallet?: boolean
		}
	}
}


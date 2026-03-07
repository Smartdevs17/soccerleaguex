import { useState, useEffect, useCallback } from 'react'
import {
	isOneWalletInstalled,
	connectOneWallet,
	getCurrentAccount,
	getAccountBalance,
	switchToOneChain,
	onAccountsChanged,
	onChainChanged,
	getOneWalletProvider,
} from '../lib/onechain'
import { formatEther } from 'ethers'

interface UseOneWalletReturn {
	address: string | null
	isConnected: boolean
	isConnecting: boolean
	balance: string | null
	provider: ReturnType<typeof getOneWalletProvider> | null
	connect: () => Promise<void>
	disconnect: () => void
	refreshBalance: () => Promise<void>
	error: string | null
}

export function useOneWallet(): UseOneWalletReturn {
	const [address, setAddress] = useState<string | null>(null)
	const [isConnecting, setIsConnecting] = useState(false)
	const [balance, setBalance] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [provider, setProvider] = useState<ReturnType<typeof getOneWalletProvider> | null>(null)

	// Check if wallet is installed
	const installed = isOneWalletInstalled()

	// Load initial connection state
	useEffect(() => {
		const loadAccount = async () => {
			if (!installed) {
				return
			}

			try {
				const account = await getCurrentAccount()
				if (account) {
					setAddress(account)
					const providerInstance = getOneWalletProvider()
					setProvider(providerInstance)
					await loadBalance(account)
				}
			} catch (err: any) {
				console.error('Failed to load account:', err)
				setError(err.message || 'Failed to load account')
			}
		}

		loadAccount()
	}, [installed])

	// Load balance for current address
	const loadBalance = useCallback(async (addr: string) => {
		try {
			const bal = await getAccountBalance(addr)
			const formatted = formatEther(bal)
			setBalance(formatted)
		} catch (err: any) {
			console.error('Failed to load balance:', err)
			setBalance(null)
		}
	}, [])

	// Refresh balance
	const refreshBalance = useCallback(async () => {
		if (address) {
			await loadBalance(address)
		}
	}, [address, loadBalance])

	// Connect wallet
	const connect = useCallback(async () => {
		if (!installed) {
			setError('OneWallet extension not detected. Please install OneWallet from the Chrome Web Store.')
			return
		}

		setIsConnecting(true)
		setError(null)

		try {
			// Switch to OneChain network
			await switchToOneChain()

			// Connect wallet
			const account = await connectOneWallet()
			if (account) {
				setAddress(account)
				const providerInstance = getOneWalletProvider()
				setProvider(providerInstance)
				await loadBalance(account)
			}
		} catch (err: any) {
			console.error('Failed to connect wallet:', err)
			setError(err.message || 'Failed to connect wallet')
		} finally {
			setIsConnecting(false)
		}
	}, [installed, loadBalance])

	// Disconnect wallet
	const disconnect = useCallback(() => {
		setAddress(null)
		setBalance(null)
		setProvider(null)
		setError(null)
	}, [])

	// Listen for account changes
	useEffect(() => {
		if (!installed || !address) {
			return
		}

		const unsubscribe = onAccountsChanged((accounts) => {
			if (accounts.length > 0) {
				setAddress(accounts[0])
				loadBalance(accounts[0])
			} else {
				disconnect()
			}
		})

		return unsubscribe
	}, [installed, address, loadBalance, disconnect])

	// Listen for chain changes
	useEffect(() => {
		if (!installed) {
			return
		}

		const unsubscribe = onChainChanged(() => {
			// Refresh balance when chain changes
			if (address) {
				refreshBalance()
			}
		})

		return unsubscribe
	}, [installed, address, refreshBalance])

	return {
		address,
		isConnected: !!address,
		isConnecting,
		balance,
		provider,
		connect,
		disconnect,
		refreshBalance,
		error,
	}
}


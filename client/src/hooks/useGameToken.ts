import { useState, useEffect, useCallback } from 'react'
import { Contract, formatEther, parseEther } from 'ethers'
import { useOneWallet } from './useOneWallet'
import { config } from '../lib/config'
import { toast } from 'sonner'

// GameToken ABI (minimal for MVP)
const GAME_TOKEN_ABI = [
	'function balanceOf(address owner) view returns (uint256)',
	'function transfer(address to, uint256 amount) returns (bool)',
	'function approve(address spender, uint256 amount) returns (bool)',
	'function allowance(address owner, address spender) view returns (uint256)',
	'function decimals() view returns (uint8)',
	'function symbol() view returns (string)',
	'function name() view returns (string)',
]

interface UseGameTokenReturn {
	balance: string | null
	formattedBalance: string | null
	symbol: string | null
	isLoading: boolean
	error: string | null
	refreshBalance: () => Promise<void>
	approve: (spender: string, amount: string) => Promise<void>
}

export function useGameToken(): UseGameTokenReturn {
	const { address, provider, isConnected } = useOneWallet()
	const [balance, setBalance] = useState<string | null>(null)
	const [formattedBalance, setFormattedBalance] = useState<string | null>(null)
	const [symbol, setSymbol] = useState<string | null>(null)
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const gameTokenAddress = config.contracts.gameToken
	const isDemoMode = config.demo.enabled

	// Get contract instance
	const getContract = useCallback((): Contract | null => {
		if (!provider || !gameTokenAddress) {
			return null
		}

		try {
			return new Contract(gameTokenAddress, GAME_TOKEN_ABI, provider)
		} catch (err) {
			console.error('Failed to create contract instance:', err)
			return null
		}
	}, [provider, gameTokenAddress])

	// Load balance
	const loadBalance = useCallback(async () => {
		if (!isConnected || !address) {
			setBalance(null)
			setFormattedBalance(null)
			return
		}

		if (isDemoMode) {
			setBalance('1000000000000000000000') // 1000 tokens
			setFormattedBalance('1000.0')
			setSymbol('GFT')
			return
		}

		if (!gameTokenAddress) {
			setBalance(null)
			setFormattedBalance(null)
			return
		}

		setIsLoading(true)
		setError(null)

		try {
			const contract = getContract()
			if (!contract) {
				throw new Error('Failed to get contract instance')
			}

			const [bal, sym] = await Promise.all([
				contract.balanceOf(address),
				contract.symbol(),
			])

			setBalance(bal.toString())
			setFormattedBalance(formatEther(bal))
			setSymbol(sym)
		} catch (err: any) {
			console.error('Failed to load token balance:', err)
			setError(err.message || 'Failed to load balance')
			setBalance(null)
			setFormattedBalance(null)
		} finally {
			setIsLoading(false)
		}
	}, [isConnected, address, gameTokenAddress, getContract, isDemoMode])

	// Refresh balance
	const refreshBalance = useCallback(async () => {
		await loadBalance()
	}, [loadBalance])

	// Approve tokens
	const approve = useCallback(
		async (spender: string, amount: string) => {
			if (!isConnected || !address || !provider) {
				throw new Error('Wallet not connected')
			}

			if (isDemoMode) {
				toast.success('Tokens approved successfully!')
				return
			}

			if (!gameTokenAddress) {
				throw new Error('Game token address not configured')
			}

			try {
				const contract = getContract()
				if (!contract) {
					throw new Error('Failed to get contract instance')
				}

				const signer = await provider.getSigner()
				const contractWithSigner = contract.connect(signer)

				const amountWei = parseEther(amount)
				const tx = await contractWithSigner.approve(spender, amountWei)
				toast.info('Transaction sent. Please confirm in OneWallet...')

				await tx.wait()
				toast.success('Tokens approved successfully!')
			} catch (err: any) {
				console.error('Failed to approve tokens:', err)
				if (err.code !== 4001) {
					// User rejection
					toast.error(err.message || 'Failed to approve tokens')
				}
				throw err
			}
		},
		[isConnected, address, provider, gameTokenAddress, getContract, isDemoMode]
	)

	// Load balance when address or connection changes
	useEffect(() => {
		loadBalance()
	}, [loadBalance])

	return {
		balance,
		formattedBalance,
		symbol,
		isLoading,
		error,
		refreshBalance,
		approve,
	}
}


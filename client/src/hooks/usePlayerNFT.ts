import { useState, useEffect, useCallback } from 'react'
import { Contract } from 'ethers'
import { useOneWallet } from './useOneWallet'
import { config } from '../lib/config'
import { toast } from 'sonner'

// PlayerNFT ABI (minimal for MVP)
const PLAYER_NFT_ABI = [
	'function balanceOf(address owner) view returns (uint256)',
	'function totalSupply() view returns (uint256)',
	'function mintPlayer(address to, string memory name, string memory position, string memory tokenURI) returns (uint256)',
	'function tokenURI(uint256 tokenId) view returns (string)',
]

interface UsePlayerNFTReturn {
	nftCount: number | null
	totalSupply: number | null
	isLoading: boolean
	isMinting: boolean
	error: string | null
	mintPlayer: (name: string, position: string, tokenURI?: string) => Promise<void>
	refreshCount: () => Promise<void>
}

export function usePlayerNFT(): UsePlayerNFTReturn {
	const { address, provider, isConnected } = useOneWallet()
	const [nftCount, setNftCount] = useState<number | null>(null)
	const [totalSupply, setTotalSupply] = useState<number | null>(null)
	const [isLoading, setIsLoading] = useState(false)
	const [isMinting, setIsMinting] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const playerNFTAddress = config.contracts.playerNFT
	const isDemoMode = config.demo.enabled

	// Get contract instance
	const getContract = useCallback((): Contract | null => {
		if (!provider || !playerNFTAddress) {
			return null
		}

		try {
			return new Contract(playerNFTAddress, PLAYER_NFT_ABI, provider)
		} catch (err) {
			console.error('Failed to create contract instance:', err)
			return null
		}
	}, [provider, playerNFTAddress])

	// Load NFT count
	const loadCount = useCallback(async () => {
		if (!isConnected || !address) {
			setNftCount(null)
			setTotalSupply(null)
			return
		}

		if (isDemoMode) {
			setNftCount(2)
			setTotalSupply(150)
			return
		}

		if (!playerNFTAddress) {
			setNftCount(null)
			setTotalSupply(null)
			return
		}

		setIsLoading(true)
		setError(null)

		try {
			const contract = getContract()
			if (!contract) {
				throw new Error('Failed to get contract instance')
			}

			const [count, total] = await Promise.all([
				contract.balanceOf(address),
				contract.totalSupply(),
			])

			setNftCount(Number(count))
			setTotalSupply(Number(total))
		} catch (err: any) {
			console.error('Failed to load NFT count:', err)
			setError(err.message || 'Failed to load NFT count')
			setNftCount(null)
			setTotalSupply(null)
		} finally {
			setIsLoading(false)
		}
	}, [isConnected, address, playerNFTAddress, getContract, isDemoMode])

	// Refresh count
	const refreshCount = useCallback(async () => {
		await loadCount()
	}, [loadCount])

	// Mint player NFT
	const mintPlayer = useCallback(
		async (name: string, position: string, tokenURI: string = '') => {
			if (!isConnected || !address || !provider) {
				throw new Error('Wallet not connected')
			}

			if (!name || !position) {
				throw new Error('Name and position are required')
			}

			if (isDemoMode) {
				setIsMinting(true)
				setError(null)
				
				await new Promise(resolve => setTimeout(resolve, 1500))
				
				toast.success(`Player NFT "${name}" minted successfully!`)
				setNftCount(prev => (prev || 0) + 1)
				setTotalSupply(prev => (prev || 0) + 1)
				setIsMinting(false)
				return
			}

			if (!playerNFTAddress) {
				throw new Error('Player NFT address not configured')
			}

			setIsMinting(true)
			setError(null)

			try {
				const contract = getContract()
				if (!contract) {
					throw new Error('Failed to get contract instance')
				}

				const signer = await provider.getSigner()
				const contractWithSigner = contract.connect(signer)

				// Use default tokenURI if not provided
				const defaultTokenURI = `https://api.gamefi.example/player/${name.toLowerCase().replace(/\s+/g, '-')}`

				const tx = await contractWithSigner.mintPlayer(
					address,
					name,
					position,
					tokenURI || defaultTokenURI
				)
				toast.info('Transaction sent. Please confirm in OneWallet...')

				const receipt = await tx.wait()
				toast.success('Player NFT minted successfully!')

				// Refresh count after minting
				await loadCount()
			} catch (err: any) {
				console.error('Failed to mint player NFT:', err)
				if (err.code !== 4001) {
					// User rejection
					toast.error(err.message || 'Failed to mint player NFT')
				}
				throw err
			} finally {
				setIsMinting(false)
			}
		},
		[isConnected, address, provider, playerNFTAddress, getContract, loadCount, isDemoMode]
	)

	// Load count when address or connection changes
	useEffect(() => {
		loadCount()
	}, [loadCount])

	return {
		nftCount,
		totalSupply,
		isLoading,
		isMinting,
		error,
		mintPlayer,
		refreshCount,
	}
}


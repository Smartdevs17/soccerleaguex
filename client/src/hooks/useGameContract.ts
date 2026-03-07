import { useState, useCallback } from 'react'
import { Contract, parseEther } from 'ethers'
import { useOneWallet } from './useOneWallet'
import { useGameToken } from './useGameToken'
import { config } from '../lib/config'
import { toast } from 'sonner'

// GameContract ABI (minimal for MVP)
const GAME_CONTRACT_ABI = [
	'function joinMatch(uint256 matchId, uint256 entryFee)',
	'function claimReward(uint256 matchId)',
	'function hasJoinedMatch(uint256 matchId, address user) view returns (bool)',
	'function hasClaimedReward(uint256 matchId, address user) view returns (bool)',
	'function getMatchParticipants(uint256 matchId) view returns (address[])',
]

// GameToken ABI for allowance check
const GAME_TOKEN_ABI = [
	'function allowance(address owner, address spender) view returns (uint256)',
	'function approve(address spender, uint256 amount) returns (bool)',
]

interface UseGameContractReturn {
	isJoining: boolean
	isClaiming: boolean
	error: string | null
	joinMatch: (matchId: number, entryFee: string) => Promise<void>
	claimReward: (matchId: number) => Promise<void>
	checkJoined: (matchId: number) => Promise<boolean>
	checkClaimed: (matchId: number) => Promise<boolean>
}

export function useGameContract(): UseGameContractReturn {
	const { address, provider, isConnected } = useOneWallet()
	const { approve } = useGameToken()
	const [isJoining, setIsJoining] = useState(false)
	const [isClaiming, setIsClaiming] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const gameContractAddress = config.contracts.gameContract
	const gameTokenAddress = config.contracts.gameToken
	const isDemoMode = config.demo.enabled

	// Get contract instance
	const getContract = useCallback((): Contract | null => {
		if (!provider || !gameContractAddress) {
			return null
		}

		try {
			return new Contract(gameContractAddress, GAME_CONTRACT_ABI, provider)
		} catch (err) {
			console.error('Failed to create contract instance:', err)
			return null
		}
	}, [provider, gameContractAddress])

	// Check if user has joined a match
	const checkJoined = useCallback(
		async (matchId: number): Promise<boolean> => {
			if (!isConnected || !address || !gameContractAddress) {
				return false
			}

			try {
				const contract = getContract()
				if (!contract) {
					return false
				}

				const hasJoined = await contract.hasJoinedMatch(matchId, address)
				return hasJoined
			} catch (err) {
				console.error('Failed to check joined status:', err)
				return false
			}
		},
		[isConnected, address, gameContractAddress, getContract]
	)

	// Check if user has claimed reward
	const checkClaimed = useCallback(
		async (matchId: number): Promise<boolean> => {
			if (!isConnected || !address || !gameContractAddress) {
				return false
			}

			try {
				const contract = getContract()
				if (!contract) {
					return false
				}

				const hasClaimed = await contract.hasClaimedReward(matchId, address)
				return hasClaimed
			} catch (err) {
				console.error('Failed to check claimed status:', err)
				return false
			}
		},
		[isConnected, address, gameContractAddress, getContract]
	)

	// Join match
	const joinMatch = useCallback(
		async (matchId: number, entryFee: string) => {
			if (!isConnected || !address || !provider) {
				throw new Error('Wallet not connected')
			}

			if (!entryFee || parseFloat(entryFee) <= 0) {
				throw new Error('Entry fee must be greater than 0')
			}

			if (isDemoMode) {
				setIsJoining(true)
				setError(null)
				
				await new Promise(resolve => setTimeout(resolve, 1500))
				
				toast.success(`Successfully joined match ${matchId}!`)
				setIsJoining(false)
				return
			}

			if (!gameContractAddress || !gameTokenAddress) {
				throw new Error('Contract addresses not configured')
			}

			setIsJoining(true)
			setError(null)

			try {
				if (!provider || !address) {
					throw new Error('Provider or address not available')
				}

				const entryFeeWei = parseEther(entryFee)

				// Check and approve tokens if needed
				const tokenContract = new Contract(gameTokenAddress, GAME_TOKEN_ABI, provider)
				const allowance = await tokenContract.allowance(address, gameContractAddress)

				if (allowance < entryFeeWei) {
					toast.info('Approving tokens...')
					await approve(gameContractAddress, entryFee)
					toast.success('Tokens approved!')
				}

				const contract = getContract()
				if (!contract) {
					throw new Error('Failed to get contract instance')
				}

				const signer = await provider.getSigner()
				const contractWithSigner = contract.connect(signer)

				const tx = await contractWithSigner.joinMatch(matchId, entryFeeWei)
				toast.info('Transaction sent. Please confirm in OneWallet...')

				await tx.wait()
				toast.success('Successfully joined match!')
			} catch (err: any) {
				console.error('Failed to join match:', err)
				if (err.code !== 4001) {
					// User rejection
					toast.error(err.message || 'Failed to join match')
				}
				throw err
			} finally {
				setIsJoining(false)
			}
		},
		[isConnected, address, provider, gameContractAddress, gameTokenAddress, getContract, approve, isDemoMode]
	)

	// Claim reward
	const claimReward = useCallback(
		async (matchId: number) => {
			if (!isConnected || !address || !provider) {
				throw new Error('Wallet not connected')
			}

			if (isDemoMode) {
				setIsClaiming(true)
				setError(null)
				
				await new Promise(resolve => setTimeout(resolve, 1500))
				
				toast.success(`Reward claimed successfully!`)
				setIsClaiming(false)
				return
			}

			if (!gameContractAddress) {
				throw new Error('Game contract address not configured')
			}

			setIsClaiming(true)
			setError(null)

			try {
				const contract = getContract()
				if (!contract) {
					throw new Error('Failed to get contract instance')
				}

				const signer = await provider.getSigner()
				const contractWithSigner = contract.connect(signer)

				const tx = await contractWithSigner.claimReward(matchId)
				toast.info('Transaction sent. Please confirm in OneWallet...')

				await tx.wait()
				toast.success('Reward claimed successfully!')
			} catch (err: any) {
				console.error('Failed to claim reward:', err)
				if (err.code !== 4001) {
					// User rejection
					toast.error(err.message || 'Failed to claim reward')
				}
				throw err
			} finally {
				setIsClaiming(false)
			}
		},
		[isConnected, address, provider, gameContractAddress, getContract, isDemoMode]
	)

	return {
		isJoining,
		isClaiming,
		error,
		joinMatch,
		claimReward,
		checkJoined,
		checkClaimed,
	}
}


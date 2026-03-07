import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Navbar from '@/components/Navbar'
import { useAccount } from 'wagmi'
import { useOneWallet } from '@/hooks/useOneWallet'
import { useGameToken } from '@/hooks/useGameToken'
import { usePlayerNFT } from '@/hooks/usePlayerNFT'
import { useGameContract } from '@/hooks/useGameContract'
import { Loader2, Coins, Users, Trophy, Gift, TrendingUp, History, Award, Zap, BarChart3, Star, Wallet } from 'lucide-react'
import { toast } from 'sonner'

export default function GameFiDashboard() {
	const { address: wagmiAddress, isConnected: wagmiConnected } = useAccount()
	const { address: oneWalletAddress, isConnected: oneWalletConnected } = useOneWallet()
	
	// Use wagmi for UI consistency, but keep OneWallet for GameFi features
	const address = wagmiAddress || oneWalletAddress
	const isConnected = wagmiConnected || oneWalletConnected
	const { formattedBalance, symbol, refreshBalance } = useGameToken()
	const { nftCount, isMinting, mintPlayer } = usePlayerNFT()
	const { isJoining, isClaiming, joinMatch, claimReward } = useGameContract()

	const [playerName, setPlayerName] = useState('')
	const [playerPosition, setPlayerPosition] = useState('Forward')
	const [selectedMatchId, setSelectedMatchId] = useState<string>('')
	const [entryFee, setEntryFee] = useState('10')
	const [stakeAmount, setStakeAmount] = useState('100')
	const [isStaking, setIsStaking] = useState(false)
	const [stakedAmount, setStakedAmount] = useState('0')

	// Helper function to format addresses
	const formatAddress = (addr: string | undefined) => {
		if (!addr) return 'Not connected'
		if (addr.length <= 10) return addr
		return `${addr.slice(0, 6)}...${addr.slice(-4)}`
	}

	// Helper function to format full address with copy button
	const formatFullAddress = (addr: string | undefined) => {
		if (!addr) return 'Not connected'
		return `${addr.slice(0, 10)}...${addr.slice(-8)}`
	}

	// Get current date and calculate past dates
	const today = new Date()
	const formatDate = (daysAgo: number) => {
		const date = new Date(today)
		date.setDate(date.getDate() - daysAgo)
		return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
	}

	// Available matches to join (dummy data)
	const availableMatches = [
		{ id: '2847', entryFee: '25', players: 1, maxPlayers: 2, prize: '50', timeLeft: '2h 15m' },
		{ id: '2831', entryFee: '30', players: 1, maxPlayers: 2, prize: '60', timeLeft: '5h 30m' },
		{ id: '2815', entryFee: '20', players: 1, maxPlayers: 2, prize: '40', timeLeft: '1d 2h' },
		{ id: '2798', entryFee: '35', players: 1, maxPlayers: 2, prize: '70', timeLeft: '3h 45m' },
	]

	// Matches where user can claim rewards
	const claimableMatches = [
		{ id: '2847', entryFee: '25', reward: '52.5', status: 'Won', date: formatDate(2) },
		{ id: '2815', entryFee: '20', reward: '42', status: 'Won', date: formatDate(7) },
		{ id: '2798', entryFee: '35', reward: '73.5', status: 'Won', date: formatDate(10) },
	]

	// Realistic dummy data for GameFi features
	const playerNFTs = [
		{ 
			id: 1, 
			name: 'Lionel Messi', 
			position: 'Forward', 
			level: 8, 
			xp: 2847, 
			wins: 23, 
			rarity: 'Legendary',
			image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Messi'
		},
		{ 
			id: 2, 
			name: 'Cristiano Ronaldo', 
			position: 'Forward', 
			level: 7, 
			xp: 2156, 
			wins: 18, 
			rarity: 'Epic',
			image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ronaldo'
		},
		{ 
			id: 3, 
			name: 'Kevin De Bruyne', 
			position: 'Midfielder', 
			level: 6, 
			xp: 1890, 
			wins: 15, 
			rarity: 'Rare',
			image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DeBruyne'
		},
	]

	const matchHistory = [
		{ id: 1, matchId: 2847, entryFee: '25', reward: '52.5', status: 'Won', date: formatDate(2), opponent: '0x8a3f...c2d1' },
		{ id: 2, matchId: 2831, entryFee: '30', reward: '0', status: 'Lost', date: formatDate(5), opponent: '0x5b2e...9f4a' },
		{ id: 3, matchId: 2815, entryFee: '20', reward: '42', status: 'Won', date: formatDate(7), opponent: '0x3c7d...a8b2' },
		{ id: 4, matchId: 2798, entryFee: '35', reward: '73.5', status: 'Won', date: formatDate(10), opponent: '0x9e1f...6c3d' },
		{ id: 5, matchId: 2782, entryFee: '15', reward: '0', status: 'Lost', date: formatDate(12), opponent: '0x2a4b...7e9c' },
	]

	const rewardsHistory = [
		{ id: 1, amount: '52.5', matchId: 2847, date: formatDate(2), type: 'Match Win', txHash: '0x4a8b...2c3d' },
		{ id: 2, amount: '42', matchId: 2815, date: formatDate(7), type: 'Match Win', txHash: '0x7f2e...9a1b' },
		{ id: 3, amount: '73.5', matchId: 2798, date: formatDate(10), type: 'Match Win', txHash: '0x3c5d...8e7f' },
		{ id: 4, amount: '15', matchId: 2775, date: formatDate(14), type: 'Daily Bonus', txHash: '0x9a2b...4c5d' },
		{ id: 5, amount: '25', matchId: 2761, date: formatDate(18), type: 'Weekly Reward', txHash: '0x1e3f...6a7b' },
	]

	// Generate realistic leaderboard addresses
	const generateLeaderboardAddress = (seed: number) => {
		const prefixes = ['0x8a3f', '0x5b2e', '0x3c7d', '0x9e1f', '0x2a4b', '0x7c8d', '0x4e5f', '0x1a2b']
		const suffixes = ['c2d1', '9f4a', 'a8b2', '6c3d', '7e9c', '3d4e', '5f6a', '8b9c']
		return `${prefixes[seed % prefixes.length]}...${suffixes[seed % suffixes.length]}`
	}

	const leaderboard = [
		{ rank: 1, address: generateLeaderboardAddress(1), totalEarnings: '2,847', wins: 67, level: 12, winRate: '78.2%' },
		{ rank: 2, address: generateLeaderboardAddress(2), totalEarnings: '2,156', wins: 54, level: 11, winRate: '72.0%' },
		{ rank: 3, address: address ? formatAddress(address) : generateLeaderboardAddress(3), totalEarnings: '1,890', wins: 45, level: 10, winRate: '68.2%' },
		{ rank: 4, address: generateLeaderboardAddress(4), totalEarnings: '1,524', wins: 38, level: 9, winRate: '65.5%' },
		{ rank: 5, address: generateLeaderboardAddress(5), totalEarnings: '1,247', wins: 32, level: 8, winRate: '62.3%' },
	]

	const playerStats = {
		level: 10,
		xp: 2847,
		xpToNextLevel: 3153,
		totalEarnings: '1,890',
		totalWins: 45,
		totalMatches: 66,
		winRate: '68.2%',
		averageReward: '28.64',
		streak: 3,
	}

	const handleMintPlayer = async () => {
		if (!playerName.trim()) {
			toast.error('Please enter a player name')
			return
		}

		try {
			await mintPlayer(playerName, playerPosition)
			setPlayerName('')
		} catch {
			// Error already handled in hook
		}
	}

	const handleJoinMatch = async (matchIdToJoin?: string) => {
		const matchId = matchIdToJoin || selectedMatchId
		if (!matchId || !entryFee) {
			toast.error('Please select a match and enter entry fee')
			return
		}

		try {
			await joinMatch(parseInt(matchId), entryFee)
			await refreshBalance()
			setSelectedMatchId('')
			toast.success(`Successfully joined match #${matchId}!`)
		} catch {
			// Error already handled in hook
		}
	}

	const handleClaimReward = async (matchIdToClaim?: string) => {
		const matchId = matchIdToClaim || selectedMatchId
		if (!matchId) {
			toast.error('Please select a match to claim reward')
			return
		}

		try {
			await claimReward(parseInt(matchId))
			await refreshBalance()
			setSelectedMatchId('')
			toast.success(`Successfully claimed reward for match #${matchId}!`)
		} catch {
			// Error already handled in hook
		}
	}

	const handleStake = async () => {
		if (!stakeAmount || parseFloat(stakeAmount) <= 0) {
			toast.error('Please enter a valid stake amount')
			return
		}

		setIsStaking(true)
		// Simulate staking transaction
		setTimeout(() => {
			setStakedAmount((prev) => (parseFloat(prev) + parseFloat(stakeAmount)).toString())
			setIsStaking(false)
			toast.success(`Successfully staked ${stakeAmount} GFT!`)
			setStakeAmount('100')
		}, 2000)
	}

	return (
		<div className="min-h-screen bg-background">
			<Navbar />

			<main className="container mx-auto px-4 py-8">
				{/* Hero Section */}
				<div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-accent to-primary p-8 mb-8 shadow-glow">
					<div className="relative z-10">
						<h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
							GameFi Dashboard
						</h1>
						<p className="text-lg text-white/90 mb-6 max-w-2xl">
							Mint player NFTs, join matches, stake tokens, and earn rewards in the ultimate GameFi experience!
						</p>

						{/* Wallet connection status - matching Dashboard style */}
						{!isConnected && (
							<div className="mb-6 p-4 bg-red-500/20 rounded-lg border border-red-500/30">
								<div className="flex items-center gap-2">
									<Wallet className="w-4 h-4 text-red-400" />
									<span className="text-sm font-medium text-red-400">Wallet Not Connected</span>
								</div>
								<p className="text-sm text-red-300 mt-1">
									Please connect your wallet to participate in GameFi features
								</p>
							</div>
						)}
					</div>
				</div>

				{/* Stats Overview */}
				{isConnected && (
					<div className="grid gap-4 md:grid-cols-4 mb-6">
						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-muted-foreground">Token Balance</p>
										<p className="text-2xl font-bold">
											{formattedBalance ? `${parseFloat(formattedBalance).toFixed(2)}` : '0.00'} {symbol || 'GFT'}
										</p>
									</div>
									<Coins className="h-8 w-8 text-primary" />
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-muted-foreground">Player NFTs</p>
										<p className="text-2xl font-bold">{nftCount !== null ? nftCount : 0}</p>
									</div>
									<Users className="h-8 w-8 text-primary" />
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-muted-foreground">Total Earnings</p>
										<p className="text-2xl font-bold">{playerStats.totalEarnings} GFT</p>
									</div>
									<TrendingUp className="h-8 w-8 text-success" />
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-muted-foreground">Win Rate</p>
										<p className="text-2xl font-bold">{playerStats.winRate}</p>
									</div>
									<Award className="h-8 w-8 text-accent" />
								</div>
							</CardContent>
						</Card>
					</div>
				)}

				<Tabs defaultValue="actions" className="w-full">
					<TabsList className="bg-card border border-border grid w-full grid-cols-5">
						<TabsTrigger value="actions">Actions</TabsTrigger>
						<TabsTrigger value="nfts">My NFTs</TabsTrigger>
						<TabsTrigger value="history">History</TabsTrigger>
						<TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
						<TabsTrigger value="stats">Stats</TabsTrigger>
					</TabsList>

					<TabsContent value="actions" className="space-y-6 mt-6">
						<div className="grid gap-6 md:grid-cols-2">
							{/* Player Stats Card */}
							{isConnected && (
								<Card>
									<CardHeader>
										<CardTitle>Player Profile</CardTitle>
										<CardDescription>Your GameFi statistics</CardDescription>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">Level</span>
											<Badge variant="secondary">Level {playerStats.level}</Badge>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">XP</span>
											<span className="font-semibold">{playerStats.xp.toLocaleString()}</span>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">Total Wins</span>
											<span className="font-semibold">{playerStats.totalWins}</span>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">Total Matches</span>
											<span className="font-semibold">{playerStats.totalMatches}</span>
										</div>
										{address && (
											<div className="pt-2 border-t">
												<p className="text-xs text-muted-foreground mb-1">Wallet Address</p>
												<div className="flex items-center gap-2">
													<p className="font-mono text-sm text-foreground">{formatFullAddress(address)}</p>
													<Button
														variant="ghost"
														size="sm"
														className="h-6 px-2 text-xs"
														onClick={() => {
															navigator.clipboard.writeText(address)
															toast.success('Address copied to clipboard!')
														}}
													>
														Copy
													</Button>
												</div>
											</div>
										)}
									</CardContent>
								</Card>
							)}

							{/* Mint Player NFT */}
							{isConnected && (
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Users className="h-5 w-5" />
											Mint Player NFT
										</CardTitle>
										<CardDescription>Create a new player card NFT</CardDescription>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="playerName">Player Name</Label>
											<Input
												id="playerName"
												placeholder="Enter player name"
												value={playerName}
												onChange={(e) => setPlayerName(e.target.value)}
												className="bg-card border-border"
											/>
										</div>
										<div className="space-y-2">
											<Label htmlFor="playerPosition">Position</Label>
											<select
												id="playerPosition"
												className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
												value={playerPosition}
												onChange={(e) => setPlayerPosition(e.target.value)}
											>
												<option value="Forward">Forward</option>
												<option value="Midfielder">Midfielder</option>
												<option value="Defender">Defender</option>
												<option value="Goalkeeper">Goalkeeper</option>
											</select>
										</div>
										<Button onClick={handleMintPlayer} disabled={isMinting || !playerName.trim()} className="w-full">
											{isMinting ? (
												<>
													<Loader2 className="mr-2 h-4 w-4 animate-spin" />
													Minting...
												</>
											) : (
												<>
													<Users className="mr-2 h-4 w-4" />
													Mint Player
												</>
											)}
										</Button>
									</CardContent>
								</Card>
							)}

							{/* Join Match */}
							{isConnected && (
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Trophy className="h-5 w-5" />
											Join Match
										</CardTitle>
										<CardDescription>Select a match to join and compete</CardDescription>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="space-y-2">
											<Label>Available Matches</Label>
											<div className="space-y-2 max-h-48 overflow-y-auto">
												{availableMatches.map((match) => (
													<div
														key={match.id}
														onClick={() => {
															setSelectedMatchId(match.id)
															setEntryFee(match.entryFee)
														}}
														className={`p-3 border rounded-lg cursor-pointer transition-colors ${
															selectedMatchId === match.id
																? 'border-primary bg-primary/10'
																: 'border-border hover:bg-card/50'
														}`}
													>
														<div className="flex items-center justify-between">
															<div>
																<p className="font-semibold">Match #{match.id}</p>
																<p className="text-xs text-muted-foreground">
																	{match.players}/{match.maxPlayers} players • Prize: {match.prize} GFT
																</p>
															</div>
															<div className="text-right">
																<p className="font-semibold text-primary">{match.entryFee} GFT</p>
																<p className="text-xs text-muted-foreground">{match.timeLeft} left</p>
															</div>
														</div>
													</div>
												))}
											</div>
										</div>
										{selectedMatchId && (
											<div className="p-3 bg-muted rounded-lg">
												<p className="text-sm text-muted-foreground mb-1">Selected Match</p>
												<p className="font-semibold">Match #{selectedMatchId} • Entry: {entryFee} GFT</p>
											</div>
										)}
										<Button 
											onClick={() => handleJoinMatch()} 
											disabled={isJoining || !selectedMatchId} 
											className="w-full"
										>
											{isJoining ? (
												<>
													<Loader2 className="mr-2 h-4 w-4 animate-spin" />
													Joining...
												</>
											) : (
												<>
													<Trophy className="mr-2 h-4 w-4" />
													Join Selected Match
												</>
											)}
										</Button>
									</CardContent>
								</Card>
							)}

							{/* Claim Reward */}
							{isConnected && (
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Gift className="h-5 w-5" />
											Claim Rewards
										</CardTitle>
										<CardDescription>Claim your reward tokens from completed matches</CardDescription>
									</CardHeader>
									<CardContent className="space-y-4">
										{claimableMatches.length > 0 ? (
											<>
												<div className="space-y-2">
													<Label>Available Rewards</Label>
													<div className="space-y-2 max-h-48 overflow-y-auto">
														{claimableMatches.map((match) => (
															<div
																key={match.id}
																className="p-3 border rounded-lg hover:bg-card/50 transition-colors"
															>
																<div className="flex items-center justify-between mb-2">
																	<div>
																		<p className="font-semibold">Match #{match.id}</p>
																		<p className="text-xs text-muted-foreground">{match.date}</p>
																	</div>
																	<div className="text-right">
																		<p className="font-semibold text-success">+{match.reward} GFT</p>
																		<Badge variant="default" className="text-xs mt-1">{match.status}</Badge>
																	</div>
																</div>
																<Button
																	size="sm"
																	className="w-full"
																	onClick={() => handleClaimReward(match.id)}
																	disabled={isClaiming}
																>
																	{isClaiming ? (
																		<>
																			<Loader2 className="mr-2 h-3 w-3 animate-spin" />
																			Claiming...
																		</>
																	) : (
																		<>
																			<Gift className="mr-2 h-3 w-3" />
																			Claim {match.reward} GFT
																		</>
																	)}
																</Button>
															</div>
														))}
													</div>
												</div>
											</>
										) : (
											<div className="text-center py-6 text-muted-foreground">
												<Gift className="h-8 w-8 mx-auto mb-2 opacity-50" />
												<p className="text-sm">No rewards available to claim</p>
												<p className="text-xs mt-1">Complete matches to earn rewards</p>
											</div>
										)}
									</CardContent>
								</Card>
							)}

							{/* Staking */}
							{isConnected && (
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Zap className="h-5 w-5" />
											Stake Tokens
										</CardTitle>
										<CardDescription>Stake tokens to earn passive rewards</CardDescription>
									</CardHeader>
									<CardContent className="space-y-4">
										{parseFloat(stakedAmount) > 0 && (
											<div className="p-3 bg-success/10 border border-success/30 rounded-lg">
												<div className="flex items-center justify-between mb-2">
													<span className="text-sm font-medium text-success">Currently Staked</span>
													<span className="font-semibold text-success">{stakedAmount} GFT</span>
												</div>
												<p className="text-xs text-muted-foreground">
													Earning ~{(parseFloat(stakedAmount) * 0.12 / 365).toFixed(4)} GFT/day
												</p>
											</div>
										)}
										<div className="space-y-2">
											<Label htmlFor="stakeAmount">Stake Amount ({symbol || 'GFT'})</Label>
											<Input
												id="stakeAmount"
												type="number"
												placeholder="100"
												value={stakeAmount}
												onChange={(e) => setStakeAmount(e.target.value)}
												className="bg-card border-border"
											/>
										</div>
										<div className="p-3 bg-muted rounded-lg">
											<div className="flex items-center justify-between mb-1">
												<p className="text-xs text-muted-foreground">APY</p>
												<p className="text-sm font-semibold text-success">12%</p>
											</div>
											<div className="flex items-center justify-between">
												<p className="text-xs text-muted-foreground">Estimated Annual Rewards</p>
												<p className="text-sm font-semibold">{(parseFloat(stakeAmount || '0') * 0.12).toFixed(2)} GFT</p>
											</div>
										</div>
										<Button 
											className="w-full" 
											onClick={handleStake}
											disabled={isStaking || !stakeAmount || parseFloat(stakeAmount) <= 0}
										>
											{isStaking ? (
												<>
													<Loader2 className="mr-2 h-4 w-4 animate-spin" />
													Staking...
												</>
											) : (
												<>
													<Zap className="mr-2 h-4 w-4" />
													Stake Tokens
												</>
											)}
										</Button>
									</CardContent>
								</Card>
							)}
						</div>
					</TabsContent>

					<TabsContent value="nfts" className="space-y-4 mt-6">
						{isConnected ? (
							<>
								<Card>
									<CardHeader>
										<CardTitle>My Player NFTs</CardTitle>
										<CardDescription>Your collection of player NFTs</CardDescription>
									</CardHeader>
									<CardContent>
										<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
											{playerNFTs.map((nft) => (
												<Card key={nft.id} className="overflow-hidden">
													<div className="h-32 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
														<div className="w-20 h-20 rounded-full bg-primary/30 flex items-center justify-center text-2xl font-bold">
															{nft.name.split(' ').map(n => n[0]).join('')}
														</div>
													</div>
													<CardContent className="pt-4">
														<div className="flex items-start justify-between mb-3">
															<div>
																<h3 className="font-bold text-lg">{nft.name}</h3>
																<p className="text-sm text-muted-foreground">{nft.position}</p>
															</div>
															<Badge variant={nft.rarity === 'Legendary' ? 'default' : nft.rarity === 'Epic' ? 'secondary' : 'outline'}>
																{nft.rarity}
															</Badge>
														</div>
														<div className="space-y-2 text-sm">
															<div className="flex justify-between">
																<span className="text-muted-foreground">Level</span>
																<span className="font-semibold">Level {nft.level}</span>
															</div>
															<div className="flex justify-between">
																<span className="text-muted-foreground">XP</span>
																<span className="font-semibold">{nft.xp.toLocaleString()}</span>
															</div>
															<div className="flex justify-between">
																<span className="text-muted-foreground">Wins</span>
																<span className="font-semibold text-success">{nft.wins}</span>
															</div>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									</CardContent>
								</Card>
							</>
						) : (
							<Card>
								<CardContent className="pt-6 text-center text-muted-foreground">
									Connect your wallet to view your NFTs
								</CardContent>
							</Card>
						)}
					</TabsContent>

					<TabsContent value="history" className="space-y-4 mt-6">
						{isConnected ? (
							<>
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<History className="h-5 w-5" />
											Match History
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											{matchHistory.map((match) => (
												<div key={match.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-card/50 transition-colors">
													<div className="flex-1">
														<div className="flex items-center gap-2 mb-1">
															<p className="font-semibold">Match #{match.matchId}</p>
															<Badge variant={match.status === 'Won' ? 'default' : 'destructive'} className="text-xs">
																{match.status}
															</Badge>
														</div>
														<p className="text-sm text-muted-foreground mb-1">{match.date}</p>
														<p className="text-xs text-muted-foreground">vs {match.opponent}</p>
													</div>
													<div className="text-right">
														<p className="text-sm text-muted-foreground">Entry Fee</p>
														<p className="font-semibold">{match.entryFee} GFT</p>
														<p className="text-sm text-muted-foreground mt-1">Reward</p>
														<p className={`font-semibold ${match.status === 'Won' ? 'text-success' : 'text-muted-foreground'}`}>
															{match.status === 'Won' ? '+' : ''}{match.reward} GFT
														</p>
													</div>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Gift className="h-5 w-5" />
											Rewards History
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											{rewardsHistory.map((reward) => (
												<div key={reward.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-card/50 transition-colors">
													<div className="flex-1">
														<div className="flex items-center gap-2 mb-1">
															<Gift className="h-4 w-4 text-primary" />
															<p className="font-semibold">{reward.type}</p>
														</div>
														<p className="text-sm text-muted-foreground mb-1">
															{reward.matchId ? `Match #${reward.matchId}` : 'Bonus'} • {reward.date}
														</p>
														<p className="font-mono text-xs text-muted-foreground">{formatAddress(reward.txHash)}</p>
													</div>
													<div className="text-right">
														<p className="font-semibold text-success text-lg">+{reward.amount} GFT</p>
													</div>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
							</>
						) : (
							<Card>
								<CardContent className="pt-6 text-center text-muted-foreground">
									Connect your wallet to view your history
								</CardContent>
							</Card>
						)}
					</TabsContent>

					<TabsContent value="leaderboard" className="space-y-4 mt-6">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Trophy className="h-5 w-5" />
									Top Players
								</CardTitle>
								<CardDescription>Ranked by total earnings</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									{leaderboard.map((player) => (
										<div
											key={player.rank}
											className={`flex items-center justify-between p-4 border rounded-lg ${
												player.address === address ? 'bg-primary/10 border-primary' : ''
											}`}
										>
											<div className="flex items-center gap-4">
												<div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20">
													{player.rank === 1 && <Trophy className="h-4 w-4 text-primary" />}
													{player.rank === 2 && <Award className="h-4 w-4 text-muted-foreground" />}
													{player.rank === 3 && <Award className="h-4 w-4 text-accent" />}
													{player.rank > 3 && <span className="text-sm font-bold">#{player.rank}</span>}
												</div>
												<div>
													<p className="font-semibold font-mono">{player.address}</p>
													<p className="text-xs text-muted-foreground">Level {player.level} • {player.wins} wins</p>
												</div>
											</div>
											<div className="text-right">
												<p className="font-bold text-primary text-lg">{player.totalEarnings} GFT</p>
												<p className="text-xs text-muted-foreground mt-1">{player.winRate} win rate</p>
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="stats" className="space-y-4 mt-6">
						{isConnected ? (
							<div className="grid gap-4 md:grid-cols-2">
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<BarChart3 className="h-5 w-5" />
											Performance Stats
										</CardTitle>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="flex justify-between items-center">
											<span className="text-muted-foreground">Total Matches</span>
											<span className="font-semibold text-lg">{playerStats.totalMatches}</span>
										</div>
										<div className="flex justify-between items-center">
											<span className="text-muted-foreground">Total Wins</span>
											<span className="font-semibold text-lg text-success">{playerStats.totalWins}</span>
										</div>
										<div className="flex justify-between items-center">
											<span className="text-muted-foreground">Win Rate</span>
											<span className="font-semibold text-lg">{playerStats.winRate}</span>
										</div>
										<div className="flex justify-between items-center">
											<span className="text-muted-foreground">Current Streak</span>
											<Badge variant="secondary" className="font-semibold">{playerStats.streak} wins</Badge>
										</div>
										<div className="flex justify-between items-center">
											<span className="text-muted-foreground">Avg Reward</span>
											<span className="font-semibold text-lg">{playerStats.averageReward} GFT</span>
										</div>
										<div className="pt-2 border-t">
											<div className="flex justify-between items-center mb-2">
												<span className="text-xs text-muted-foreground">XP Progress</span>
												<span className="text-xs text-muted-foreground">{playerStats.xp.toLocaleString()} / {playerStats.xpToNextLevel.toLocaleString()}</span>
											</div>
											<div className="w-full bg-muted rounded-full h-2">
												<div 
													className="bg-primary h-2 rounded-full transition-all"
													style={{ width: `${(playerStats.xp / playerStats.xpToNextLevel) * 100}%` }}
												/>
											</div>
										</div>
									</CardContent>
								</Card>
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Star className="h-5 w-5" />
											Achievements
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											<div className="flex items-center gap-3 p-3 border rounded-lg">
												<Trophy className="h-5 w-5 text-primary" />
												<div>
													<p className="font-semibold">First Win</p>
													<p className="text-xs text-muted-foreground">Win your first match</p>
												</div>
												<Badge className="ml-auto">Unlocked</Badge>
											</div>
											<div className="flex items-center gap-3 p-3 border rounded-lg">
												<Award className="h-5 w-5 text-primary" />
												<div>
													<p className="font-semibold">10 Wins</p>
													<p className="text-xs text-muted-foreground">Win 10 matches</p>
												</div>
												<Badge className="ml-auto">Unlocked</Badge>
											</div>
											<div className="flex items-center gap-3 p-3 border rounded-lg opacity-60">
												<Star className="h-5 w-5 text-muted-foreground" />
												<div>
													<p className="font-semibold">50 Wins</p>
													<p className="text-xs text-muted-foreground">Win 50 matches</p>
												</div>
												<Badge variant="outline" className="ml-auto">Locked</Badge>
											</div>
										</div>
									</CardContent>
								</Card>
							</div>
						) : (
							<Card>
								<CardContent className="pt-6 text-center text-muted-foreground">
									Connect your wallet to view your stats
								</CardContent>
							</Card>
						)}
					</TabsContent>
				</Tabs>

			</main>
		</div>
	)
}


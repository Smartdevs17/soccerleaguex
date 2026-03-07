import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useOneWallet } from '@/hooks/useOneWallet'
import { Loader2, Wallet, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function OneWalletConnect() {
	const { address, isConnected, isConnecting, balance, connect, disconnect, error } = useOneWallet()

	if (isConnected && address) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Wallet className="h-5 w-5" />
						Wallet Connected
					</CardTitle>
					<CardDescription>Your OneWallet is connected to OneChain</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div>
						<p className="text-sm font-medium text-muted-foreground">Address</p>
						<p className="font-mono text-sm break-all">{address}</p>
					</div>
					{balance && (
						<div>
							<p className="text-sm font-medium text-muted-foreground">Balance</p>
							<p className="text-lg font-semibold">{parseFloat(balance).toFixed(4)} ONE</p>
						</div>
					)}
					<Button onClick={disconnect} variant="outline" className="w-full">
						Disconnect Wallet
					</Button>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<Wallet className="h-5 w-5" />
					Connect OneWallet
				</CardTitle>
				<CardDescription>Connect your OneWallet to interact with the GameFi platform</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				{error && (
					<Alert variant="destructive">
						<AlertCircle className="h-4 w-4" />
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				)}
				<Button onClick={connect} disabled={isConnecting} className="w-full">
					{isConnecting ? (
						<>
							<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							Connecting...
						</>
					) : (
						<>
							<Wallet className="mr-2 h-4 w-4" />
							Connect OneWallet
						</>
					)}
				</Button>
				<p className="text-xs text-muted-foreground text-center">
					Make sure you have the OneWallet extension installed
				</p>
			</CardContent>
		</Card>
	)
}


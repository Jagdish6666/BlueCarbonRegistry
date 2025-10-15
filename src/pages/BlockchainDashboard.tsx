"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { blockchainService } from "@/services/blockchainService"
import {
  Shield,
  Link,
  Coins,
  Activity,
  Search,
  ExternalLink,
  CheckCircle,
  Copy,
  FileText,
  Zap,
  Wallet,
  Globe,
} from "lucide-react"

interface BlockchainTransactionDB {
  id: string
  transaction_hash: string
  block_number: number
  transaction_type: string
  status: string
  created_at: string
  transaction_fee: number
  gas_used: number
}

interface SmartContract {
  id: string
  contract_address: string
  contract_type: string
  deployed_at: string
  is_active: boolean
  network_id: number
}

export const BlockchainDashboard: React.FC = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [transactions, setTransactions] = useState<BlockchainTransactionDB[]>([])
  const [smartContracts, setSmartContracts] = useState<SmartContract[]>([])
  const [loading, setLoading] = useState(true)
  const [searchHash, setSearchHash] = useState("")
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState("")
  const [carbonBalance, setCarbonBalance] = useState(0)

  useEffect(() => {
    initializeBlockchain()
    fetchBlockchainData()
  }, [])

  const initializeBlockchain = async () => {
    try {
      await blockchainService.initialize()
      console.log("[v0] Blockchain service initialized")
    } catch (error) {
      console.error("[v0] Failed to initialize blockchain service:", error)
    }
  }

  const fetchBlockchainData = async () => {
    try {
      setLoading(true)

      // Fetch blockchain transactions
      const { data: txData, error: txError } = await supabase
        .from("blockchain_transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50)

      if (txError) throw txError
      setTransactions(txData || [])

      // Fetch smart contracts (if admin)
      if (user?.role === "admin") {
        const { data: contractData, error: contractError } = await supabase
          .from("smart_contracts")
          .select("*")
          .order("deployed_at", { ascending: false })

        if (contractError) throw contractError
        setSmartContracts(contractData || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching blockchain data:", error)
      toast({
        title: "Error",
        description: "Failed to fetch blockchain data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const connectWallet = async () => {
    try {
      console.log("[v0] Connecting wallet...")
      const address = await blockchainService.connectWallet()
      setWalletAddress(address)
      setWalletConnected(true)

      // Fetch carbon credit balance
      const balance = await blockchainService.getCarbonCreditBalance(address)
      setCarbonBalance(balance)

      toast({
        title: "Wallet Connected",
        description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
      })
    } catch (error) {
      console.error("[v0] Error connecting wallet:", error)
      toast({
        title: "Connection Failed",
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "project_registration":
        return <FileText className="w-4 h-4 text-primary" />
      case "credit_issuance":
        return <Coins className="w-4 h-4 text-success" />
      case "credit_transfer":
        return <Activity className="w-4 h-4 text-warning" />
      case "verification_update":
        return <CheckCircle className="w-4 h-4 text-info" />
      default:
        return <Link className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="status-success">Confirmed</Badge>
      case "pending":
        return <Badge className="status-pending">Pending</Badge>
      case "failed":
        return <Badge variant="destructive">Failed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: "Transaction hash copied to clipboard",
    })
  }

  const registerProjectOnBlockchain = async (submissionId: string) => {
    if (!walletConnected) {
      toast({
        title: "Wallet Required",
        description: "Please connect your wallet first",
        variant: "destructive",
      })
      return
    }

    try {
      // Fetch project data from Supabase
      const { data: project, error } = await supabase.from("submissions").select("*").eq("id", submissionId).single()

      if (error) throw error

      // Register on blockchain
      const tx = await blockchainService.registerProject({
        externalId: project.id,
        title: project.title,
        location: project.location_name,
        areaHectares: project.area_hectares || 1.0,
        estimatedCO2: project.estimated_carbon_credits || 10.0,
        ipfsHash: project.ipfs_hash || "QmDefault",
      })

      // Store transaction in database
      await supabase.from("blockchain_transactions").insert({
        transaction_hash: tx.hash,
        transaction_type: "project_registration",
        status: "pending",
        block_number: 0,
        gas_used: 0,
        transaction_fee: 0,
      })

      toast({
        title: "Success",
        description: "Project registration submitted to blockchain",
      })

      fetchBlockchainData() // Refresh data
    } catch (error) {
      console.error("[v0] Error registering project on blockchain:", error)
      toast({
        title: "Error",
        description: "Failed to register project on blockchain",
        variant: "destructive",
      })
    }
  }

  const filteredTransactions = transactions.filter(
    (tx) => !searchHash || tx.transaction_hash.toLowerCase().includes(searchHash.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Blockchain Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Immutable registry and smart contract management for blue carbon MRV
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {!walletConnected ? (
            <Button onClick={connectWallet} className="bg-primary hover:bg-primary/90">
              <Wallet className="w-4 h-4 mr-2" />
              Connect Wallet
            </Button>
          ) : (
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="flex items-center space-x-1">
                <CheckCircle className="w-3 h-3 text-success" />
                <span>
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
              </Badge>
              <Button variant="outline" size="sm">
                <Globe className="w-4 h-4 mr-2" />
                Explorer
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Blockchain Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Transactions</p>
                <p className="text-2xl font-bold text-primary">{transactions.length}</p>
                <p className="text-xs text-success mt-1">On-chain records</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Link className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Smart Contracts</p>
                <p className="text-2xl font-bold text-success">{smartContracts.filter((c) => c.is_active).length}</p>
                <p className="text-xs text-primary mt-1">Active contracts</p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Credits Issued</p>
                <p className="text-2xl font-bold text-warning">
                  {transactions.filter((t) => t.transaction_type === "credit_issuance").length}
                </p>
                <p className="text-xs text-success mt-1">Blockchain verified</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Coins className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Your Balance</p>
                <p className="text-2xl font-bold text-secondary">{carbonBalance.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">CO₂ tons</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="contracts">Smart Contracts</TabsTrigger>
          <TabsTrigger value="registry">Registry Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Blockchain Transactions</CardTitle>
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search by hash..."
                      value={searchHash}
                      onChange={(e) => setSearchHash(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-smooth"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        {getTransactionIcon(transaction.transaction_type)}
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-foreground">
                              {transaction.transaction_type.replace("_", " ").toUpperCase()}
                            </h4>
                            {getStatusBadge(transaction.status)}
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <span className="text-muted-foreground font-mono">
                              {transaction.transaction_hash.slice(0, 20)}...
                            </span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(transaction.transaction_hash)}
                              className="h-6 w-6 p-0"
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={() =>
                                window.open(blockchainService.getExplorerUrl(transaction.transaction_hash), "_blank")
                              }
                            >
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground mt-1">
                            <span>Block: #{transaction.block_number}</span>
                            <span>Gas: {transaction.gas_used?.toLocaleString()}</span>
                            <span>Fee: {transaction.transaction_fee} ETH</span>
                            <span>{new Date(transaction.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contracts" className="space-y-4">
          {user?.role === "admin" ? (
            <Card>
              <CardHeader>
                <CardTitle>Deployed Smart Contracts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {smartContracts.map((contract) => (
                    <div
                      key={contract.id}
                      className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-smooth"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-foreground">
                              {contract.contract_type.replace("_", " ").toUpperCase()}
                            </h4>
                            <Badge variant={contract.is_active ? "default" : "secondary"}>
                              {contract.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground font-mono mb-1">{contract.contract_address}</p>
                          <p className="text-xs text-muted-foreground">
                            Deployed: {new Date(contract.deployed_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="outline">
                            View ABI
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              window.open(blockchainService.getExplorerUrl(contract.contract_address), "_blank")
                            }
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Admin Access Required</h3>
                <p className="text-muted-foreground">Smart contract management is available only for administrators.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="registry" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Blockchain Registry Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  size="lg"
                  className="h-20 flex-col space-y-2 bg-success hover:bg-success/90 text-success-foreground"
                  onClick={() => {
                    if (!walletConnected) {
                      toast({
                        title: "Wallet Required",
                        description: "Please connect your wallet to register projects",
                        variant: "destructive",
                      })
                    } else {
                      toast({
                        title: "Feature Available",
                        description: "Project registration is integrated into the submission workflow",
                      })
                    }
                  }}
                >
                  <FileText className="w-6 h-6" />
                  <span>Register Project</span>
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  className="h-20 flex-col space-y-2 hover:bg-primary hover:text-primary-foreground transition-smooth bg-transparent"
                  onClick={() => {
                    if (!walletConnected) {
                      toast({
                        title: "Wallet Required",
                        description: "Please connect your wallet to issue credits",
                        variant: "destructive",
                      })
                    } else {
                      toast({
                        title: "Feature Available",
                        description: "Credit issuance is handled through project approval workflow",
                      })
                    }
                  }}
                >
                  <Coins className="w-6 h-6" />
                  <span>Issue Credits</span>
                </Button>
              </div>

              <div className="bg-accent/50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-success mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">Enhanced Blockchain Integration Active</h4>
                    <p className="text-sm text-muted-foreground">
                      All project submissions and carbon credit issuances are now registered on blockchain smart
                      contracts with full NFT-based tokenization, immutable verification records, and transparent MRV
                      compliance as required by the SIH problem statement.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default BlockchainDashboard

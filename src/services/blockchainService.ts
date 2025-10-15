import { ethers } from "ethers"

export interface BlockchainConfig {
  rpcUrl: string
  chainId: number
  contractAddresses: {
    carbonCreditToken: string
    projectRegistry: string
  }
}

export interface ProjectRegistration {
  externalId: string
  title: string
  location: string
  areaHectares: number
  estimatedCO2: number
  ipfsHash: string
}

export interface CarbonCreditIssuance {
  to: string
  projectId: string
  co2Amount: number
  verificationHash: string
  methodology: string
  expiryYears: number
}

export interface BlockchainTransaction {
  hash: string
  blockNumber: number
  gasUsed: string
  status: "pending" | "confirmed" | "failed"
  timestamp: number
}

export class BlockchainService {
  private static instance: BlockchainService
  private provider: ethers.providers.JsonRpcProvider | null = null
  private signer: ethers.Signer | null = null
  private config: BlockchainConfig

  // Smart contract ABIs (simplified for demo)
  private carbonCreditABI = [
    "function issueCredit(address to, string projectId, uint256 co2Amount, string verificationHash, string methodology, uint256 expiryYears) returns (uint256)",
    "function getCreditDetails(uint256 tokenId) view returns (tuple(string projectId, uint256 co2Amount, uint256 issuanceDate, uint256 expiryDate, string verificationHash, address issuer, bool isRetired, string methodology))",
    "function retireCredit(uint256 tokenId, string reason)",
    "function getTotalCO2Balance(address owner) view returns (uint256)",
    "function balanceOf(address owner) view returns (uint256)",
    "event CreditIssued(uint256 indexed tokenId, string indexed projectId, address indexed recipient, uint256 co2Amount, string verificationHash)",
  ]

  private projectRegistryABI = [
    "function registerProject(string externalId, string title, string location, uint256 areaHectares, uint256 estimatedCO2, string ipfsHash) returns (uint256)",
    "function updateProjectStatus(uint256 projectId, uint8 newStatus)",
    "function addVerification(uint256 projectId, string verificationHash, uint256 measuredCO2, string methodology)",
    "function getProject(uint256 projectId) view returns (tuple(uint256 id, string externalId, string title, string location, address submitter, uint256 areaHectares, uint256 estimatedCO2, uint256 submissionDate, uint256 approvalDate, uint8 status, string ipfsHash, address approvedBy, string[] verificationHashes))",
    "function getProjectByExternalId(string externalId) view returns (tuple(uint256 id, string externalId, string title, string location, address submitter, uint256 areaHectares, uint256 estimatedCO2, uint256 submissionDate, uint256 approvalDate, uint8 status, string ipfsHash, address approvedBy, string[] verificationHashes))",
    "event ProjectRegistered(uint256 indexed projectId, string indexed externalId, address indexed submitter, string title, string location)",
  ]

  constructor() {
    // Default configuration - in production, this would come from environment variables
    this.config = {
      rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || "https://polygon-mumbai.g.alchemy.com/v2/demo",
      chainId: 80001, // Mumbai testnet
      contractAddresses: {
        carbonCreditToken:
          process.env.NEXT_PUBLIC_CARBON_CREDIT_CONTRACT || "0x1234567890123456789012345678901234567890",
        projectRegistry:
          process.env.NEXT_PUBLIC_PROJECT_REGISTRY_CONTRACT || "0x0987654321098765432109876543210987654321",
      },
    }
  }

  static getInstance(): BlockchainService {
    if (!BlockchainService.instance) {
      BlockchainService.instance = new BlockchainService()
    }
    return BlockchainService.instance
  }

  async initialize(): Promise<void> {
    try {
      console.log("[v0] Initializing blockchain service")

      // Initialize provider
      this.provider = new ethers.providers.JsonRpcProvider(this.config.rpcUrl)

      // Check if MetaMask is available
      if (typeof window !== "undefined" && window.ethereum) {
        const web3Provider = new ethers.providers.Web3Provider(window.ethereum)
        this.signer = web3Provider.getSigner()
        console.log("[v0] MetaMask detected and connected")
      } else {
        console.log("[v0] MetaMask not detected, using read-only mode")
      }

      // Verify network
      const network = await this.provider.getNetwork()
      console.log("[v0] Connected to network:", network.name, "Chain ID:", network.chainId)
    } catch (error) {
      console.error("[v0] Error initializing blockchain service:", error)
      throw new Error("Failed to initialize blockchain connection")
    }
  }

  async connectWallet(): Promise<string> {
    if (typeof window === "undefined" || !window.ethereum) {
      throw new Error("MetaMask not detected")
    }

    try {
      // Request account access
      await window.ethereum.request({ method: "eth_requestAccounts" })

      const web3Provider = new ethers.providers.Web3Provider(window.ethereum)
      this.signer = web3Provider.getSigner()

      const address = await this.signer.getAddress()
      console.log("[v0] Wallet connected:", address)

      return address
    } catch (error) {
      console.error("[v0] Error connecting wallet:", error)
      throw new Error("Failed to connect wallet")
    }
  }

  async registerProject(projectData: ProjectRegistration): Promise<BlockchainTransaction> {
    if (!this.signer) {
      throw new Error("Wallet not connected")
    }

    try {
      console.log("[v0] Registering project on blockchain:", projectData.title)

      const contract = new ethers.Contract(
        this.config.contractAddresses.projectRegistry,
        this.projectRegistryABI,
        this.signer,
      )

      // Convert area to scaled integer (multiply by 100 for 2 decimal places)
      const scaledArea = Math.round(projectData.areaHectares * 100)
      const scaledCO2 = Math.round(projectData.estimatedCO2 * 1000)

      const tx = await contract.registerProject(
        projectData.externalId,
        projectData.title,
        projectData.location,
        scaledArea,
        scaledCO2,
        projectData.ipfsHash,
      )

      console.log("[v0] Project registration transaction sent:", tx.hash)

      return {
        hash: tx.hash,
        blockNumber: 0, // Will be updated when confirmed
        gasUsed: "0",
        status: "pending",
        timestamp: Date.now(),
      }
    } catch (error) {
      console.error("[v0] Error registering project:", error)
      throw new Error("Failed to register project on blockchain")
    }
  }

  async issueCarbonCredits(creditData: CarbonCreditIssuance): Promise<BlockchainTransaction> {
    if (!this.signer) {
      throw new Error("Wallet not connected")
    }

    try {
      console.log("[v0] Issuing carbon credits on blockchain")

      const contract = new ethers.Contract(
        this.config.contractAddresses.carbonCreditToken,
        this.carbonCreditABI,
        this.signer,
      )

      // Scale CO2 amount by 1000 for precision
      const scaledCO2 = Math.round(creditData.co2Amount * 1000)

      const tx = await contract.issueCredit(
        creditData.to,
        creditData.projectId,
        scaledCO2,
        creditData.verificationHash,
        creditData.methodology,
        creditData.expiryYears,
      )

      console.log("[v0] Carbon credit issuance transaction sent:", tx.hash)

      return {
        hash: tx.hash,
        blockNumber: 0,
        gasUsed: "0",
        status: "pending",
        timestamp: Date.now(),
      }
    } catch (error) {
      console.error("[v0] Error issuing carbon credits:", error)
      throw new Error("Failed to issue carbon credits on blockchain")
    }
  }

  async getProjectDetails(externalId: string): Promise<any> {
    if (!this.provider) {
      await this.initialize()
    }

    try {
      const contract = new ethers.Contract(
        this.config.contractAddresses.projectRegistry,
        this.projectRegistryABI,
        this.provider,
      )

      const project = await contract.getProjectByExternalId(externalId)

      return {
        id: project.id.toNumber(),
        externalId: project.externalId,
        title: project.title,
        location: project.location,
        submitter: project.submitter,
        areaHectares: project.areaHectares.toNumber() / 100, // Unscale
        estimatedCO2: project.estimatedCO2.toNumber() / 1000, // Unscale
        submissionDate: new Date(project.submissionDate.toNumber() * 1000),
        approvalDate: project.approvalDate.toNumber() > 0 ? new Date(project.approvalDate.toNumber() * 1000) : null,
        status: project.status,
        ipfsHash: project.ipfsHash,
        approvedBy: project.approvedBy,
        verificationHashes: project.verificationHashes,
      }
    } catch (error) {
      console.error("[v0] Error fetching project details:", error)
      throw new Error("Failed to fetch project details from blockchain")
    }
  }

  async getCarbonCreditBalance(address: string): Promise<number> {
    if (!this.provider) {
      await this.initialize()
    }

    try {
      const contract = new ethers.Contract(
        this.config.contractAddresses.carbonCreditToken,
        this.carbonCreditABI,
        this.provider,
      )

      const balance = await contract.getTotalCO2Balance(address)
      return balance.toNumber() / 1000 // Unscale
    } catch (error) {
      console.error("[v0] Error fetching carbon credit balance:", error)
      return 0
    }
  }

  async getTransactionStatus(txHash: string): Promise<BlockchainTransaction> {
    if (!this.provider) {
      await this.initialize()
    }

    try {
      const tx = await this.provider.getTransaction(txHash)
      const receipt = await this.provider.getTransactionReceipt(txHash)

      return {
        hash: txHash,
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed.toString() || "0",
        status: receipt ? (receipt.status === 1 ? "confirmed" : "failed") : "pending",
        timestamp: tx?.timestamp ? tx.timestamp * 1000 : Date.now(),
      }
    } catch (error) {
      console.error("[v0] Error fetching transaction status:", error)
      return {
        hash: txHash,
        blockNumber: 0,
        gasUsed: "0",
        status: "failed",
        timestamp: Date.now(),
      }
    }
  }

  async simulateTransaction(contractAddress: string, data: string): Promise<boolean> {
    if (!this.provider) {
      await this.initialize()
    }

    try {
      await this.provider.call({
        to: contractAddress,
        data: data,
      })
      return true
    } catch (error) {
      console.error("[v0] Transaction simulation failed:", error)
      return false
    }
  }

  getExplorerUrl(txHash: string): string {
    // Return appropriate explorer URL based on network
    if (this.config.chainId === 80001) {
      return `https://mumbai.polygonscan.com/tx/${txHash}`
    } else if (this.config.chainId === 137) {
      return `https://polygonscan.com/tx/${txHash}`
    }
    return `https://etherscan.io/tx/${txHash}`
  }

  async estimateGas(contractAddress: string, data: string): Promise<string> {
    if (!this.provider) {
      await this.initialize()
    }

    try {
      const gasEstimate = await this.provider.estimateGas({
        to: contractAddress,
        data: data,
      })
      return gasEstimate.toString()
    } catch (error) {
      console.error("[v0] Gas estimation failed:", error)
      return "21000" // Default gas limit
    }
  }
}

// Global instance
export const blockchainService = BlockchainService.getInstance()

// Type declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: any
  }
}

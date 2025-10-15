// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title CarbonCreditToken
 * @dev NFT-based carbon credit tokens for Blue Reef Spark MRV system
 * Each token represents verified carbon credits from mangrove restoration projects
 */
contract CarbonCreditToken is ERC721, ERC721URIStorage, Ownable, Pausable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIdCounter;

    struct CarbonCredit {
        string projectId;
        uint256 co2Amount; // CO2 equivalent in tons (scaled by 1000)
        uint256 issuanceDate;
        uint256 expiryDate;
        string verificationHash; // IPFS hash of verification documents
        address issuer;
        bool isRetired;
        string methodology; // VCS, Gold Standard, etc.
    }

    mapping(uint256 => CarbonCredit) public carbonCredits;
    mapping(string => uint256[]) public projectCredits; // projectId => tokenIds
    mapping(address => uint256) public totalCreditsIssued;
    mapping(address => uint256) public totalCreditsRetired;

    event CreditIssued(
        uint256 indexed tokenId,
        string indexed projectId,
        address indexed recipient,
        uint256 co2Amount,
        string verificationHash
    );

    event CreditRetired(
        uint256 indexed tokenId,
        address indexed owner,
        string reason
    );

    event CreditTransferred(
        uint256 indexed tokenId,
        address indexed from,
        address indexed to,
        uint256 co2Amount
    );

    constructor() ERC721("Blue Carbon Credit", "BCC") {}

    /**
     * @dev Issue new carbon credits for a verified project
     * @param to Address to receive the carbon credit token
     * @param projectId Unique identifier for the restoration project
     * @param co2Amount CO2 equivalent amount in tons (scaled by 1000)
     * @param verificationHash IPFS hash of verification documents
     * @param methodology Verification methodology used
     * @param expiryYears Number of years until credit expires
     */
    function issueCredit(
        address to,
        string memory projectId,
        uint256 co2Amount,
        string memory verificationHash,
        string memory methodology,
        uint256 expiryYears
    ) public onlyOwner whenNotPaused returns (uint256) {
        require(to != address(0), "Cannot issue to zero address");
        require(co2Amount > 0, "CO2 amount must be positive");
        require(bytes(projectId).length > 0, "Project ID required");
        require(bytes(verificationHash).length > 0, "Verification hash required");

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        // Create carbon credit metadata
        carbonCredits[tokenId] = CarbonCredit({
            projectId: projectId,
            co2Amount: co2Amount,
            issuanceDate: block.timestamp,
            expiryDate: block.timestamp + (expiryYears * 365 days),
            verificationHash: verificationHash,
            issuer: msg.sender,
            isRetired: false,
            methodology: methodology
        });

        // Track project credits
        projectCredits[projectId].push(tokenId);
        totalCreditsIssued[to] += co2Amount;

        // Mint the NFT
        _safeMint(to, tokenId);

        emit CreditIssued(tokenId, projectId, to, co2Amount, verificationHash);
        return tokenId;
    }

    /**
     * @dev Retire carbon credits (permanent removal from circulation)
     * @param tokenId Token ID to retire
     * @param reason Reason for retirement
     */
    function retireCredit(uint256 tokenId, string memory reason) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Not token owner");
        require(!carbonCredits[tokenId].isRetired, "Credit already retired");
        require(block.timestamp <= carbonCredits[tokenId].expiryDate, "Credit expired");

        carbonCredits[tokenId].isRetired = true;
        totalCreditsRetired[msg.sender] += carbonCredits[tokenId].co2Amount;

        emit CreditRetired(tokenId, msg.sender, reason);
    }

    /**
     * @dev Get carbon credit details
     * @param tokenId Token ID to query
     */
    function getCreditDetails(uint256 tokenId) public view returns (CarbonCredit memory) {
        require(_exists(tokenId), "Token does not exist");
        return carbonCredits[tokenId];
    }

    /**
     * @dev Get all credit token IDs for a project
     * @param projectId Project identifier
     */
    function getProjectCredits(string memory projectId) public view returns (uint256[] memory) {
        return projectCredits[projectId];
    }

    /**
     * @dev Check if a credit is valid (not retired and not expired)
     * @param tokenId Token ID to check
     */
    function isCreditValid(uint256 tokenId) public view returns (bool) {
        if (!_exists(tokenId)) return false;
        CarbonCredit memory credit = carbonCredits[tokenId];
        return !credit.isRetired && block.timestamp <= credit.expiryDate;
    }

    /**
     * @dev Get total CO2 amount for all credits owned by an address
     * @param owner Address to query
     */
    function getTotalCO2Balance(address owner) public view returns (uint256) {
        uint256 balance = balanceOf(owner);
        uint256 totalCO2 = 0;

        for (uint256 i = 0; i < balance; i++) {
            uint256 tokenId = tokenOfOwnerByIndex(owner, i);
            if (isCreditValid(tokenId)) {
                totalCO2 += carbonCredits[tokenId].co2Amount;
            }
        }

        return totalCO2;
    }

    /**
     * @dev Override transfer to emit custom event with CO2 amount
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override whenNotPaused {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);

        if (from != address(0) && to != address(0)) {
            emit CreditTransferred(tokenId, from, to, carbonCredits[tokenId].co2Amount);
        }
    }

    /**
     * @dev Pause contract (emergency use only)
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    // Required overrides
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}

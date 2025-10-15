// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title ProjectRegistry
 * @dev Registry for mangrove restoration projects with immutable record keeping
 */
contract ProjectRegistry is Ownable, Pausable {
    using Counters for Counters.Counter;

    Counters.Counter private _projectIdCounter;

    enum ProjectStatus { Submitted, UnderReview, Approved, Rejected, Active, Completed }

    struct Project {
        uint256 id;
        string externalId; // Reference to off-chain database
        string title;
        string location;
        address submitter;
        uint256 areaHectares; // Area in hectares (scaled by 100)
        uint256 estimatedCO2; // Estimated CO2 capture in tons (scaled by 1000)
        uint256 submissionDate;
        uint256 approvalDate;
        ProjectStatus status;
        string ipfsHash; // IPFS hash of project documents
        address approvedBy;
        string[] verificationHashes; // Array of verification document hashes
    }

    struct Verification {
        uint256 projectId;
        string verificationHash;
        uint256 measuredCO2; // Actual measured CO2 (scaled by 1000)
        uint256 verificationDate;
        address verifier;
        string methodology;
        bool isValid;
    }

    mapping(uint256 => Project) public projects;
    mapping(string => uint256) public externalIdToProjectId;
    mapping(address => uint256[]) public submitterProjects;
    mapping(uint256 => Verification[]) public projectVerifications;

    event ProjectRegistered(
        uint256 indexed projectId,
        string indexed externalId,
        address indexed submitter,
        string title,
        string location
    );

    event ProjectStatusUpdated(
        uint256 indexed projectId,
        ProjectStatus oldStatus,
        ProjectStatus newStatus,
        address updatedBy
    );

    event VerificationAdded(
        uint256 indexed projectId,
        string verificationHash,
        uint256 measuredCO2,
        address verifier
    );

    modifier projectExists(uint256 projectId) {
        require(projectId < _projectIdCounter.current(), "Project does not exist");
        _;
    }

    modifier onlySubmitterOrOwner(uint256 projectId) {
        require(
            projects[projectId].submitter == msg.sender || owner() == msg.sender,
            "Not authorized"
        );
        _;
    }

    /**
     * @dev Register a new restoration project
     */
    function registerProject(
        string memory externalId,
        string memory title,
        string memory location,
        uint256 areaHectares,
        uint256 estimatedCO2,
        string memory ipfsHash
    ) public whenNotPaused returns (uint256) {
        require(bytes(externalId).length > 0, "External ID required");
        require(bytes(title).length > 0, "Title required");
        require(bytes(location).length > 0, "Location required");
        require(areaHectares > 0, "Area must be positive");
        require(externalIdToProjectId[externalId] == 0, "External ID already exists");

        uint256 projectId = _projectIdCounter.current();
        _projectIdCounter.increment();

        projects[projectId] = Project({
            id: projectId,
            externalId: externalId,
            title: title,
            location: location,
            submitter: msg.sender,
            areaHectares: areaHectares,
            estimatedCO2: estimatedCO2,
            submissionDate: block.timestamp,
            approvalDate: 0,
            status: ProjectStatus.Submitted,
            ipfsHash: ipfsHash,
            approvedBy: address(0),
            verificationHashes: new string[](0)
        });

        externalIdToProjectId[externalId] = projectId;
        submitterProjects[msg.sender].push(projectId);

        emit ProjectRegistered(projectId, externalId, msg.sender, title, location);
        return projectId;
    }

    /**
     * @dev Update project status (admin only)
     */
    function updateProjectStatus(
        uint256 projectId,
        ProjectStatus newStatus
    ) public onlyOwner projectExists(projectId) {
        ProjectStatus oldStatus = projects[projectId].status;
        projects[projectId].status = newStatus;

        if (newStatus == ProjectStatus.Approved) {
            projects[projectId].approvalDate = block.timestamp;
            projects[projectId].approvedBy = msg.sender;
        }

        emit ProjectStatusUpdated(projectId, oldStatus, newStatus, msg.sender);
    }

    /**
     * @dev Add verification data for a project
     */
    function addVerification(
        uint256 projectId,
        string memory verificationHash,
        uint256 measuredCO2,
        string memory methodology
    ) public onlyOwner projectExists(projectId) {
        require(bytes(verificationHash).length > 0, "Verification hash required");
        require(measuredCO2 > 0, "Measured CO2 must be positive");

        Verification memory verification = Verification({
            projectId: projectId,
            verificationHash: verificationHash,
            measuredCO2: measuredCO2,
            verificationDate: block.timestamp,
            verifier: msg.sender,
            methodology: methodology,
            isValid: true
        });

        projectVerifications[projectId].push(verification);
        projects[projectId].verificationHashes.push(verificationHash);

        emit VerificationAdded(projectId, verificationHash, measuredCO2, msg.sender);
    }

    /**
     * @dev Get project details
     */
    function getProject(uint256 projectId) public view projectExists(projectId) returns (Project memory) {
        return projects[projectId];
    }

    /**
     * @dev Get project by external ID
     */
    function getProjectByExternalId(string memory externalId) public view returns (Project memory) {
        uint256 projectId = externalIdToProjectId[externalId];
        require(projectId > 0 || (projectId == 0 && keccak256(bytes(projects[0].externalId)) == keccak256(bytes(externalId))), "Project not found");
        return projects[projectId];
    }

    /**
     * @dev Get all projects submitted by an address
     */
    function getSubmitterProjects(address submitter) public view returns (uint256[] memory) {
        return submitterProjects[submitter];
    }

    /**
     * @dev Get all verifications for a project
     */
    function getProjectVerifications(uint256 projectId) public view projectExists(projectId) returns (Verification[] memory) {
        return projectVerifications[projectId];
    }

    /**
     * @dev Get total number of projects
     */
    function getTotalProjects() public view returns (uint256) {
        return _projectIdCounter.current();
    }

    /**
     * @dev Get projects by status
     */
    function getProjectsByStatus(ProjectStatus status) public view returns (uint256[] memory) {
        uint256 count = 0;
        uint256 totalProjects = _projectIdCounter.current();

        // Count projects with matching status
        for (uint256 i = 0; i < totalProjects; i++) {
            if (projects[i].status == status) {
                count++;
            }
        }

        // Create array with matching projects
        uint256[] memory result = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < totalProjects; i++) {
            if (projects[i].status == status) {
                result[index] = i;
                index++;
            }
        }

        return result;
    }

    /**
     * @dev Emergency pause
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause
     */
    function unpause() public onlyOwner {
        _unpause();
    }
}

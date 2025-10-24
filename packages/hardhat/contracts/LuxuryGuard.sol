// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title LuxuryGuardCertificate
 * @dev NFT certificate for authenticated luxury items with NFC binding
 * Simplified version without AI - users can self-authenticate for now
 */
contract LuxuryGuardCertificate is ERC721, Ownable {
    uint256 private _tokenIds;

    // Authentication status
    enum Status { Pending, Verified, Disputed, Revoked }

    struct Certificate {
        string brand;
        string itemType;
        string model;
        uint256 timestamp;
        bytes32 photoHash; // Hash of item photos
        bytes32 nfcChipId; // Unique NFC tag identifier
        uint8 confidenceScore; // Manual confidence (0-100)
        Status status;
        address authenticator; // User who created certificate
        string description; // Item description
    }

    // Token ID => Certificate data
    mapping(uint256 => Certificate) public certificates;
    
    // NFC Chip ID => Token ID (prevents duplicate tags)
    mapping(bytes32 => uint256) public nfcToToken;
    
    // Track authenticated items per user
    mapping(address => uint256[]) public userCertificates;

    // Events
    event CertificateMinted(uint256 indexed tokenId, address indexed owner, bytes32 nfcChipId);
    event CertificateDisputed(uint256 indexed tokenId, address indexed disputer);
    event CertificateRevoked(uint256 indexed tokenId);
    event NFCVerified(uint256 indexed tokenId, bytes32 nfcChipId);

    constructor() ERC721("LuxuryGuard Certificate", "LUXE") Ownable(msg.sender) {}

    /**
     * @dev Mint a new authentication certificate (simplified - anyone can mint)
     * @param brand Luxury brand name
     * @param itemType Type of item (bag, watch, shoes, etc)
     * @param model Specific model/style
     * @param photoHash Hash of authentication photos
     * @param nfcChipId Unique NFC chip identifier
     * @param confidenceScore Manual confidence score (0-100)
     * @param description Item description
     */
    function mintCertificate(
        string memory brand,
        string memory itemType,
        string memory model,
        bytes32 photoHash,
        bytes32 nfcChipId,
        uint8 confidenceScore,
        string memory description
    ) external returns (uint256) {
        require(bytes(brand).length > 0, "Brand required");
        require(bytes(itemType).length > 0, "Item type required");
        require(confidenceScore <= 100, "Invalid confidence score");
        require(nfcToToken[nfcChipId] == 0, "NFC chip already registered");
        require(photoHash != bytes32(0), "Invalid photo hash");

        _tokenIds++;
        uint256 newTokenId = _tokenIds;

        certificates[newTokenId] = Certificate({
            brand: brand,
            itemType: itemType,
            model: model,
            timestamp: block.timestamp,
            photoHash: photoHash,
            nfcChipId: nfcChipId,
            confidenceScore: confidenceScore,
            status: Status.Verified,
            authenticator: msg.sender,
            description: description
        });

        nfcToToken[nfcChipId] = newTokenId;
        userCertificates[msg.sender].push(newTokenId);

        _safeMint(msg.sender, newTokenId);

        emit CertificateMinted(newTokenId, msg.sender, nfcChipId);
        return newTokenId;
    }

    /**
     * @dev Verify NFC chip matches certificate
     * @param tokenId Certificate token ID
     * @param nfcChipId NFC chip ID to verify
     */
    function verifyNFC(uint256 tokenId, bytes32 nfcChipId) external view returns (bool) {
        require(_ownerOf(tokenId) != address(0), "Certificate does not exist");
        Certificate memory cert = certificates[tokenId];
        require(cert.status == Status.Verified, "Certificate not verified");
        
        return cert.nfcChipId == nfcChipId;
    }

    /**
     * @dev Dispute a certificate (buyer claims fake item)
     * @param tokenId Certificate to dispute
     */
    function disputeCertificate(uint256 tokenId) external {
        require(_ownerOf(tokenId) != address(0), "Certificate does not exist");
        Certificate storage cert = certificates[tokenId];
        require(cert.status == Status.Verified, "Already disputed/revoked");
        
        cert.status = Status.Disputed;
        emit CertificateDisputed(tokenId, msg.sender);
    }

    /**
     * @dev Revoke certificate (owner sold item or dispute resolved)
     * @param tokenId Certificate to revoke
     */
    function revokeCertificate(uint256 tokenId) external {
        require(ownerOf(tokenId) == msg.sender || msg.sender == owner(), "Not authorized");
        Certificate storage cert = certificates[tokenId];
        
        cert.status = Status.Revoked;
        emit CertificateRevoked(tokenId);
    }

    /**
     * @dev Get all certificates owned by an address
     */
    function getCertificatesByOwner(address owner) external view returns (uint256[] memory) {
        return userCertificates[owner];
    }

    /**
     * @dev Get certificate details
     */
    function getCertificate(uint256 tokenId) external view returns (Certificate memory) {
        require(_ownerOf(tokenId) != address(0), "Certificate does not exist");
        return certificates[tokenId];
    }

    /**
     * @dev Get total certificates minted
     */
    function totalCertificates() external view returns (uint256) {
        return _tokenIds;
    }

    /**
     * @dev Override transfer to update user certificates mapping
     */
    function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
        address from = _ownerOf(tokenId);
        
        if (from != address(0) && to != address(0)) {
            // Remove from old owner's list
            uint256[] storage fromCerts = userCertificates[from];
            for (uint i = 0; i < fromCerts.length; i++) {
                if (fromCerts[i] == tokenId) {
                    fromCerts[i] = fromCerts[fromCerts.length - 1];
                    fromCerts.pop();
                    break;
                }
            }
            
            // Add to new owner's list
            userCertificates[to].push(tokenId);
        }
        
        return super._update(to, tokenId, auth);
    }
}


/**
 * @title LuxuryGuardDispute
 * @dev Handles disputes with evidence submission and resolution
 */
contract LuxuryGuardDispute is Ownable {
    LuxuryGuardCertificate public certificateContract;
    
    enum DisputeStatus { Open, UnderReview, Resolved, Rejected }
    
    struct Dispute {
        uint256 certificateId;
        address disputer;
        string reason;
        bytes32 evidenceHash; // Hash of dispute evidence photos
        uint256 timestamp;
        DisputeStatus status;
        string resolution;
    }
    
    uint256 private disputeCounter;
    mapping(uint256 => Dispute) public disputes;
    mapping(uint256 => uint256) public certificateToDispute; // Certificate ID => Dispute ID
    
    address public aiAgent;
    
    event DisputeCreated(uint256 indexed disputeId, uint256 indexed certificateId, address disputer);
    event DisputeResolved(uint256 indexed disputeId, bool inFavorOfBuyer);
    
    constructor(address _certificateContract) Ownable(msg.sender) {
        certificateContract = LuxuryGuardCertificate(_certificateContract);
    }
    
    function setAIAgent(address _aiAgent) external onlyOwner {
        aiAgent = _aiAgent;
    }
    
    /**
     * @dev Create a dispute for a certificate
     */
    function createDispute(
        uint256 certificateId,
        string memory reason,
        bytes32 evidenceHash
    ) external returns (uint256) {
        require(certificateToDispute[certificateId] == 0, "Dispute already exists");
        
        disputeCounter++;
        disputes[disputeCounter] = Dispute({
            certificateId: certificateId,
            disputer: msg.sender,
            reason: reason,
            evidenceHash: evidenceHash,
            timestamp: block.timestamp,
            status: DisputeStatus.Open,
            resolution: ""
        });
        
        certificateToDispute[certificateId] = disputeCounter;
        certificateContract.disputeCertificate(certificateId);
        
        emit DisputeCreated(disputeCounter, certificateId, msg.sender);
        return disputeCounter;
    }
    
    /**
     * @dev AI agent resolves dispute
     */
    function resolveDispute(
        uint256 disputeId,
        bool inFavorOfBuyer,
        string memory resolution
    ) external {
        require(msg.sender == aiAgent, "Only AI agent");
        Dispute storage dispute = disputes[disputeId];
        require(dispute.status == DisputeStatus.Open || dispute.status == DisputeStatus.UnderReview, "Invalid status");
        
        dispute.status = inFavorOfBuyer ? DisputeStatus.Resolved : DisputeStatus.Rejected;
        dispute.resolution = resolution;
        
        if (inFavorOfBuyer) {
            certificateContract.revokeCertificate(dispute.certificateId);
        }
        
        emit DisputeResolved(disputeId, inFavorOfBuyer);
    }
}
import { expect } from "chai";
import { ethers } from "hardhat";
import { LuxuryGuardCertificate, LuxuryGuardDispute } from "../typechain-types";

describe("LuxuryGuard", function () {
  let certificateContract: LuxuryGuardCertificate;
  let disputeContract: LuxuryGuardDispute;
  let user1: any;
  let user2: any;

  beforeEach(async function () {
    [, user1, user2] = await ethers.getSigners();

    // Deploy certificate contract
    const CertificateFactory = await ethers.getContractFactory("LuxuryGuardCertificate");
    certificateContract = await CertificateFactory.deploy();
    await certificateContract.waitForDeployment();

    // Deploy dispute contract
    const DisputeFactory = await ethers.getContractFactory("LuxuryGuardDispute");
    disputeContract = await DisputeFactory.deploy(await certificateContract.getAddress());
    await disputeContract.waitForDeployment();
  });

  describe("Certificate Minting", function () {
    it("Should mint a certificate successfully", async function () {
      const brand = "Louis Vuitton";
      const itemType = "Handbag";
      const model = "Speedy 30";
      const photoHash = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";
      const nfcChipId = "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";
      const confidenceScore = 95;
      const description = "Authentic Louis Vuitton handbag";

      await certificateContract.connect(user1).mintCertificate(
        brand,
        itemType,
        model,
        photoHash,
        nfcChipId,
        confidenceScore,
        description
      );

      const totalCertificates = await certificateContract.totalCertificates();
      expect(totalCertificates).to.equal(1);

      const certificate = await certificateContract.getCertificate(1);
      expect(certificate.brand).to.equal(brand);
      expect(certificate.itemType).to.equal(itemType);
      expect(certificate.model).to.equal(model);
      expect(certificate.confidenceScore).to.equal(confidenceScore);
      expect(certificate.status).to.equal(1); // Verified

      // Check ownership
      const ownerAddress = await certificateContract.ownerOf(1);
      expect(ownerAddress).to.equal(user1.address);
    });

    it("Should prevent duplicate NFC chip IDs", async function () {
      const nfcChipId = "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";
      
      // First certificate
      await certificateContract.connect(user1).mintCertificate(
        "Louis Vuitton",
        "Handbag",
        "Speedy 30",
        "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
        nfcChipId,
        95,
        "First item"
      );

      // Second certificate with same NFC chip ID should fail
      await expect(
        certificateContract.connect(user2).mintCertificate(
          "Gucci",
          "Wallet",
          "GG Supreme",
          "0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321",
          nfcChipId, // Same NFC chip ID
          90,
          "Second item"
        )
      ).to.be.revertedWith("NFC chip already registered");
    });

    it("Should require valid inputs", async function () {
      // Empty brand should fail
      await expect(
        certificateContract.connect(user1).mintCertificate(
          "",
          "Handbag",
          "Model",
          "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
          "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
          95,
          "Description"
        )
      ).to.be.revertedWith("Brand required");

      // Invalid confidence score should fail
      await expect(
        certificateContract.connect(user1).mintCertificate(
          "Brand",
          "Handbag",
          "Model",
          "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
          "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
          101, // Invalid score > 100
          "Description"
        )
      ).to.be.revertedWith("Invalid confidence score");
    });
  });

  describe("NFC Verification", function () {
    beforeEach(async function () {
      // Mint a test certificate
      await certificateContract.connect(user1).mintCertificate(
        "Louis Vuitton",
        "Handbag",
        "Speedy 30",
        "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
        "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
        95,
        "Test certificate"
      );
    });

    it("Should verify correct NFC chip ID", async function () {
      const isValid = await certificateContract.verifyNFC(
        1,
        "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
      );
      expect(isValid).to.be.true;
    });

    it("Should reject incorrect NFC chip ID", async function () {
      const isValid = await certificateContract.verifyNFC(
        1,
        "0x1111111111111111111111111111111111111111111111111111111111111111"
      );
      expect(isValid).to.be.false;
    });
  });

  describe("Certificate Management", function () {
    beforeEach(async function () {
      // Mint a test certificate
      await certificateContract.connect(user1).mintCertificate(
        "Louis Vuitton",
        "Handbag",
        "Speedy 30",
        "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
        "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
        95,
        "Test certificate"
      );
    });

    it("Should allow disputing a certificate", async function () {
      await certificateContract.connect(user2).disputeCertificate(1);
      
      const certificate = await certificateContract.getCertificate(1);
      expect(certificate.status).to.equal(2); // Disputed
    });

    it("Should allow owner to revoke certificate", async function () {
      await certificateContract.connect(user1).revokeCertificate(1);
      
      const certificate = await certificateContract.getCertificate(1);
      expect(certificate.status).to.equal(3); // Revoked
    });

    it("Should track user certificates", async function () {
      const userCertificates = await certificateContract.getCertificatesByOwner(user1.address);
      expect(userCertificates.length).to.equal(1);
      expect(userCertificates[0]).to.equal(1);
    });
  });

  describe("Dispute System", function () {
    beforeEach(async function () {
      // Mint a test certificate
      await certificateContract.connect(user1).mintCertificate(
        "Louis Vuitton",
        "Handbag",
        "Speedy 30",
        "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
        "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
        95,
        "Test certificate"
      );
    });

    it("Should create a dispute", async function () {
      const reason = "Item received does not match certificate";
      const evidenceHash = "0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321";

      await disputeContract.connect(user2).createDispute(1, reason, evidenceHash);

      const dispute = await disputeContract.disputes(1);
      expect(dispute.certificateId).to.equal(1);
      expect(dispute.disputer).to.equal(user2.address);
      expect(dispute.reason).to.equal(reason);
      expect(dispute.status).to.equal(0); // Open
    });

    it("Should prevent duplicate disputes", async function () {
      await disputeContract.connect(user2).createDispute(
        1,
        "First dispute",
        "0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321"
      );

      await expect(
        disputeContract.connect(user2).createDispute(
          1,
          "Second dispute",
          "0x1111111111111111111111111111111111111111111111111111111111111111"
        )
      ).to.be.revertedWith("Dispute already exists");
    });
  });
});
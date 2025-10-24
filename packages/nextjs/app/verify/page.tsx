"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import type { NextPage } from "next";
import { MagnifyingGlassIcon, CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, ClockIcon } from "@heroicons/react/24/outline";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { notification } from "~~/utils/scaffold-eth";
import { NetworkChecker } from "~~/components/NetworkChecker";

interface Certificate {
  brand: string;
  itemType: string;
  model: string;
  timestamp: bigint;
  photoHash: string;
  nfcChipId: string;
  confidenceScore: number;
  status: number; // 0: Pending, 1: Verified, 2: Disputed, 3: Revoked
  authenticator: string;
  description: string;
}

const VerifyPage: NextPage = () => {
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [certificateId, setCertificateId] = useState<string>("");
  const [isSearching, setIsSearching] = useState(false);
  const [nfcScanResult, setNfcScanResult] = useState<{ success: boolean; message: string } | null>(null);

  // Get certificate ID from URL params
  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setCertificateId(id);
      setSearchInput(id);
    }
  }, [searchParams]);

  const { data: certificate, isLoading, error } = useScaffoldReadContract({
    contractName: "LuxuryGuardCertificate",
    functionName: "getCertificate",
    args: certificateId ? [BigInt(certificateId)] : undefined,
  });

  const handleSearch = () => {
    if (!searchInput.trim()) {
      notification.error("Please enter a certificate ID");
      return;
    }
    
    setIsSearching(true);
    setCertificateId(searchInput.trim());
    
    // Simulate search delay
    setTimeout(() => {
      setIsSearching(false);
    }, 1000);
  };

  const simulateNFCScan = async () => {
    if (!certificate) return;
    
    // Simulate NFC scanning
    const userInput = prompt("Simulate NFC scan - Enter the NFC chip ID from your physical tag:");
    
    if (!userInput) return;
    
    const isMatch = userInput.toLowerCase() === certificate.nfcChipId.toLowerCase();
    
    setNfcScanResult({
      success: isMatch,
      message: isMatch 
        ? "✅ NFC chip verified! This item matches the certificate."
        : "❌ NFC chip mismatch! This may not be the authentic item."
    });
  };

  const getStatusInfo = (status: number) => {
    switch (status) {
      case 0:
        return { text: "Pending", color: "text-warning", bg: "bg-warning/20", icon: ClockIcon };
      case 1:
        return { text: "Verified", color: "text-success", bg: "bg-success/20", icon: CheckCircleIcon };
      case 2:
        return { text: "Disputed", color: "text-error", bg: "bg-error/20", icon: ExclamationTriangleIcon };
      case 3:
        return { text: "Revoked", color: "text-error", bg: "bg-error/20", icon: XCircleIcon };
      default:
        return { text: "Unknown", color: "text-base-content", bg: "bg-base-200", icon: XCircleIcon };
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <NetworkChecker />
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">Verify Certificate</h1>
        <p className="text-base-content/70">Search by certificate ID or scan NFC tag</p>
      </div>

      {/* Search Section */}
      <div className="card bg-base-100 shadow-xl mb-8">
        <div className="card-body">
          <h2 className="card-title">
            <MagnifyingGlassIcon className="h-6 w-6" />
            Certificate Lookup
          </h2>
          
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Enter certificate ID (e.g., 1, 2, 3...)"
              className="input input-bordered flex-1"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button
              className={`btn btn-primary ${isSearching ? 'loading' : ''}`}
              onClick={handleSearch}
              disabled={isSearching}
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="text-sm text-base-content/70 mt-2">
            <p>💡 Try certificate ID "1" for a demo certificate</p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="loading loading-spinner loading-lg"></div>
          <span className="ml-4">Loading certificate...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="alert alert-error">
          <XCircleIcon className="h-6 w-6" />
          <span>Certificate not found or invalid ID</span>
        </div>
      )}

      {/* Certificate Display */}
      {certificate && !isLoading && (
        <div className="space-y-6">
          {/* Certificate Header */}
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="card-title text-2xl">{certificate.brand} {certificate.model}</h2>
                  <p className="text-lg text-base-content/70">{certificate.itemType}</p>
                </div>
                <div className="text-right">
                  {(() => {
                    const statusInfo = getStatusInfo(certificate.status);
                    const StatusIcon = statusInfo.icon;
                    return (
                      <div className={`badge badge-lg ${statusInfo.bg} ${statusInfo.color} gap-2`}>
                        <StatusIcon className="h-4 w-4" />
                        {statusInfo.text}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>

          {/* Certificate Details */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Authentication Details */}
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h3 className="card-title">Authentication Details</h3>
                
                <div className="stats stats-vertical shadow">
                  <div className="stat">
                    <div className="stat-title">Confidence Score</div>
                    <div className={`stat-value ${certificate.confidenceScore >= 95 ? 'text-success' : certificate.confidenceScore >= 80 ? 'text-warning' : 'text-error'}`}>
                      {certificate.confidenceScore}%
                    </div>
                  </div>
                  <div className="stat">
                    <div className="stat-title">Authentication Date</div>
                    <div className="stat-value text-sm">{formatDate(certificate.timestamp)}</div>
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="font-bold mb-2">Description:</h4>
                  <p className="text-base-content/70">{certificate.description}</p>
                </div>
              </div>
            </div>

            {/* NFC Verification */}
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h3 className="card-title">NFC Verification</h3>
                
                <div className="mb-4">
                  <h4 className="font-bold mb-2">NFC Chip ID:</h4>
                  <code className="text-xs bg-base-200 p-2 rounded break-all block">
                    {certificate.nfcChipId}
                  </code>
                </div>

                <button
                  className="btn btn-primary w-full"
                  onClick={simulateNFCScan}
                >
                  Scan NFC Tag
                </button>

                {nfcScanResult && (
                  <div className={`alert ${nfcScanResult.success ? 'alert-success' : 'alert-error'} mt-4`}>
                    <span>{nfcScanResult.message}</span>
                  </div>
                )}

                <div className="text-sm text-base-content/70 mt-2">
                  <p>💡 For demo: Use the NFC Chip ID shown above</p>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Details */}
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">Technical Details</h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-bold mb-2">Certificate ID:</h4>
                  <p className="text-base-content/70">{certificateId}</p>
                </div>
                <div>
                  <h4 className="font-bold mb-2">Authenticator:</h4>
                  <p className="text-base-content/70 text-xs break-all">{certificate.authenticator}</p>
                </div>
                <div>
                  <h4 className="font-bold mb-2">Photo Hash:</h4>
                  <p className="text-base-content/70 text-xs break-all">{certificate.photoHash}</p>
                </div>
                <div>
                  <h4 className="font-bold mb-2">Blockchain:</h4>
                  <p className="text-base-content/70">Base Sepolia Testnet</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          {certificate.status === 1 && (
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h3 className="card-title">Actions</h3>
                <div className="flex gap-4">
                  <button className="btn btn-outline btn-error">
                    Report Issue / File Dispute
                  </button>
                  <button className="btn btn-outline">
                    View on Block Explorer
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* No Certificate State */}
      {!certificate && !isLoading && !error && certificateId && (
        <div className="text-center py-12">
          <MagnifyingGlassIcon className="h-16 w-16 mx-auto text-base-content/50 mb-4" />
          <h3 className="text-xl font-bold mb-2">No Certificate Found</h3>
          <p className="text-base-content/70">
            Certificate ID "{certificateId}" does not exist or has been revoked.
          </p>
        </div>
      )}

      {/* Initial State */}
      {!certificateId && (
        <div className="text-center py-12">
          <MagnifyingGlassIcon className="h-16 w-16 mx-auto text-base-content/50 mb-4" />
          <h3 className="text-xl font-bold mb-2">Enter Certificate ID</h3>
          <p className="text-base-content/70">
            Search for a certificate to verify its authenticity
          </p>
        </div>
      )}
    </div>
  );
};

export default VerifyPage;
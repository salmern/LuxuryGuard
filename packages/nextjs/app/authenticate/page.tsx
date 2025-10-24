"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { CameraIcon, TrashIcon, CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { notification } from "~~/utils/scaffold-eth";
import { NetworkChecker } from "~~/components/NetworkChecker";

interface UploadedImage {
  id: string;
  file: File;
  preview: string;
}

const AuthenticatePage: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const router = useRouter();
  
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [brand, setBrand] = useState("");
  const [itemType, setItemType] = useState("");
  const [model, setModel] = useState("");
  const [description, setDescription] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authResult, setAuthResult] = useState<{
    success: boolean;
    certificateId?: string;
    nfcChipId?: string;
    confidence?: number;
    analysis?: string;
  } | null>(null);

  const { writeContractAsync: mintCertificate } = useScaffoldWriteContract("LuxuryGuardCertificate");

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const id = Math.random().toString(36).substr(2, 9);
        const preview = URL.createObjectURL(file);
        setImages(prev => [...prev, { id, file, preview }]);
      }
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const updated = prev.filter(img => img.id !== id);
      // Clean up object URL
      const removed = prev.find(img => img.id === id);
      if (removed) {
        URL.revokeObjectURL(removed.preview);
      }
      return updated;
    });
  };

  const generatePhotoHash = (images: UploadedImage[]): string => {
    // Simple hash generation for demo - in production, use proper merkle tree
    const imageNames = images.map(img => img.file.name).sort().join('');
    let hash = 0;
    for (let i = 0; i < imageNames.length; i++) {
      const char = imageNames.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return '0x' + Math.abs(hash).toString(16).padStart(64, '0');
  };

  const generateNFCChipId = (): string => {
    // Generate random NFC chip ID for demo
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    return '0x' + Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const simulateAuthentication = async (): Promise<{
    isAuthentic: boolean;
    confidence: number;
    analysis: string;
  }> => {
    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Simple simulation - higher confidence for known luxury brands
    const luxuryBrands = ['louis vuitton', 'gucci', 'chanel', 'hermes', 'prada', 'dior'];
    const isLuxuryBrand = luxuryBrands.some(b => brand.toLowerCase().includes(b));
    
    const baseConfidence = isLuxuryBrand ? 85 : 70;
    const imageBonus = Math.min(images.length * 5, 15); // Up to 15% bonus for more images
    const confidence = Math.min(baseConfidence + imageBonus + Math.random() * 10, 100);
    
    return {
      isAuthentic: confidence >= 80,
      confidence: Math.round(confidence),
      analysis: `Analysis complete. ${images.length} images processed. Brand: ${brand}. ${
        confidence >= 80 
          ? 'Authentication markers verified. Item appears authentic.' 
          : 'Insufficient authentication markers detected. Item may be counterfeit.'
      }`
    };
  };

  const handleAuthenticate = async () => {
    if (!connectedAddress) {
      notification.error("Please connect your wallet");
      return;
    }

    if (images.length < 3) {
      notification.error("Please upload at least 3 images");
      return;
    }

    if (!brand || !itemType) {
      notification.error("Please fill in brand and item type");
      return;
    }

    setIsAuthenticating(true);
    
    try {
      // Simulate AI authentication
      const result = await simulateAuthentication();
      
      if (result.isAuthentic) {
        // Generate hashes and IDs
        const photoHash = generatePhotoHash(images);
        const nfcChipId = generateNFCChipId();
        
        // Mint certificate on blockchain
        const tx = await mintCertificate({
          functionName: "mintCertificate",
          args: [
            brand,
            itemType,
            model || "Unknown Model",
            photoHash,
            nfcChipId,
            result.confidence,
            description || "Luxury item authenticated via LuxuryGuard"
          ],
        });

        // Get certificate ID from transaction (simplified)
        const certificateId = "1"; // In real implementation, parse from transaction logs
        
        setAuthResult({
          success: true,
          certificateId,
          nfcChipId,
          confidence: result.confidence,
          analysis: result.analysis
        });
        
        notification.success("Certificate minted successfully!");
      } else {
        setAuthResult({
          success: false,
          confidence: result.confidence,
          analysis: result.analysis
        });
        
        notification.error("Authentication failed - item appears to be counterfeit");
      }
    } catch (error) {
      console.error("Authentication error:", error);
      notification.error("Authentication failed. Please try again.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const canAuthenticate = images.length >= 3 && brand && itemType && !isAuthenticating;

  if (authResult) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="max-w-2xl w-full">
          <div className={`card bg-base-100 shadow-xl ${authResult.success ? 'border-success' : 'border-error'}`}>
            <div className="card-body text-center">
              {authResult.success ? (
                <>
                  <CheckCircleIcon className="h-16 w-16 text-success mx-auto mb-4" />
                  <h2 className="card-title text-2xl justify-center text-success">Authentication Successful!</h2>
                  <div className="stats stats-vertical lg:stats-horizontal shadow mt-4">
                    <div className="stat">
                      <div className="stat-title">Confidence Score</div>
                      <div className="stat-value text-success">{authResult.confidence}%</div>
                    </div>
                    <div className="stat">
                      <div className="stat-title">Certificate ID</div>
                      <div className="stat-value text-sm">{authResult.certificateId}</div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-bold mb-2">Analysis Summary:</h3>
                    <p className="text-base-content/70">{authResult.analysis}</p>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-bold mb-2">NFC Chip ID:</h3>
                    <code className="text-xs bg-base-200 p-2 rounded break-all">{authResult.nfcChipId}</code>
                  </div>
                  <div className="card-actions justify-center mt-6">
                    <button className="btn btn-primary" onClick={() => router.push(`/verify?id=${authResult.certificateId}`)}>
                      View Certificate
                    </button>
                    <button className="btn btn-outline" onClick={() => window.location.reload()}>
                      Authenticate Another
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <XCircleIcon className="h-16 w-16 text-error mx-auto mb-4" />
                  <h2 className="card-title text-2xl justify-center text-error">Authentication Failed</h2>
                  <div className="stat">
                    <div className="stat-title">Confidence Score</div>
                    <div className="stat-value text-error">{authResult.confidence}%</div>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-bold mb-2">Analysis:</h3>
                    <p className="text-base-content/70">{authResult.analysis}</p>
                  </div>
                  <div className="card-actions justify-center mt-6">
                    <button className="btn btn-outline" onClick={() => window.location.reload()}>
                      Try Again
                    </button>
                    <button className="btn btn-ghost" onClick={() => router.push('/')}>
                      Back to Home
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <NetworkChecker />
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">Authenticate Your Item</h1>
        <p className="text-base-content/70">Upload photos and details to create an NFT certificate</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Photo Upload Section */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">
              <CameraIcon className="h-6 w-6" />
              Upload Photos ({images.length}/5)
            </h2>
            <p className="text-sm text-base-content/70 mb-4">
              Upload 3-5 high-quality photos of your item from different angles
            </p>
            
            {/* Upload Area */}
            <div className="border-2 border-dashed border-base-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
                disabled={images.length >= 5}
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                <CameraIcon className="h-12 w-12 mx-auto mb-4 text-base-content/50" />
                <p className="text-base-content/70">
                  {images.length >= 5 ? "Maximum 5 images" : "Click to upload images"}
                </p>
              </label>
            </div>

            {/* Image Previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mt-4">
                {images.map((image) => (
                  <div key={image.id} className="relative">
                    <img
                      src={image.preview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeImage(image.id)}
                      className="absolute -top-2 -right-2 btn btn-circle btn-sm btn-error"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Item Details Section */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Item Details</h2>
            
            <div className="form-control">
              <label className="label">
                <span className="label-text">Brand *</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Louis Vuitton"
                className="input input-bordered"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Item Type *</span>
              </label>
              <select
                className="select select-bordered"
                value={itemType}
                onChange={(e) => setItemType(e.target.value)}
              >
                <option value="">Select item type</option>
                <option value="Handbag">Handbag</option>
                <option value="Watch">Watch</option>
                <option value="Shoes">Shoes</option>
                <option value="Wallet">Wallet</option>
                <option value="Jewelry">Jewelry</option>
                <option value="Clothing">Clothing</option>
                <option value="Accessories">Accessories</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Model</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Speedy 30"
                className="input input-bordered"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                className="textarea textarea-bordered"
                placeholder="Additional details about the item..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="card-actions justify-end mt-6">
              <button
                className={`btn btn-primary ${isAuthenticating ? 'loading' : ''}`}
                onClick={handleAuthenticate}
                disabled={!canAuthenticate}
              >
                {isAuthenticating ? 'Authenticating...' : 'Authenticate Item'}
              </button>
            </div>

            {!connectedAddress && (
              <div className="alert alert-warning mt-4">
                <span>Please connect your wallet to authenticate items</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthenticatePage;
"use client";

import Link from "next/link";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { ShieldCheckIcon, MagnifyingGlassIcon, CameraIcon, CheckBadgeIcon } from "@heroicons/react/24/outline";
import { Address } from "~~/components/scaffold-eth";
import { NetworkChecker } from "~~/components/NetworkChecker";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();

  return (
    <>
      <div className="flex items-center flex-col grow pt-10">
        <div className="px-5 max-w-4xl mx-auto">
          <NetworkChecker />
          <h1 className="text-center">
            <span className="block text-2xl mb-2 text-primary">Welcome to</span>
            <span className="block text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              LuxuryGuard
            </span>
          </h1>
          
          <p className="text-center text-xl mt-4 mb-8 text-base-content/70">
            AI-Powered Luxury Authentication Protocol
          </p>

          {connectedAddress && (
            <div className="flex justify-center items-center space-x-2 flex-col mb-8">
              <p className="my-2 font-medium">Connected Address:</p>
              <Address address={connectedAddress} />
            </div>
          )}

          {/* Network Status */}
          {!connectedAddress && (
            <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 mb-8 text-center">
              <p className="text-warning font-semibold">Connect your wallet to get started</p>
              <p className="text-sm text-base-content/70 mt-1">
                Make sure you're on Base Sepolia testnet
              </p>
            </div>
          )}

          {/* Problem Statement */}
          <div className="bg-error/10 border border-error/20 rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-center mb-4">The Problem</h2>
            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-error">$50B</div>
                <div className="text-sm">Counterfeit Market</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-error">30-40%</div>
                <div className="text-sm">Fakes Online</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-error">$50-100</div>
                <div className="text-sm">Authentication Cost</div>
              </div>
            </div>
          </div>

          {/* Solution */}
          <div className="bg-success/10 border border-success/20 rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-center mb-4">Our Solution</h2>
            <div className="grid md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-success">30s</div>
                <div className="text-sm">Authentication Time</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-success">FREE</div>
                <div className="text-sm">No Cost (For Now)</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-success">100%</div>
                <div className="text-sm">Blockchain Verified</div>
              </div>
            </div>
          </div>

          {/* Live on Base Sepolia */}
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-8 text-center">
            <h3 className="font-bold text-primary mb-2">🚀 Live on Base Sepolia Testnet</h3>
            <p className="text-sm text-base-content/70">
              All certificates are minted as real NFTs on the blockchain
            </p>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grow bg-base-300 w-full mt-16 px-8 py-12">
          <div className="flex justify-center items-center gap-12 flex-col md:flex-row max-w-4xl mx-auto">
            <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-sm rounded-3xl shadow-lg hover:shadow-xl transition-shadow">
              <CameraIcon className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">I'm Selling</h3>
              <p className="mb-4 text-base-content/70">
                Authenticate your luxury item and create an NFT certificate
              </p>
              <Link href="/authenticate" className="btn btn-primary">
                Authenticate Item
              </Link>
            </div>
            
            <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-sm rounded-3xl shadow-lg hover:shadow-xl transition-shadow">
              <MagnifyingGlassIcon className="h-12 w-12 text-secondary mb-4" />
              <h3 className="text-xl font-bold mb-2">I'm Buying</h3>
              <p className="mb-4 text-base-content/70">
                Verify authenticity with certificate ID or NFC scan
              </p>
              <Link href="/verify" className="btn btn-secondary">
                Verify Certificate
              </Link>
            </div>
          </div>

          {/* How It Works */}
          <div className="mt-16 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-primary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <CameraIcon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-bold mb-2">1. Upload Photos</h3>
                <p className="text-sm text-base-content/70">Take 3-5 photos of your luxury item</p>
              </div>
              <div className="text-center">
                <div className="bg-secondary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <ShieldCheckIcon className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="font-bold mb-2">2. AI Analysis</h3>
                <p className="text-sm text-base-content/70">Advanced AI analyzes authenticity markers</p>
              </div>
              <div className="text-center">
                <div className="bg-accent/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <CheckBadgeIcon className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-bold mb-2">3. NFT Certificate</h3>
                <p className="text-sm text-base-content/70">Immutable certificate minted on blockchain</p>
              </div>
              <div className="text-center">
                <div className="bg-success/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <MagnifyingGlassIcon className="h-8 w-8 text-success" />
                </div>
                <h3 className="font-bold mb-2">4. Verify & Trade</h3>
                <p className="text-sm text-base-content/70">Buyers can instantly verify authenticity</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;

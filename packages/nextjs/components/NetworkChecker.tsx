"use client";

import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { baseSepolia } from "viem/chains";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export const NetworkChecker = () => {
  const { address } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  // Only show if user is connected but on wrong network
  if (!address || chainId === baseSepolia.id) {
    return null;
  }

  const handleSwitchNetwork = () => {
    switchChain({ chainId: baseSepolia.id });
  };

  return (
    <div className="alert alert-warning mb-6">
      <ExclamationTriangleIcon className="h-6 w-6" />
      <div>
        <h3 className="font-bold">Wrong Network</h3>
        <div className="text-sm">Please switch to Base Sepolia testnet to use LuxuryGuard</div>
      </div>
      <button className="btn btn-sm btn-warning" onClick={handleSwitchNetwork}>
        Switch to Base Sepolia
      </button>
    </div>
  );
};
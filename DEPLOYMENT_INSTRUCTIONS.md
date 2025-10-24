# LuxuryGuard Base Sepolia Deployment Instructions

## Prerequisites

1. **Get Base Sepolia ETH**
   - Your wallet address: `0xC603565276f4011eE34397102b9b4e79AeBCbE28`
   - Visit: https://www.coinbase.com/faucets/base-sepolia-faucet
   - Request testnet ETH (you need at least 0.01 ETH for deployment)

## Step 1: Check Your Balance

```bash
yarn hardhat run scripts/checkBalance.ts --network baseSepolia
```

## Step 2: Deploy to Base Sepolia

Once you have sufficient balance, deploy the contracts:

```bash
yarn deploy --network baseSepolia
```

Or use the custom deployment script:

```bash
yarn hardhat run scripts/deployToBaseSepolia.ts --network baseSepolia
```

## Step 3: Verify Contracts (Optional but Recommended)

After deployment, verify the contracts on Basescan:

```bash
# Replace <CERTIFICATE_ADDRESS> and <DISPUTE_ADDRESS> with actual deployed addresses
yarn verify --network baseSepolia <CERTIFICATE_ADDRESS>
yarn verify --network baseSepolia <DISPUTE_ADDRESS> <CERTIFICATE_ADDRESS>
```

## Step 4: Start the Frontend

The frontend is already configured to work with Base Sepolia:

```bash
yarn start
```

## Step 5: Test the dApp

1. **Connect Wallet**: Use MetaMask or another wallet
2. **Switch to Base Sepolia**: The app will prompt you to switch networks
3. **Test Authentication**: 
   - Go to `/authenticate`
   - Upload photos of a luxury item
   - Fill in details and authenticate
4. **Test Verification**:
   - Go to `/verify`
   - Search for your certificate ID
   - Test NFC simulation

## Network Configuration

The app is configured to prioritize Base Sepolia:
- **Chain ID**: 84532
- **RPC URL**: https://sepolia.base.org
- **Block Explorer**: https://sepolia.basescan.org

## Troubleshooting

### Insufficient Balance
- Get more testnet ETH from the faucet
- Each deployment costs ~0.005-0.01 ETH

### Network Issues
- Make sure you're connected to Base Sepolia in your wallet
- Check that the RPC is responding

### Contract Verification Failed
- Wait a few minutes after deployment
- Make sure you're using the correct contract addresses
- Check that the constructor arguments match

## What Happens After Deployment

1. **Contracts are deployed** to Base Sepolia testnet
2. **Frontend automatically updates** to use the new contract addresses
3. **Users can connect** their wallets and interact with the live contracts
4. **Certificates are minted** as real NFTs on Base Sepolia
5. **Block explorer links** work for viewing transactions

## Expected Deployment Output

```
🚀 Deploying LuxuryGuard to Base Sepolia...
Deploying with account: 0xC603565276f4011eE34397102b9b4e79AeBCbE28
Account balance: 0.05 ETH

📜 Deploying LuxuryGuardCertificate...
✅ LuxuryGuardCertificate deployed to: 0x[ADDRESS]

⚖️ Deploying LuxuryGuardDispute...
✅ LuxuryGuardDispute deployed to: 0x[ADDRESS]

🎉 Deployment Summary:
========================
Network: Base Sepolia
Certificate Contract: 0x[ADDRESS]
Dispute Contract: 0x[ADDRESS]
Block Explorer: https://sepolia.basescan.org/
```

## Next Steps After Deployment

1. **Share the dApp**: Anyone can access it at your deployed URL
2. **Test with real users**: Get feedback on the authentication flow
3. **Monitor transactions**: Use Basescan to track certificate minting
4. **Iterate and improve**: Based on user feedback

---

**Ready to deploy? Get your testnet ETH and run the deployment commands!**
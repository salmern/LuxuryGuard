# LuxuryGuard - AI-Powered Luxury Authentication Protocol

> **Tagline**: "Authenticate luxury in 30 seconds, verify forever on-chain"

## 🚀 Live Demo

- **Frontend**: [Deploy to Vercel or your preferred platform]
- **Network**: Base Sepolia Testnet
- **Block Explorer**: [View contracts on Basescan](https://sepolia.basescan.org/)

## 📋 Problem Statement

The luxury goods resale market faces a **$50 billion counterfeit crisis**:
- 30-40% of luxury items sold online are fake
- Traditional authentication takes 3-7 days and costs $50-100
- Paper certificates can be forged or lost
- Buyers have no way to verify authenticity after purchase

## 💡 Solution

LuxuryGuard creates **unforgeable blockchain certificates** for luxury goods through:

1. **Instant Authentication**: Upload photos → AI analysis → Certificate in 30 seconds
2. **Blockchain Certificates**: Immutable NFTs on Base network prevent forgery
3. **NFC Integration**: Physical tags link items to digital certificates
4. **Universal Verification**: Anyone can verify authenticity with certificate ID or NFC scan

## 🛠 How It Works

### For Sellers (Authentication):
1. Upload 3-5 photos of luxury item
2. AI analyzes authentication markers (logos, stitching, materials)
3. If authentic (≥80% confidence), NFT certificate is minted
4. Receive certificate ID and NFC chip ID for physical tag

### For Buyers (Verification):
1. Search certificate by ID or scan QR code
2. View authentication details and confidence score
3. Scan NFC tag to verify physical item matches certificate
4. File disputes if item doesn't match certificate

## 🔧 Technical Architecture

### Smart Contracts (Solidity)
- **LuxuryGuardCertificate.sol**: ERC-721 NFT certificates with NFC binding
- **LuxuryGuardDispute.sol**: Automated dispute resolution system

### Frontend (Next.js + TypeScript)
- **Authentication Flow**: Photo upload, AI simulation, certificate minting
- **Verification Flow**: Certificate lookup, NFC verification, dispute filing
- **Responsive Design**: Mobile-first for smartphone photography

### Blockchain Integration
- **Network**: Base Sepolia (testnet) / Base (mainnet)
- **Wallet**: MetaMask, WalletConnect, Coinbase Wallet
- **Gas Optimization**: Efficient contract design for low-cost minting

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Yarn package manager
- MetaMask or compatible wallet

### Installation

```bash
# Clone the repository
git clone [your-repo-url]
cd luxuryguard

# Install dependencies
yarn install

# Start local development
yarn chain          # Terminal 1: Start local blockchain
yarn deploy         # Terminal 2: Deploy contracts
yarn start          # Terminal 3: Start frontend
```

### Deploy to Base Sepolia

1. **Get testnet ETH**: Visit [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-sepolia-faucet)
2. **Generate account**: `yarn account:generate`
3. **Deploy contracts**: `yarn deploy --network baseSepolia`
4. **Start frontend**: `yarn start`

See [DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md) for detailed steps.

## 🧪 Testing

```bash
# Run smart contract tests
yarn test

# Check test coverage
yarn coverage

# Lint code
yarn lint
```

## 📱 Features

### ✅ Implemented
- Smart contract system with NFT certificates
- Frontend for authentication and verification
- NFC simulation for demo purposes
- Network switching and wallet integration
- Dispute system framework

### 🔄 In Progress
- AI integration (currently simplified for free operation)
- Real NFC tag integration
- Enhanced UI/UX improvements

### 🔮 Roadmap
- **AI Enhancement**: GPT-4 Vision integration for real authentication
- **NFC Tags**: Physical tag ordering and integration
- **Mobile App**: Native iOS/Android apps
- **Brand Partnerships**: Direct integration with luxury manufacturers
- **Marketplace Integration**: Plugin for existing resale platforms

## 🏗 Project Structure

```
luxuryguard/
├── packages/
│   ├── hardhat/                 # Smart contracts
│   │   ├── contracts/
│   │   │   ├── LuxuryGuard.sol
│   │   ├── test/
│   │   └── deploy/
│   └── nextjs/                  # Frontend
│       ├── app/
│       │   ├── page.tsx         # Home page
│       │   ├── authenticate/    # Seller flow
│       │   └── verify/          # Buyer flow
│       └── components/
├── DEPLOYMENT_INSTRUCTIONS.md
└── README.md
```

## 🔒 Security Features

- **Immutable Certificates**: Blockchain prevents tampering
- **NFC Binding**: Physical tags prevent certificate duplication
- **Dispute Resolution**: On-chain system for handling fraud
- **Access Control**: Only authorized addresses can mint certificates
- **Input Validation**: Comprehensive checks prevent invalid data

## 🌐 Innovation Highlights

1. **First-of-Kind**: Combines AI, blockchain, and NFC for luxury authentication
2. **Instant Verification**: 30 seconds vs. days for traditional methods
3. **Cost Effective**: Free authentication vs. $50-100 traditional fees
4. **Unforgeable**: Blockchain + NFC prevents all forms of certificate fraud
5. **Universal Access**: Works on any smartphone with NFC capability

## 📊 Market Impact

- **Target Market**: $300B+ luxury resale market
- **Problem Size**: $50B annual losses to counterfeits
- **User Savings**: $50-100 per authentication + time savings
- **Network Effects**: More authentications = better AI accuracy

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Scaffold-ETH 2](https://scaffoldeth.io/)
- Deployed on [Base](https://base.org/) blockchain
- UI components from [Tailwind CSS](https://tailwindcss.com/) and [DaisyUI](https://daisyui.com/)

---

**Ready to eliminate counterfeits? Start authenticating luxury goods on the blockchain! 🚀**
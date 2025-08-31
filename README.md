# ☕ coder cafe - Decentralized Developer Marketplace

**coder cafe** is a blockchain-powered platform connecting developers and clients for coding tasks and projects. Think of it as a decentralized marketplace for development work with crypto payments, location-based matching, and smart contract automation.

🏔️ **Now deployed on Avalanche Fuji Testnet with 0xGasless integration for seamless user experience!**

**Contract Addresses (Fuji Testnet):**
- coder cafe: `0xE6D5bB890324c43b3C673f49fCF007e33509EA65`
- TaskEscrow: `0x9c51f2BA9774a173811E2df30Ee84E3Dc6526DAE`
- USDCEscrow: `0x3b22A7b2465342982c0F32Bb4DEdFc1B8e5e3F9e`
- USDC Token: `0x5425890298aed601595a70AB815c96711a31Bc65`


## 🌟 Features

<img width="1709" height="1025" alt="Screenshot 2025-08-17 at 12 03 00 PM" src="https://github.com/user-attachments/assets/02e67dff-867b-4351-8885-e29c1932514d" />

- **🔗 Blockchain Integration**: Smart contracts on Avalanche for secure, trustless transactions
- **⚡ Gasless Transactions**: Powered by 0xGasless for seamless user experience
- **🗺️ Location-Based Matching**: Interactive maps to find tasks near you
- **💼 Skill Categories**: Digital services, physical tasks, consulting, and more
- **🔐 Wallet Integration**: Connect with MetaMask, WalletConnect, and other popular wallets
- **💰 Crypto Payments**: Automatic escrow and payments in AVAX
- **⭐ Reputation System**: Build trust through completed tasks and reviews
- **📱 Responsive Design**: Works seamlessly on desktop and mobile

## 🏗️ Project Structure

```
coderCafe/
├── smart-contracts/         # Solidity smart contracts
│   ├── contracts/
│   │   └── coderCafe.sol   # Main contract
│   ├── test/               # Contract tests
│   ├── scripts/            # Deployment scripts
│   └── hardhat.config.js   # Hardhat configuration
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── config.js       # App configuration
│   │   └── App.jsx         # Main App component
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask or another Web3 wallet

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd coderCafe
```

### 2. Setup Smart Contracts

```bash
cd smart-contracts
npm install
```

Create `.env` file:
```bash
DEPLOYER_KEY=your_private_key_without_0x_prefix
FUJI_RPC=https://api.avax-test.network/ext/bc/C/rpc
```

Compile and test contracts:
```bash
npx hardhat compile
npx hardhat test
```

Deploy to Avalanche Fuji testnet:
```bash
npx hardhat run scripts/deploy.js --network avaxFuji
npx hardhat run scripts/deploy-escrow.js --network avaxFuji
```

### 3. Setup Frontend

```bash
cd ../frontend
npm install
```

Create `.env` file:
```bash
# Avalanche Fuji Testnet Configuration
VITE_NETWORK_ID=43113
VITE_CHAIN_ID=43113
VITE_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc

# Contract Addresses (Fuji Testnet)
VITE_CONTRACT_ADDRESS=0xE6D5bB890324c43b3C673f49fCF007e33509EA65
VITE_ESCROW_ADDRESS=0x9c51f2BA9774a173811E2df30Ee84E3Dc6526DAE
VITE_USDC_ESCROW_ADDRESS=0x3b22A7b2465342982c0F32Bb4DEdFc1B8e5e3F9e

# Supabase Configuration (Required for task posting/management)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# API Configuration
VITE_MAPBOX_API=your_mapbox_token_here
VITE_PRIVY_APP_ID=your_privy_app_id_here
```

Start development server:
```bash
npm run dev
```

## 🔧 Configuration

### Environment Variables

#### Smart Contracts (.env)
- `DEPLOYER_KEY`: Your wallet private key for deployment (without 0x prefix)
- `FUJI_RPC`: Avalanche Fuji RPC URL

#### Frontend (.env)
- `VITE_MAPBOX_API`: Mapbox access token for maps
- `VITE_CONTRACT_ADDRESS`: Deployed coderCafe contract address
- `VITE_ESCROW_ADDRESS`: Deployed TaskEscrow contract address
- `VITE_USDC_ESCROW_ADDRESS`: Deployed USDCEscrow contract address
- `VITE_NETWORK_ID`: Avalanche Fuji network ID (43113)
- `VITE_CHAIN_ID`: Chain ID for Avalanche Fuji (43113)
- `VITE_RPC_URL`: Avalanche Fuji RPC URL
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `VITE_PRIVY_APP_ID`: Privy app ID for wallet authentication

### API Keys Setup

1. **Supabase**: Create a project at [supabase.com](https://supabase.com/) for database and task management
   - Get your project URL and anon key from Settings > API
2. **Mapbox**: Get a free API key at [mapbox.com](https://www.mapbox.com/)
3. **Privy**: Set up wallet authentication at [privy.io](https://privy.io/)
4. **Avalanche Fuji Faucet**: Get testnet AVAX at [faucet.avax.network](https://faucet.avax.network/)
5. **USDC Fuji Faucet**: Get testnet USDC at [faucet.circle.com](https://faucet.circle.com/) (select Avalanche Fuji)
6. **Snowtrace**: View transactions at [testnet.snowtrace.io](https://testnet.snowtrace.io/)

## ⚡ 0xGasless Integration

coder cafe now supports gasless transactions through 0xGasless smart accounts, providing a seamless user experience:

### Features
- **Smart Account Wallets**: Users can interact with contracts without holding AVAX for gas
- **Seamless UX**: No need to worry about gas fees or network tokens
- **Fallback Support**: Automatic fallback to regular wallet transactions if needed

### Usage
```javascript
import { initSmartAccount, fundEscrowGasless } from './lib/agentkit.js';

// Initialize smart account
const { smartAccountClient } = await initSmartAccount();

// Fund escrow gaslessly (user-funded on Fuji testnet)
const result = await fundEscrowGasless(
  smartAccountClient,
  contractAddress,
  projectId,
  developerAddress,
  "0.1" // AVAX amount
);
```

## 📋 Smart Contract Features

### Core Functions

- `fund(projectId, developer)`: Fund escrow for a specific project and developer
- `release(projectId)`: Release escrow funds to the developer
- `cancel(projectId)`: Cancel escrow and refund the client
- `getEscrow(projectId)`: Get escrow details for a project

### Security Features

- Escrow system for secure payments
- Role-based access control
- Emergency pause functionality
- Anti-reentrancy protection

## 🎯 Usage Examples

### Posting a Project

```javascript
// Frontend interaction
const tx = await coderCafeContract.createProject(
  "Build React Dashboard",
  "Need a modern admin dashboard with charts and data visualization",
  "Remote",
  "Frontend Development",
  deadline,
  { value: ethers.utils.parseEther("0.5") }
);
```

### Accepting a Project

```javascript
const tx = await coderCafeContract.acceptProject(projectId);
```

## 🛣️ Roadmap

- [ ] **Phase 1**: Core marketplace functionality ✅
- [ ] **Phase 2**: Developer profiles and portfolio showcase
- [ ] **Phase 3**: Code review and quality assurance system
- [ ] **Phase 4**: Multi-token payments (USDC, DAI)
- [ ] **Phase 5**: Mobile app (React Native)
- [ ] **Phase 6**: Integration with GitHub/GitLab
- [ ] **Phase 7**: DAO governance for disputes

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -am 'Add some feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔍 Testing

### Smart Contracts
```bash
cd smart-contracts
npx hardhat test
npx hardhat coverage
```

### Frontend
```bash
cd frontend
npm test
npm run test:e2e
```

## 📊 Architecture

```mermaid
graph TB
    A[User] --> B[React Frontend]
    B --> C[Ethers.js]
    C --> D[coder cafe Contract]
    D --> E[Ethereum Blockchain]
    B --> F[Mapbox Maps]
    B --> G[Wallet Provider]
```

## 🆘 Support

- **Documentation**: [docs.codercafe.dev](https://docs.codercafe.dev)
- **Discord**: [Join our community](https://discord.gg/codercafe)
- **Twitter**: [@coderCafe](https://twitter.com/coderCafe)
- **Email**: support@codercafe.dev

## 🏆 Acknowledgments

- OpenZeppelin for secure smart contract patterns
- Hardhat for development framework
- React and Vite for frontend framework
- Mapbox for location services

---

**Built with ❤️ for the decentralized future**

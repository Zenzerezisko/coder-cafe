// Configuration for API keys and smart contract
export const config = {
  // Mapbox
  mapboxToken: import.meta.env.VITE_MAPBOX_API,
  
  // Wallet providers
  dynamicKey: import.meta.env.VITE_DYNAMIC_KEY,
  privyAppId: import.meta.env.VITE_PRIVY_APP_ID,
  
  // Smart Contract
  contractAddress: import.meta.env.VITE_CONTRACT_ADDRESS,
  networkId: import.meta.env.VITE_NETWORK_ID || '43113', // Avalanche Fuji testnet
  rpcUrl: import.meta.env.VITE_RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc',
  
  // API
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  
  // Network configurations
  networks: {
    sepolia: {
      chainId: '0xaa36a7',
      chainName: 'Sepolia Test Network',
      rpcUrls: ['https://sepolia.infura.io/v3/YOUR_INFURA_KEY'],
      blockExplorerUrls: ['https://sepolia.etherscan.io/'],
      nativeCurrency: {
        name: 'ETH',
        symbol: 'ETH',
        decimals: 18,
      },
    },
    avaxFuji: {
      chainId: '0xa869', // 43113 in hex
      chainName: 'Avalanche Fuji Testnet',
      rpcUrls: ['https://api.avax-test.network/ext/bc/C/rpc'],
      blockExplorerUrls: ['https://testnet.snowtrace.io/'],
      nativeCurrency: {
        name: 'AVAX',
        symbol: 'AVAX',
        decimals: 18,
      },
    },
  }
};

export default config;

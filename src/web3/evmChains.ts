export type EvmChain = {
  chainId: string;
  chainName: string;
  rpcUrl: string;
  symbol: string;
};

export const chainOptions: EvmChain[] = [
  {
    chainId: 'eip155:1',
    chainName: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
    symbol: 'ETH',
  },
  {
    chainId: 'eip155:43114',
    chainName: 'Avalanche C-Chain',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    symbol: 'AVAX',
  },
  {
    chainId: 'eip155:8453',
    chainName: 'Base',
    rpcUrl: 'https://mainnet.base.org',
    symbol: 'ETH',
  },
  {
    chainId: 'eip155:137',
    chainName: 'Polygon',
    rpcUrl: 'https://polygon-rpc.com',
    symbol: 'MATIC',
  },
  {
    chainId: 'eip155:56',
    chainName: 'BNB Smart Chain',
    rpcUrl: 'https://bsc-dataseed.binance.org',
    symbol: 'BNB',
  },
];

export const defaultChain = chainOptions[0];

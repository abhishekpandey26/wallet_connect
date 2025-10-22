// Global type declarations for MyApp

declare module '@solana-mobile/mobile-wallet-adapter-walletlib' {
  export function createDefaultAuthorizationResultCache(): any;
}

declare module '@web3modal/react-native' {
  import {ReactNode} from 'react';
  import {Config} from 'wagmi';

  export function createWeb3Modal(config: any): void;
  export function defaultWagmiConfig(config: any): Config;
  export function useWeb3Modal(): {open: () => void};
  export function Web3Modal(): ReactNode;
}

// Add any other global type declarations here

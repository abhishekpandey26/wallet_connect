import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import {PublicKey} from '@solana/web3.js';
import {
  transact,
  SolanaMobileWalletAdapterProtocolError,
} from '@solana-mobile/mobile-wallet-adapter-protocol';
import {createDefaultAuthorizationResultCache} from '@solana-mobile/mobile-wallet-adapter-walletlib';

type SolanaAccount = {
  publicKey: PublicKey;
  label?: string;
};

type SolanaContextType = {
  account: SolanaAccount | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  isConnected: boolean;
};

const SolanaContext = createContext<SolanaContextType | undefined>(undefined);

const authorizationCache = createDefaultAuthorizationResultCache();

type Props = {
  children: ReactNode;
  adapters?: any[];
};

export const SolanaProvider: React.FC<Props> = ({children}) => {
  const [account, setAccount] = useState<SolanaAccount | null>(null);

  const connect = useCallback(async () => {
    try {
      const result = await transact(async mobileWallet => {
        const existingAuth = await authorizationCache.get();
        if (existingAuth) {
          return existingAuth;
        }

        const authResult = await mobileWallet.authorize({
          identity: {
            uri: 'https://example.org',
          },
          cluster: 'mainnet-beta',
        });

        await authorizationCache.set(authResult as any);
        return authResult;
      });

      if (result && result.accounts && result.accounts.length > 0) {
        const firstAccount = result.accounts[0];
        setAccount({
          publicKey: new PublicKey(firstAccount.address),
          label: firstAccount.label,
        });
      }
    } catch (error) {
      if (error instanceof SolanaMobileWalletAdapterProtocolError) {
        if (error.code !== 'ERROR_ABORTED') {
          throw error;
        }
      } else {
        throw error;
      }
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await transact(async mobileWallet => {
        const auth = await authorizationCache.get();
        if (auth && auth.authToken) {
          await mobileWallet.deauthorize({auth_token: auth.authToken});
          await authorizationCache.clear();
        }
      });
      setAccount(null);
    } catch (error) {
      console.error('Disconnect error:', error);
      setAccount(null);
    }
  }, []);

  const value: SolanaContextType = {
    account,
    connect,
    disconnect,
    isConnected: !!account,
  };

  return (
    <SolanaContext.Provider value={value}>{children}</SolanaContext.Provider>
  );
};

export const useSolanaProvider = (): SolanaContextType => {
  const context = useContext(SolanaContext);
  if (!context) {
    throw new Error('useSolanaProvider must be used within SolanaProvider');
  }
  return context;
};

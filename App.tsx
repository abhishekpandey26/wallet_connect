import 'react-native-url-polyfill/auto';

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import {
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// EVM Dependencies
import { createWeb3Modal, defaultWagmiConfig, Web3Modal, useWeb3Modal } from '@web3modal/react-native';
import { WagmiConfig, useAccount, useDisconnect } from 'wagmi';
import { mainnet, polygon, arbitrum } from 'wagmi/chains';

// Solana Dependencies
import { SolanaProvider, useSolanaProvider, SolanaMobileWalletAdapter } from '@solana-mobile/wallet-adapter-mobile';
import { clusterApiUrl, Connection } from '@solana/web3.js';


import { mockLogin, mockRegister } from './src/services/mockAuth';

// -- CONFIGURATION --------------------------------------------------

const projectId = 'b5f59b62f46c8f9f155e7221f936a629';

const metadata = {
  name: 'MyApp Web3 Demo',
  description: 'Demo for EVM + Solana wallet connection',
  url: 'https://example.org',
  icons: ['https://walletconnect.com/walletconnect-logo.png'],
  redirect: {
    native: 'myapp://',
  }
};

const chains = [mainnet, polygon, arbitrum];

const wagmiConfig = defaultWagmiConfig({ chains, projectId, metadata });

createWeb3Modal({
  projectId,
  chains,
  wagmiConfig,
  enableAnalytics: true,
});

const STORAGE_KEYS = {
  USER: 'demo-user',
  SOLANA_SESSION: 'demo-solana-session',
};

// -- TYPES ----------------------------------------------------------
type UserState =
  | {
      id: string;
      walletAddress: string;
      chainId: string;
      token: string;
      name?: string;
    }
  | null;

// -- COMPONENTS -----------------------------------------------------

const WalletButton = ({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.button} onPress={onPress}>
    <Text style={styles.buttonLabel}>{label}</Text>
  </TouchableOpacity>
);

const App = () => {
  const [user, setUser] = useState<UserState>(null);

  // EVM Hooks
  const { open } = useWeb3Modal();
  const { address, isConnected, chainId } = useAccount();
  const { disconnect } = useDisconnect();

  // Solana Hooks
  const { account, connect, disconnect: solanaDisconnect } = useSolanaProvider();

  useEffect(() => {
    const bootstrap = async () => {
      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };
    bootstrap().catch(console.error);
  }, []);

  // EVM Login/Logout
  useEffect(() => {
    if (isConnected && address && chainId) {
        handleEvmLogin(address, `eip155:${chainId}`);
    } else if (!isConnected && user) {
        handleEvmLogout();
    }
  }, [isConnected, address, chainId]);


  const handleLoginSuccess = useCallback(async (payload: UserState) => {
    setUser(payload);
    if (payload) {
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(payload));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, []);

  const handleEvmLogout = useCallback(async () => {
    await handleLoginSuccess(null);
  }, [handleLoginSuccess]);

  const handleEvmLogin = useCallback(
    async (address: string, chainId: string) => {
      if (user?.walletAddress === address) return;
      try {
        const loginResponse = await mockLogin(address);
        if (loginResponse.status === 'success' && loginResponse.data) {
          await handleLoginSuccess({
            id: loginResponse.data.id,
            walletAddress: address,
            chainId,
            token: loginResponse.data.token,
            name: loginResponse.data.name,
          });
          Alert.alert('Login Successful',`Welcome back, ${loginResponse.data.name}!`);
          return;
        }

        if (loginResponse.status === 'not_found') {
          const registerResponse = await mockRegister(address);
          if (registerResponse.status === 'success' && registerResponse.data) {
            await handleLoginSuccess({
              id: registerResponse.data.id,
              walletAddress: address,
              chainId,
              token: registerResponse.data.token,
              name: registerResponse.data.name,
            });
            Alert.alert('Account Created','Profile updated from referral flow.');
            return;
          }
        }

        Alert.alert('Login Failed', loginResponse.message ?? 'Unknown error');
      } catch (error) {
        Alert.alert('Login Failed', (error as Error).message);
      }
    },
    [handleLoginSuccess, user],
  );

  const handleEvmDisconnect = useCallback(async () => {
    disconnect();
  }, [disconnect]);

  const handleSolanaConnect = useCallback(async () => {
    try {
        await connect();
    } catch(error) {
        Alert.alert('Solana Connection Error', (error as Error).message)
    }
  }, [connect]);

  const Header = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Web3 Wallet Demo</Text>
      {user ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Active EVM Wallet</Text>
          <Text style={styles.infoValue}>{user.walletAddress}</Text>
          <Text style={styles.infoLabel}>Chain</Text>
          <Text style={styles.infoValue}>{user.chainId}</Text>
        </View>
      ) : (
        <Text style={styles.subtitle}>Connect an EVM or Solana wallet</Text>
      )}
    </View>
  );

  const renderControls = () => (
    <View style={styles.controls}>
      <WalletButton label="Connect EVM Wallet" onPress={() => open()} />
      {user && (
        <WalletButton
          label="Disconnect EVM Wallet"
          onPress={handleEvmDisconnect}
        />
      )}
      <WalletButton label="Connect Solana Wallet" onPress={handleSolanaConnect} />
      {account && (
        <WalletButton
          label="Disconnect Solana Wallet"
          onPress={() => solanaDisconnect()}
        />
      )}
    </View>
  );

  const renderSolanaSession = () => {
    if (!account) return null;
    return (
        <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Active Solana Wallet</Text>
            <Text style={styles.infoValue}>{account.publicKey.toBase58()}</Text>
        </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Header />
      {renderControls()}
      {renderSolanaSession()}
    </SafeAreaView>
  );
};

const AppWithProviders = () => {
    const adapters = useMemo(() => [new SolanaMobileWalletAdapter()], []);
    return (
      <SolanaProvider adapters={adapters} >
          <WagmiConfig config={wagmiConfig}>
            <App />
            <Web3Modal />
          </WagmiConfig>
      </SolanaProvider>
    )
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    padding: 24,
  },
  header: {
    marginTop: 16,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 16,
    color: '#bbbbbb',
    marginTop: 4,
  },
  infoCard: {
    marginTop: 12,
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#888888',
  },
  infoValue: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
    marginBottom: 8,
  },
  controls: {
    flexDirection: 'column',
    gap: 12,
  },
  button: {
    backgroundColor: '#1e88e5',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default AppWithProviders;

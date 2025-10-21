import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AuthorizeDappReply,
  AuthorizeDappRequest,
  DeauthorizeDappRequest,
  MobileWallet,
  SolanaMobileWalletAdapterProtocolError,
  transact,
} from '@solana-mobile/mobile-wallet-adapter-protocol';
import {createDefaultAuthorizationResultCache} from '@solana-mobile/mobile-wallet-adapter-walletlib';
import {PublicKey} from '@solana/web3.js';

type AuthorizationResult = {
  account: {
    publicKey: Uint8Array;
    label?: string;
  };
  authToken: string;
};

export type SolanaSession = {
  publicKey: string;
  label?: string;
  authToken: string;
};

const authorizationCache = createDefaultAuthorizationResultCache();

const SOLANA_WALLETS: {name: string; deeplink: string}[] = [
  {
    name: 'Phantom',
    deeplink: 'phantom://',
  },
  {
    name: 'Solflare',
    deeplink: 'solflare://',
  },
];

type Props = {
  appIdentity: string;
  onClose: () => void;
  onSessionUpdate: (session: SolanaSession | null) => void;
};

const SolanaModal: React.FC<Props> = ({appIdentity, onClose, onSessionUpdate}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [availableWallets, setAvailableWallets] = useState<typeof SOLANA_WALLETS>(
    [],
  );

  useEffect(() => {
    // In a real app we would detect installed wallets via deep link canOpenURL.
    // For this mock we show both options.
    setAvailableWallets(SOLANA_WALLETS);
  }, []);

  const handleAuthorize = useCallback(async () => {
    try {
      setIsProcessing(true);
      const result = await transact(async mobileWallet => {
        const existingAuthorization = await authorizationCache.get();
        if (existingAuthorization) {
          return existingAuthorization;
        }

        const authResult = await authorizeDapp(mobileWallet, appIdentity);
        await authorizationCache.set(authResult);
        return authResult;
      });

      const publicKeyString = new PublicKey(result.account.publicKey).toBase58();
      onSessionUpdate({
        publicKey: publicKeyString,
        label: result.account.label,
        authToken: result.authToken,
      });
      onClose();
    } catch (error) {
      if (error instanceof SolanaMobileWalletAdapterProtocolError) {
        if (error.code !== 'ERROR_ABORTED') {
          Alert.alert('Solana Wallet Error', error.message);
        }
      } else if (error instanceof Error) {
        Alert.alert('Solana Wallet Error', error.message);
      }
    } finally {
      setIsProcessing(false);
    }
  }, [appIdentity, onClose, onSessionUpdate]);

  const handleDeauthorize = useCallback(async () => {
    try {
      setIsProcessing(true);
      await transact(async mobileWallet => {
        const auth = await authorizationCache.get();
        if (!auth) {
          return;
        }
        await deauthorizeDapp(mobileWallet, auth.authToken);
        await authorizationCache.clear();
      });
      onSessionUpdate(null);
      onClose();
    } catch (error) {
      Alert.alert('Solana Wallet Error', (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  }, [onClose, onSessionUpdate]);

  const renderWalletOptions = useMemo(
    () =>
      availableWallets.map(wallet => (
        <View key={wallet.name} style={styles.walletOption}>
          <Text style={styles.walletName}>{wallet.name}</Text>
          <TouchableOpacity style={styles.openButton} onPress={handleAuthorize}>
            <Text style={styles.openButtonLabel}>
              {isProcessing ? 'Connecting…' : 'Connect'}
            </Text>
          </TouchableOpacity>
        </View>
      )),
    [availableWallets, handleAuthorize, isProcessing],
  );

  return (
    <SafeAreaView style={styles.backdrop}>
      <View style={styles.modalContainer}>
        <Text style={styles.title}>Solana Wallets</Text>
        <Text style={styles.subtitle}>
          Connect using the Solana Mobile Stack compatible wallet.
        </Text>
        <ScrollView contentContainerStyle={styles.walletContainer}>
          {renderWalletOptions}
        </ScrollView>
        <TouchableOpacity style={styles.disconnectButton} onPress={handleDeauthorize}>
          <Text style={styles.disconnectLabel}>Disconnect</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeLabel}>Close</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SolanaModal;

async function authorizeDapp(mobileWallet: MobileWallet, identityUri: string) {
  const request: AuthorizeDappRequest = {
    identityUri,
    identityIcon: undefined,
    cluster: 'mainnet-beta',
  };
  const response: AuthorizeDappReply = await mobileWallet.authorizeDapp(request);
  return response as AuthorizationResult;
}

async function deauthorizeDapp(mobileWallet: MobileWallet, authToken: string) {
  const request: DeauthorizeDappRequest = {
    authToken,
  };
  await mobileWallet.deauthorizeDapp(request);
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#0a0a0a',
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#bbbbbb',
    marginTop: 4,
  },
  walletContainer: {
    marginTop: 16,
    gap: 12,
  },
  walletOption: {
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  openButton: {
    backgroundColor: '#1e88e5',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  openButtonLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
  disconnectButton: {
    marginTop: 16,
    backgroundColor: '#8e24aa',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  disconnectLabel: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
  closeButton: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 10,
  },
  closeLabel: {
    color: '#e0e0e0',
    fontSize: 16,
  },
});
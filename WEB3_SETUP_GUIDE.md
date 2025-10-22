# Web3 Wallet Integration Guide (Hinglish)

## 🎯 Kya Implement Hua Hai?

Aapke React Native app mein ab complete Web3 wallet integration ready hai:

### 1. **EVM Wallet Support** (Ethereum & Compatible Chains)
- **Wallets**: MetaMask, Rainbow, Coinbase Wallet, Trust Wallet, etc.
- **Chains**: Ethereum, Polygon, Arbitrum
- **Library**: WalletConnect v2 via @web3modal/react-native + wagmi

### 2. **Solana Wallet Support**
- **Wallets**: Phantom, Solflare
- **Library**: Solana Mobile Wallet Adapter
- **Features**: Connect, disconnect, authorize dApps

### 3. **Auto Login/Logout System**
- Wallet connect hote hi automatic login
- Wallet disconnect par automatic logout
- Persistent user state (AsyncStorage mein save)

---

## 📁 Project Structure

```
MyApp/
├── App.tsx                          # Main app with providers
├── src/
│   ├── solana/
│   │   ├── SolanaProvider.tsx       # Custom Solana context provider
│   │   └── SolanaModal.tsx          # Solana wallet selection modal
│   ├── web3/
│   │   └── evmChains.ts             # EVM chain configurations
│   └── services/
│       └── mockAuth.ts              # Mock login/register API
└── types/
    └── index.d.ts                   # TypeScript declarations
```

---

## 🚀 Kaise Kaam Karta Hai?

### **EVM Login Flow:**

1. **User "Connect EVM Wallet" button press karta hai**
   ```
   → Web3Modal open hota
   → User apna wallet select karta (MetaMask, etc.)
   → Wallet app open hota
   → User approve karta
   ```

2. **Connection successful hone ke baad:**
   ```
   → wagmi hook (useAccount) detect karta connected state
   → App.tsx mein useEffect trigger hota
   → handleEvmLogin() function call hota
   → mockLogin(walletAddress) API call
   ```

3. **Login Response:**
   - **Agar user registered hai:**
     ```
     → User data + token milta
     → Redux/state mein save (AsyncStorage)
     → "Welcome back!" alert
     ```
   - **Agar user naya hai:**
     ```
     → mockRegister() call hota
     → New user create
     → "Account Created" alert
     ```

### **Solana Login Flow:**

1. **User "Connect Solana Wallet" press karta**
   ```
   → useSolanaProvider().connect() call
   → Solana Mobile Wallet Adapter trigger
   → User wallet choose karta (Phantom/Solflare)
   ```

2. **Authorization:**
   ```
   → mobileWallet.authorize() call
   → User wallet mein approve karta
   → Public key milta
   → State mein save
   ```

### **Logout Flow:**

```
Wallet disconnect → useEffect detect → handleEvmLogout()
→ State clear → AsyncStorage clear → "Logout Successfully"
```

---

## 🔧 Configuration

### **1. Web3Modal Project ID**
App.tsx line 36:
```typescript
const projectId = 'b5f59b62f46c8f9f155e7221f936a629';
```
**Important:** Production ke liye apna khud ka Project ID lena padega:
- Visit: https://cloud.walletconnect.com/
- New project create karo
- Project ID copy karke yahan paste karo

### **2. Supported Chains**
App.tsx line 48:
```typescript
const chains = [mainnet, polygon, arbitrum];
```
Aur chains add karne ke liye:
```typescript
import { mainnet, polygon, arbitrum, bsc, avalanche } from 'wagmi/chains';
const chains = [mainnet, polygon, arbitrum, bsc, avalanche];
```

### **3. Backend API Integration**
Currently mock API use ho raha hai (`src/services/mockAuth.ts`).

**Real API integrate karne ke liye:**

```typescript
// src/services/mockAuth.ts ko replace karo:

export async function mockLogin(walletAddress: string): Promise<LoginResponse> {
  try {
    const response = await fetch('https://your-api.com/v1/user/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ walletAddress }),
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return {
        status: 'success',
        data: {
          id: data.id,
          walletAddress: data.walletAddress,
          name: data.name,
          token: data.accessToken,
        },
      };
    } else if (response.status === 404) {
      return {
        status: 'not_found',
        message: 'User not found',
      };
    }
    
    return {
      status: 'error',
      message: data.message || 'Login failed',
    };
  } catch (error) {
    return {
      status: 'error',
      message: (error as Error).message,
    };
  }
}
```

---

## 📱 Testing

### **Android:**
```bash
npm run android
```

### **iOS:**
```bash
npm run ios
```

### **Test Flow:**
1. App open karo
2. "Connect EVM Wallet" button press karo
3. MetaMask (ya koi wallet) select karo
4. Approve connection
5. Check: User info display hona chahiye
6. "Disconnect" press karo
7. Check: User info clear hona chahiye

---

## 🐛 Common Issues & Solutions

### **1. Metro Bundler Error**
```bash
# Cache clear karo
npm start -- --reset-cache
```

### **2. Native Module Not Found**
```bash
# iOS ke liye:
cd ios && pod install && cd ..

# Android ke liye:
cd android && ./gradlew clean && cd ..
```

### **3. WalletConnect Connection Fail**
- Check internet connection
- Verify Project ID valid hai
- Wallet app latest version hai

### **4. Solana Connection Not Working**
- Ensure Phantom/Solflare wallet installed hai
- Check device Android 6+ hai (Solana Mobile Stack requirement)

---

## 🎨 UI Customization

### **Web3Modal Theme:**
App.tsx mein add karo:
```typescript
createWeb3Modal({
  projectId,
  chains,
  wagmiConfig,
  enableAnalytics: true,
  themeMode: 'dark',           // 'dark' | 'light'
  themeVariables: {
    '--w3m-accent-color': '#1e88e5',
    '--w3m-background-color': '#050505',
  },
});
```

### **Button Styles:**
App.tsx line 302 se customize karo:
```typescript
button: {
  backgroundColor: '#1e88e5',  // Change color
  paddingVertical: 14,
  borderRadius: 10,
  alignItems: 'center',
},
```

---

## 🔐 Security Best Practices

1. **Private Keys:**
   - NEVER store private keys in app
   - Wallet handles sab security

2. **Token Storage:**
   - AsyncStorage mein encrypted storage use karo (production mein)
   - Consider: react-native-keychain for sensitive data

3. **API Calls:**
   - Always HTTPS use karo
   - Token expiry handle karo
   - Rate limiting implement karo

4. **User Verification:**
   ```typescript
   // Wallet ownership verify karne ke liye:
   const message = `Sign this message to verify: ${Date.now()}`;
   const signature = await signer.signMessage(message);
   // Backend pe verify karo
   ```

---

## 📚 Additional Resources

- **WalletConnect Docs:** https://docs.walletconnect.com/
- **Wagmi Docs:** https://wagmi.sh/
- **Solana Mobile:** https://solanamobile.com/developers
- **Web3Modal:** https://docs.walletconnect.com/web3modal/about

---

## 🆘 Help & Support

**TypeScript Errors:**
```bash
npx tsc --noEmit
```

**Lint Errors:**
```bash
npm run lint
```

**Agar koi issue aaye toh:**
1. Error message carefully padho
2. Package versions check karo
3. Node modules reinstall: `rm -rf node_modules && npm install`
4. Cache clear: `npm start -- --reset-cache`

---

## ✅ Checklist

- [x] EVM wallets integrate hue
- [x] Solana wallets integrate hue
- [x] Auto login/logout working
- [x] TypeScript errors fix
- [x] Mock API ready
- [ ] Real backend API integrate karo (TODO)
- [ ] Production mein deploy karo
- [ ] Security audit karwao

---

**Happy Coding! 🚀**

Agar aur kuch chahiye ya koi confusion hai toh batao!

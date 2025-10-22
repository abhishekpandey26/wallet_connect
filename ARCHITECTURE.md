# Architecture Overview (Hinglish)

## 🏗️ Component Structure

```
┌─────────────────────────────────────────────────┐
│              App.tsx (Root)                      │
│                                                  │
│  ┌────────────────────────────────────────┐     │
│  │      SolanaProvider                     │     │
│  │   (Custom Context Provider)             │     │
│  │                                         │     │
│  │  ┌──────────────────────────────────┐  │     │
│  │  │     WagmiConfig                   │  │     │
│  │  │   (EVM Wallet Provider)           │  │     │
│  │  │                                   │  │     │
│  │  │  ┌─────────────────────────────┐ │  │     │
│  │  │  │      App Component          │ │  │     │
│  │  │  │   - useAccount (wagmi)      │ │  │     │
│  │  │  │   - useSolanaProvider       │ │  │     │
│  │  │  │   - Login/Logout Logic      │ │  │     │
│  │  │  └─────────────────────────────┘ │  │     │
│  │  │                                   │  │     │
│  │  │  Web3Modal (UI Component)        │  │     │
│  │  └──────────────────────────────────┘  │     │
│  └────────────────────────────────────────┘     │
└─────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### **EVM Wallet Connection:**

```
User Action
    ↓
open() → Web3Modal
    ↓
User selects wallet (MetaMask, etc.)
    ↓
WalletConnect protocol
    ↓
Wallet app authorization
    ↓
useAccount hook updates
    ↓
useEffect triggers
    ↓
handleEvmLogin(address)
    ↓
mockLogin API call
    ↓
┌─────────────┐
│ User Found? │
└──────┬──────┘
       │
    Yes│        No
       ↓        ↓
   Login    Register
     ↓          ↓
     └────┬─────┘
          ↓
    setUser(data)
          ↓
    AsyncStorage.setItem
          ↓
    UI Update
```

### **Solana Wallet Connection:**

```
User Action
    ↓
connect() → SolanaProvider
    ↓
transact() → Mobile Wallet Adapter
    ↓
User selects wallet (Phantom/Solflare)
    ↓
mobileWallet.authorize()
    ↓
User approves in wallet app
    ↓
Authorization result
    ↓
setAccount({publicKey, label})
    ↓
UI Update
```

---

## 📦 State Management

### **User State (AsyncStorage):**
```typescript
{
  id: string,
  walletAddress: string,
  chainId: string,
  token: string,
  name?: string
}
```

### **Solana State (Context):**
```typescript
{
  account: {
    publicKey: PublicKey,
    label?: string
  } | null,
  isConnected: boolean
}
```

---

## 🔐 Authentication Flow

```
┌──────────────────────────────────────────────────┐
│                                                   │
│  1. Wallet Connect                                │
│     ↓                                             │
│  2. Get Wallet Address                            │
│     ↓                                             │
│  3. Backend API Call                              │
│     POST /v1/user/login                           │
│     { walletAddress: "0x..." }                    │
│     ↓                                             │
│  4. Response Check                                │
│     ├─ 200: User Exists → Token                   │
│     │   └─ Save + Redirect                        │
│     │                                             │
│     └─ 404: New User                              │
│         └─ POST /v1/user/register                 │
│             { walletAddress, referralCode }       │
│             └─ Save + Show Profile Edit           │
│                                                   │
│  5. Token Storage                                 │
│     AsyncStorage + State                          │
│                                                   │
│  6. API Calls Use Token                           │
│     Authorization: Bearer {token}                 │
│                                                   │
└──────────────────────────────────────────────────┘
```

---

## 🧩 Key Hooks & Functions

### **wagmi Hooks (EVM):**
```typescript
useAccount()       // Get connected wallet address, status
useDisconnect()    // Disconnect wallet
useWeb3Modal()     // Open wallet selection modal
```

### **Custom Hooks (Solana):**
```typescript
useSolanaProvider()  // Get account, connect, disconnect
  ↳ account          // Current Solana account
  ↳ connect()        // Connect to Solana wallet
  ↳ disconnect()     // Disconnect Solana wallet
  ↳ isConnected      // Connection status
```

### **Auth Functions:**
```typescript
handleEvmLogin(address, chainId)
  ↳ mockLogin(address)
  ↳ mockRegister(address)
  ↳ setUser(data)

handleEvmLogout()
  ↳ setUser(null)
  ↳ AsyncStorage.removeItem()
```

---

## 🎯 Key Integration Points

### **1. Wallet Connection:**
- **EVM:** WalletConnect v2 protocol
- **Solana:** Mobile Wallet Adapter protocol

### **2. Session Management:**
- **Storage:** AsyncStorage (React Native)
- **Persistence:** User state survives app restart

### **3. Authentication:**
- **Method:** Wallet address-based
- **Backend:** REST API (currently mocked)

### **4. Chain Support:**
- **EVM:** Ethereum, Polygon, Arbitrum (configurable)
- **Solana:** Mainnet-beta, Devnet (configurable)

---

## 🔧 Customization Points

| Component | File | What to Change |
|-----------|------|----------------|
| **Supported EVM Chains** | `App.tsx:48` | Add/remove chains |
| **Project ID** | `App.tsx:36` | WalletConnect project ID |
| **Backend API** | `src/services/mockAuth.ts` | Replace mock with real API |
| **UI Theme** | `App.tsx:52` | Web3Modal theme config |
| **Button Styles** | `App.tsx:262` | StyleSheet customization |
| **Solana Cluster** | `src/solana/SolanaProvider.tsx:51` | mainnet/devnet/testnet |

---

## 📊 Technology Stack

```
┌─────────────────────────────────────────┐
│           React Native                   │
├─────────────────────────────────────────┤
│  EVM Side          │   Solana Side      │
│  ──────────        │   ────────────     │
│  • wagmi           │   • @solana/web3.js│
│  • viem            │   • Mobile Wallet  │
│  • @web3modal      │     Adapter        │
│  • WalletConnect   │                    │
└─────────────────────────────────────────┘
            ↓
    ┌───────────────┐
    │  AsyncStorage  │ ← State Persistence
    └───────────────┘
            ↓
    ┌───────────────┐
    │  Your Backend  │ ← Authentication
    │  REST API      │
    └───────────────┘
```

---

## 🚀 Deployment Considerations

### **Environment Variables:**
```
WALLETCONNECT_PROJECT_ID=your_project_id
API_BASE_URL=https://your-api.com
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

### **Production Checklist:**
- [ ] Replace mock auth with real backend
- [ ] Get production WalletConnect Project ID
- [ ] Configure proper error tracking (Sentry, etc.)
- [ ] Add rate limiting for API calls
- [ ] Implement token refresh mechanism
- [ ] Add analytics (wallet connection events)
- [ ] Security audit for wallet interactions
- [ ] Test on real devices with real wallets

---

**Architecture designed to be:**
- ✅ Modular
- ✅ Scalable
- ✅ Easy to maintain
- ✅ Production-ready with minimal changes

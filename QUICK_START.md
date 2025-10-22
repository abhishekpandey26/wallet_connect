# Quick Start Guide 🚀

## ✅ Setup Complete!

Aapka Web3 wallet integration **ready hai**! Ab bas app run karo:

## 📱 Run Karne Ke Steps:

### Android:
```bash
npm run android
```

### iOS:
```bash
npm run ios
```

## 🎮 Testing:

1. **App open karo**
2. **"Connect EVM Wallet" press karo**
   - MetaMask ya koi wallet select karo
   - Connection approve karo
   - ✅ User info display hoga

3. **"Connect Solana Wallet" press karo**
   - Phantom ya Solflare select karo
   - Authorize karo
   - ✅ Solana address display hoga

4. **Disconnect buttons test karo**
   - Logout properly hona chahiye

## 📄 Complete Documentation:
`WEB3_SETUP_GUIDE.md` file dekho detailed explanation ke liye.

## 🔧 Agar Error Aaye:

```bash
# Cache clear
npm start -- --reset-cache

# iOS pods reinstall
cd ios && pod install && cd ..

# Android clean
cd android && ./gradlew clean && cd ..
```

## 💡 Key Files:

- **App.tsx** - Main app logic
- **src/solana/SolanaProvider.tsx** - Solana wallet handler
- **src/services/mockAuth.ts** - Login/register (replace with real API)

---

**All Done! Happy Testing! 🎉**

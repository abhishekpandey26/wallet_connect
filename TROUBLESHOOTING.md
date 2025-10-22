# Troubleshooting Guide 🔧

## ✅ Issue Fixed: Java Version Error

### Problem:
```
exception: java.lang.IllegalArgumentException: 25
Internal compiler error. See log for more details
```

### Solution Applied:
Android build ko Java 17 use karne ke liye configure kiya:

**File:** `android/gradle.properties`
```properties
org.gradle.java.home=/Library/Java/JavaVirtualMachines/temurin-17.jdk/Contents/Home
```

**Steps taken:**
1. Java 17 install tha (already present)
2. Gradle properties update kiya
3. `./gradlew clean` run kiya
4. App successfully build hua

---

## 🐛 Common Issues & Solutions

### 1. Metro Bundler Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::8081
```

**Solution:**
```bash
# Kill existing Metro process
npx react-native start --reset-cache

# Or manually kill port 8081
lsof -ti:8081 | xargs kill -9
```

---

### 2. Android Build Failed - Cache Issue
```
BUILD FAILED in Xs
```

**Solution:**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

---

### 3. Module Not Found Error
```
Error: Unable to resolve module @web3modal/react-native
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install

# Clear Metro cache
npm start -- --reset-cache
```

---

### 4. iOS Build Failed - Pod Install Issue
```
CocoaPods could not find compatible versions
```

**Solution:**
```bash
cd ios
rm -rf Pods Podfile.lock
pod install --repo-update
cd ..
npm run ios
```

---

### 5. Wallet Connection Not Working

**Check:**
1. ✅ Internet connection active hai
2. ✅ Wallet app (MetaMask, Phantom) installed hai
3. ✅ WalletConnect Project ID valid hai (`App.tsx` line 36)
4. ✅ Device/emulator properly configured

**Debug:**
```typescript
// App.tsx mein logging add karo:
useEffect(() => {
  console.log('Connection status:', isConnected);
  console.log('Wallet address:', address);
}, [isConnected, address]);
```

---

### 6. TypeScript Errors After Changes

**Solution:**
```bash
# Check errors
npx tsc --noEmit

# If types missing, install them:
npm install --save-dev @types/[package-name]
```

---

### 7. App Crashes on Launch

**Check:**
1. **Metro bundler running hai?**
   ```bash
   npm start
   ```

2. **Clear app data:**
   - Android: Settings → Apps → MyApp → Clear Data
   - iOS: Delete app and reinstall

3. **Check logs:**
   ```bash
   # Android
   npx react-native log-android
   
   # iOS
   npx react-native log-ios
   ```

---

### 8. Gradle Daemon Issues

```
Could not connect to Kotlin compile daemon
```

**Solution:**
```bash
cd android
./gradlew --stop  # Stop all Gradle daemons
./gradlew clean
cd ..
npm run android
```

---

### 9. Java Version Conflicts

**Check current Java version:**
```bash
java -version
```

**List all installed Java versions:**
```bash
/usr/libexec/java_home -V
```

**Switch Java version temporarily:**
```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
```

**Permanent fix (already applied):**
- `android/gradle.properties` mein `org.gradle.java.home` set hai

---

### 10. Solana Wallet Not Connecting

**Requirements:**
- Android device with Android 6.0+ (API 23+)
- Phantom or Solflare wallet installed
- Proper deep linking configured

**Debug:**
```typescript
// src/solana/SolanaProvider.tsx mein logging:
connect().catch((error) => {
  console.error('Solana connection error:', error);
  Alert.alert('Error', error.message);
});
```

---

## 📱 Device-Specific Issues

### Android Emulator:

**Issue: Emulator too slow**
```bash
# Use ARM64 image instead of x86
# Or increase RAM in AVD Manager
```

**Issue: Wallet apps not working in emulator**
- Most wallet apps require real device
- Use mock data for emulator testing
- Or test on physical device

---

### iOS Simulator:

**Issue: Wallet apps not available**
- iOS Simulator doesn't support wallet apps
- Must test on real iOS device
- Use Xcode to deploy to device

---

## 🔍 Debugging Tips

### Enable Debug Mode:

**React Native Debugger:**
```bash
# Open developer menu:
# Android: Cmd + M (or Shake device)
# iOS: Cmd + D

# Select "Debug JS Remotely"
```

**Console Logs:**
```typescript
// Add strategic console.logs
console.log('User state:', user);
console.log('Wallet connected:', isConnected);
```

**React DevTools:**
```bash
npm install -g react-devtools
react-devtools
```

---

## 🆘 Still Having Issues?

1. **Check package versions:**
   ```bash
   npm list wagmi viem @web3modal/react-native
   ```

2. **Update dependencies:**
   ```bash
   npm update
   ```

3. **Nuclear option (full reset):**
   ```bash
   # Clean everything
   rm -rf node_modules
   rm -rf android/build
   rm -rf android/app/build
   rm -rf ios/build
   rm package-lock.json
   
   # Reinstall
   npm install
   
   # Android
   cd android && ./gradlew clean && cd ..
   
   # iOS
   cd ios && pod install && cd ..
   ```

4. **Check documentation:**
   - `WEB3_SETUP_GUIDE.md` - Complete setup guide
   - `ARCHITECTURE.md` - System architecture
   - `QUICK_START.md` - Quick start steps

---

## 📞 Getting Help

**If issue persist:**
1. Check error message carefully
2. Google the exact error
3. Check GitHub issues:
   - https://github.com/WalletConnect/web3modal/issues
   - https://github.com/wagmi-dev/wagmi/issues
   - https://github.com/solana-mobile/mobile-wallet-adapter/issues

4. Community help:
   - React Native Discord
   - Stack Overflow
   - WalletConnect Discord

---

**Last Updated:** After fixing Java 25 compatibility issue
**Status:** ✅ App running successfully on Android emulator

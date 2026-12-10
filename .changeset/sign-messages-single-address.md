---
'@wallet-ui/react-native-kit': patch
'@wallet-ui/react-native-web3js': patch
---

Fix `signMessages` listing the authorized address once per payload, which made Mobile Wallet Adapter wallets sign every message with the same account multiple times.

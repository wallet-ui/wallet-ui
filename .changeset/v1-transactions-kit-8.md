---
'@wallet-ui/core': minor
'@wallet-ui/react': minor
'@wallet-ui/react-native-kit': minor
'@wallet-ui/react-native-web3js': minor
---

Support Solana version 1 transactions.

**New**

- `useWalletUiTransactionVersions({ account })` and `getWalletUiAccountTransactionVersions(account)` in `@wallet-ui/react` return the transaction versions the connected wallet advertises, so an app can build a version 1 transaction only when the wallet supports it.
- `sendTransactions(instructions, options)` in `@wallet-ui/react-native-kit` accepts `version`, `computeUnitLimit`, `loadedAccountsDataSizeLimit` and `estimateResourceLimits`. It still builds version 0 by default; a version 1 message without explicit limits is simulated to fill them in, because a version 1 transaction without a compute unit limit is budgeted zero compute units.
- `mobileWallet()` accepts `estimateResourceLimits` and `getComputeUnitLimitFromEstimate`.
- The `SendTransactionsOptions` and `TransactionSignatures` types are exported from `@wallet-ui/react-native-kit`.

**Changed**

- The `mobileWallet()` client plugin now simulates each planned transaction message to estimate and set its compute unit limit (and, for version 1 messages, the loaded accounts data size limit) before signing, matching `rpcTransactionPlanExecutor` from `@solana/kit-plugin-rpc`. This adds one `simulateTransaction` call per message and requires the client's RPC to expose `simulateTransaction`. Pass `estimateResourceLimits: false` to restore the previous behaviour, and keep it in sync with the same option of `rpcTransactionPlanner`.
- `@wallet-ui/react` re-exports `@solana/react@8.4.0` instead of 6.1.0, matching the `@solana/kit@^8.4.0` peer requirement, and pins `@wallet-standard/*` to the versions it depends on so a single wallet registry is installed.
- `@solana/wallet-standard-features` is bumped to 1.5.0, whose `SolanaTransactionVersion` includes `1`.
- `@wallet-ui/react-native-web3js` requires `@solana/web3.js@^1.99.0`, the first release with `MessageV1` and `TransactionVersion = 'legacy' | 0 | 1`, and no longer depends on `@solana/react`, which it never used.

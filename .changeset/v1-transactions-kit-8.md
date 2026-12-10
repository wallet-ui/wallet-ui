---
'@wallet-ui/core': major
'@wallet-ui/react': major
'@wallet-ui/react-native-kit': major
'@wallet-ui/react-native-web3js': major
---

Support Solana version 1 transactions in `@wallet-ui/react` and `@wallet-ui/react-native-kit`.

`@wallet-ui/react-native-web3js` cannot sign or send a version 1 transaction yet: `@solana/web3.js` 1.99.0 decodes v1 but `VersionedTransaction.serialize()` still writes the legacy layout, and `@solana-mobile/mobile-wallet-adapter-protocol-web3js` has no v1 path. Use `@wallet-ui/react-native-kit` for v1 on mobile. This release only moves the web3.js package to the dependency versions it will need.

**Breaking**

- `@wallet-ui/react`, `@wallet-ui/react-native-kit` and `@wallet-ui/react-native-web3js` require Node 22 or later. Their updated `@wallet-standard/*` and `@solana/wallet-standard-features` dependencies declare that engine; the previous pins supported Node 20.
- The `mobileWallet()` client plugin now estimates and sets resource limits on planned transaction messages before signing, matching `rpcTransactionPlanExecutor` from `@solana/kit-plugin-rpc`. When a message's compute unit limit (or, for version 1 messages, its loaded accounts data size limit) is unset, provisory, or the 1,400,000 placeholder maximum, the plugin simulates the message once and fills the limit in; a message whose limits are already explicit is signed without a simulation. This requires `simulateTransaction` on `client.rpc`; every RPC from `createSolanaRpc` or `solanaRpcConnection` has it, and the plugin throws at setup when it is missing. Pass `estimateResourceLimits: false` to restore the previous behaviour, and keep it in sync with the same option of `rpcTransactionPlanner`; with estimation off, version 1 messages must set their own limits, because a version 1 message without an explicit compute unit limit is budgeted zero compute units. The plugin's client type requirement is unchanged (`GetLatestBlockhashApi`).
- `@wallet-ui/react` re-exports `@solana/react@8.4.0` instead of 6.1.0, matching the `@solana/kit@^8.4.0` peer requirement, and pins `@wallet-standard/*` to the versions it depends on so a single wallet registry is installed.
- `@wallet-ui/react-native-web3js` requires `@solana/web3.js@^1.99.0`, the first release with `MessageV1` and `TransactionVersion = 'legacy' | 0 | 1`, and no longer depends on `@solana/react`, which it never used.

**New**

- `useWalletUiTransactionVersions({ account })` and `getWalletUiAccountTransactionVersions(account)` in `@wallet-ui/react` return the transaction versions the connected wallet advertises, so an app can build a version 1 transaction only when the wallet supports it. The hook re-reads the feature whenever the wallet list changes, since a wallet can change its advertised versions after connecting.
- `sendTransactions(instructions, options)` in `@wallet-ui/react-native-kit` accepts `version`, `computeUnitLimit`, `loadedAccountsDataSizeLimit` and `estimateResourceLimits`. It still builds version 0 by default; a version 1 message without explicit limits is simulated to fill them in, because a version 1 transaction without a compute unit limit is budgeted zero compute units. Explicit limits are always kept, including values Kit's estimator would otherwise treat as unset.
- `mobileWallet()` accepts `estimateResourceLimits` and `getComputeUnitLimitFromEstimate`.
- `@solana/wallet-standard-features` is bumped to 1.5.0, whose `SolanaTransactionVersion` includes `1`.
- The `SendTransactionsOptions` and `TransactionSignatures` types are exported from `@wallet-ui/react-native-kit`.

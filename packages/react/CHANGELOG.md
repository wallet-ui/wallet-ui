# @wallet-ui/react

## 4.4.2

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.4.2

## 4.4.1

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.4.1

## 4.4.0

### Minor Changes

- [#558](https://github.com/wallet-ui/wallet-ui/pull/558) [`38123cb`](https://github.com/wallet-ui/wallet-ui/commit/38123cb2cfb47b49d979b6cff90c0e0dc6dc012b) Thanks [@beeman](https://github.com/beeman)! - Require `@solana/kit` 8 and bump the `@solana-mobile` packages to 3.0.0. Consumers on Kit 7 must upgrade to `@solana/kit@^8.4.0`.

### Patch Changes

- Updated dependencies [[`38123cb`](https://github.com/wallet-ui/wallet-ui/commit/38123cb2cfb47b49d979b6cff90c0e0dc6dc012b)]:
    - @wallet-ui/core@4.4.0

## 4.3.0

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.3.0

## 4.2.1

### Patch Changes

- [#542](https://github.com/wallet-ui/wallet-ui/pull/542) [`9ffbd0e`](https://github.com/wallet-ui/wallet-ui/commit/9ffbd0e6701d00047a9dc41f3fabf888c06efec8) Thanks [@beeman](https://github.com/beeman)! - support @solana/kit 6 and 7

- Updated dependencies [[`9ffbd0e`](https://github.com/wallet-ui/wallet-ui/commit/9ffbd0e6701d00047a9dc41f3fabf888c06efec8)]:
    - @wallet-ui/core@4.2.1

## 4.2.0

### Minor Changes

- [#533](https://github.com/wallet-ui/wallet-ui/pull/533) [`e79cb14`](https://github.com/wallet-ui/wallet-ui/commit/e79cb140b6320d0bc1873c444d68c0accd9f0dec) Thanks [@beeman](https://github.com/beeman)! - Add framework-neutral QR code matrix and SVG generation helpers backed by `qr`, and raise the Node.js engine floor to 20.19 for published Wallet UI packages.

- [#536](https://github.com/wallet-ui/wallet-ui/pull/536) [`e5e412b`](https://github.com/wallet-ui/wallet-ui/commit/e5e412b604d851294e5a3b6e5b58bc4aebbf2dcb) Thanks [@beeman](https://github.com/beeman)! - Add a WalletUiQrCode component for rendering QR codes from React.

### Patch Changes

- Updated dependencies [[`e79cb14`](https://github.com/wallet-ui/wallet-ui/commit/e79cb140b6320d0bc1873c444d68c0accd9f0dec)]:
    - @wallet-ui/core@4.2.0

## 4.1.1

### Patch Changes

- [#504](https://github.com/wallet-ui/wallet-ui/pull/504) [`70d731f`](https://github.com/wallet-ui/wallet-ui/commit/70d731f6d0bb61958e90b69e67819f3e1c03484b) Thanks [@beeman](https://github.com/beeman)! - Align `@solana/react` with the Solana Kit 6.1 dependency set.

- [#509](https://github.com/wallet-ui/wallet-ui/pull/509) [`fdbef72`](https://github.com/wallet-ui/wallet-ui/commit/fdbef728d8ee1ffe694af0ca1d2df982bc30304b) Thanks [@beeman](https://github.com/beeman)! - Guard `WalletUiDropdown` against stale wallet handles and document correct `UiWallet` usage.

- [#519](https://github.com/wallet-ui/wallet-ui/pull/519) [`b1cb8fb`](https://github.com/wallet-ui/wallet-ui/commit/b1cb8fbae1450e8f29917cbe4a55c4505702f198) Thanks [@beeman](https://github.com/beeman)! - Stabilize provider initialization without render-time ref writes.

- Updated dependencies []:
    - @wallet-ui/core@4.1.1

## 4.1.0

### Minor Changes

- [#502](https://github.com/wallet-ui/wallet-ui/pull/502) [`7ea2803`](https://github.com/wallet-ui/wallet-ui/commit/7ea2803f3a7bf2c8e8421d33c5c9a251d9bf3933) Thanks [@beeman](https://github.com/beeman)! - Add `useWalletUiAuth` and `WalletUiAuth` for Sign In With Solana auth, preferring native `solana:signIn` and falling back to account-level `solana:signMessage`.

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.1.0

## 4.0.5

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.0.5

## 4.0.4

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.0.4

## 4.0.3

### Patch Changes

- [#467](https://github.com/wallet-ui/wallet-ui/pull/467) [`96d7aa9`](https://github.com/wallet-ui/wallet-ui/commit/96d7aa96357695092b2a36fa5d590bafe374cef0) Thanks [@beeman](https://github.com/beeman)! - Migrate the published packages to a TypeScript 6-compatible configuration.

    Switch the shared package TypeScript settings to `bundler` resolution, move the package library baselines to `ES2024`, and add the declaration and CSS typing updates needed for the workspace to build cleanly on TypeScript 6.

- Updated dependencies [[`96d7aa9`](https://github.com/wallet-ui/wallet-ui/commit/96d7aa96357695092b2a36fa5d590bafe374cef0)]:
    - @wallet-ui/core@4.0.3

## 4.0.2

### Patch Changes

- [#448](https://github.com/wallet-ui/wallet-ui/pull/448) [`a583ae1`](https://github.com/wallet-ui/wallet-ui/commit/a583ae1aa7fdad2a89783a10bd2e9209fde9cc25) Thanks [@beeman](https://github.com/beeman)! - Re-export Wallet Standard feature helpers from `@wallet-ui/react`.

- Updated dependencies []:
    - @wallet-ui/core@4.0.2

## 4.0.1

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@4.0.1

## 4.0.0

### Patch Changes

- Updated dependencies [[`1eebc40`](https://github.com/wallet-ui/wallet-ui/commit/1eebc4046573984b9b1666ad7e0865c4fa076bc5), [`40973a7`](https://github.com/wallet-ui/wallet-ui/commit/40973a7d8ebb24c279e318136c79414ada89973d)]:
    - @wallet-ui/core@4.0.0

## 3.3.0

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@3.3.0

## 3.2.1

### Patch Changes

- [#415](https://github.com/wallet-ui/wallet-ui/pull/415) [`02c7d69`](https://github.com/wallet-ui/wallet-ui/commit/02c7d69a77c3b2b62171af5baad270faefea77d1) Thanks [@beeman](https://github.com/beeman)! - update @solana/kit dependencies

- Updated dependencies [[`02c7d69`](https://github.com/wallet-ui/wallet-ui/commit/02c7d69a77c3b2b62171af5baad270faefea77d1)]:
    - @wallet-ui/core@3.2.1

## 3.2.0

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@3.2.0

## 3.1.0

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@3.1.0

## 3.0.0

### Patch Changes

- Updated dependencies [[`0264164`](https://github.com/wallet-ui/wallet-ui/commit/0264164a9b131b636d22564300163b97b759ee31)]:
    - @wallet-ui/core@3.0.0

## 2.2.2

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@2.2.2

## 2.2.1

### Patch Changes

- [#369](https://github.com/wallet-ui/wallet-ui/pull/369) [`6ae8da3`](https://github.com/wallet-ui/wallet-ui/commit/6ae8da31f67fa4a166437f6ed49894da7df06c54) Thanks [@beeman](https://github.com/beeman)! - replace `@solana/signers` with `@solana/kit` as a peer dependency

- Updated dependencies []:
    - @wallet-ui/core@2.2.1

## 2.2.0

### Minor Changes

- [#341](https://github.com/wallet-ui/wallet-ui/pull/341) [`a57ddd6`](https://github.com/wallet-ui/wallet-ui/commit/a57ddd694b6556e45b7fc4adbb8877428d610f6d) Thanks [@shibu0x](https://github.com/shibu0x)! - implement invalid auth_token retry handling

### Patch Changes

- Updated dependencies []:
    - @wallet-ui/core@2.2.0

## 2.1.0

### Minor Changes

- [#321](https://github.com/wallet-ui/wallet-ui/pull/321) [`a9eb7e2`](https://github.com/wallet-ui/wallet-ui/commit/a9eb7e21790b4bf7c30317e49234d39e611cd615) Thanks [@beeman](https://github.com/beeman)! - update @solana/kit and gill versions

### Patch Changes

- Updated dependencies [[`a9eb7e2`](https://github.com/wallet-ui/wallet-ui/commit/a9eb7e21790b4bf7c30317e49234d39e611cd615)]:
    - @wallet-ui/core@2.1.0

## 2.0.0

### Major Changes

- [#252](https://github.com/wallet-ui/wallet-ui/pull/252) [`8e8ed7b`](https://github.com/wallet-ui/wallet-ui/commit/8e8ed7bb75e30bd44d8474b95372363cb4b2cab1) Thanks [@beeman](https://github.com/beeman)! - prevent crash in `useWalletUiSigner` when wallet is disconnected

- [#262](https://github.com/wallet-ui/wallet-ui/pull/262) [`1051671`](https://github.com/wallet-ui/wallet-ui/commit/1051671506a6d1644cb23e0d5e1fcb0b05f3c03c) Thanks [@beeman](https://github.com/beeman)! - clean up SolanaCluster type

- [#269](https://github.com/wallet-ui/wallet-ui/pull/269) [`f6fc749`](https://github.com/wallet-ui/wallet-ui/commit/f6fc74908385b8b44d4b7e3a7adef86dd6f40eee) Thanks [@beeman](https://github.com/beeman)! - remove WalletUiSize property

- [#246](https://github.com/wallet-ui/wallet-ui/pull/246) [`b94b01b`](https://github.com/wallet-ui/wallet-ui/commit/b94b01b27c52ca9f887c54951e4c67075498075f) Thanks [@beeman](https://github.com/beeman)! - rename useWalletUiTransactionSignAndSend -> useWalletUiSignAndSend

- [#261](https://github.com/wallet-ui/wallet-ui/pull/261) [`04f65bb`](https://github.com/wallet-ui/wallet-ui/commit/04f65bbb35f82d5d21c4332bc72363e4bfd9da87) Thanks [@beeman](https://github.com/beeman)! - move gill client into @wallet-ui/react-gill package

### Minor Changes

- [#251](https://github.com/wallet-ui/wallet-ui/pull/251) [`0ea74c8`](https://github.com/wallet-ui/wallet-ui/commit/0ea74c844db64917cfb9b5cc20c30c3561e233b2) Thanks [@beeman](https://github.com/beeman)! - add `WalletUiAccountGuard` component

### Patch Changes

- [#288](https://github.com/wallet-ui/wallet-ui/pull/288) [`95a9f51`](https://github.com/wallet-ui/wallet-ui/commit/95a9f512e78d30390a2fe3b4b6989e0869d8e4f2) Thanks [@jychab](https://github.com/jychab)! - add wallet to the disconnect dropdown item

- [#286](https://github.com/wallet-ui/wallet-ui/pull/286) [`d25ee0c`](https://github.com/wallet-ui/wallet-ui/commit/d25ee0cc6de5e0456bb49ed3d026c59563b9b1ef) Thanks [@beeman](https://github.com/beeman)! - update dependencies

- [#289](https://github.com/wallet-ui/wallet-ui/pull/289) [`3249b0c`](https://github.com/wallet-ui/wallet-ui/commit/3249b0ccf2249fdda48dac39c45789437814c4d9) Thanks [@beeman](https://github.com/beeman)! - update of accountKeys property on wallet account change

- Updated dependencies [[`1051671`](https://github.com/wallet-ui/wallet-ui/commit/1051671506a6d1644cb23e0d5e1fcb0b05f3c03c), [`b94b01b`](https://github.com/wallet-ui/wallet-ui/commit/b94b01b27c52ca9f887c54951e4c67075498075f), [`04f65bb`](https://github.com/wallet-ui/wallet-ui/commit/04f65bbb35f82d5d21c4332bc72363e4bfd9da87), [`d25ee0c`](https://github.com/wallet-ui/wallet-ui/commit/d25ee0cc6de5e0456bb49ed3d026c59563b9b1ef)]:
    - @wallet-ui/core@2.0.0

## 1.1.1

### Patch Changes

- [#242](https://github.com/wallet-ui/wallet-ui/pull/242) [`c89fb4d`](https://github.com/wallet-ui/wallet-ui/commit/c89fb4d5f4836871c365fbe7bd009bd0d692f202) Thanks [@beeman](https://github.com/beeman)! - add homepage to package.json

- Updated dependencies [[`c89fb4d`](https://github.com/wallet-ui/wallet-ui/commit/c89fb4d5f4836871c365fbe7bd009bd0d692f202)]:
    - @wallet-ui/core@1.1.1

## 1.1.0

### Minor Changes

- [#185](https://github.com/wallet-ui/wallet-ui/pull/185) [`e5f1812`](https://github.com/wallet-ui/wallet-ui/commit/e5f181250b2466f1b37d401760aa3f2a49f91284) Thanks [@beeman](https://github.com/beeman)! - refactor: rename wallet ui css variables and identifiers

- [#238](https://github.com/wallet-ui/wallet-ui/pull/238) [`cd206e5`](https://github.com/wallet-ui/wallet-ui/commit/cd206e595b96581db17bd2bb3c6a5e7e7fa35fe2) Thanks [@beeman](https://github.com/beeman)! - add useWalletUiSigner hook

- [#59](https://github.com/wallet-ui/wallet-ui/pull/59) [`c6c9581`](https://github.com/wallet-ui/wallet-ui/commit/c6c9581bc2700dca1758e46fb2ca835627aa830d) Thanks [@beeman](https://github.com/beeman)! - update gill version to 0.5.0

- [#240](https://github.com/wallet-ui/wallet-ui/pull/240) [`73732a8`](https://github.com/wallet-ui/wallet-ui/commit/73732a8b85b9c19df16db500ef538223b085cbf1) Thanks [@beeman](https://github.com/beeman)! - add useWalletUiTransactionSignAndSend hook

- [#39](https://github.com/wallet-ui/wallet-ui/pull/39) [`d259001`](https://github.com/wallet-ui/wallet-ui/commit/d259001d8775f6290767a014c2e086b97b790747) Thanks [@beeman](https://github.com/beeman)! - migrate the code to use gill instead of @solana/web3.js@2

    ## Minor Changes
    - @wallet-ui/core
        - rename 'chain' to 'cluster'
        - export `SolanaClient`, `SolanaClientUrlOrMoniker` based on types from gill
    - @wallet-ui/react
        - rename 'chain' to 'cluster' (eg, `SolanaChainProvider` -> `SolanaClusterProvider`)
        - rename 'solana-rpc' to 'solana-client' (eg, `SolanaRpcProvider` -> `SolanaClientProvider`)
        - the `useSolanaClient` hook now returns what createSolanaClient from gill returns
        - `SolanaClientProvider` no longer depends on `SolanaClusterProvider` but now takes an `urlOrMoniker`, for people
          who want to manage their own clusters
        - this package now re-exports everything from @wallet-ui/core to simplify usage

- [#60](https://github.com/wallet-ui/wallet-ui/pull/60) [`7a78374`](https://github.com/wallet-ui/wallet-ui/commit/7a78374c04e1e5b51e3e7adb3dc2b640d5a334cf) Thanks [@beeman](https://github.com/beeman)! - re-export "@wallet-standard/react" in "@wallet-ui/react"

### Patch Changes

- [#85](https://github.com/wallet-ui/wallet-ui/pull/85) [`9ed41c8`](https://github.com/wallet-ui/wallet-ui/commit/9ed41c8cfc7798926e77c430aab7ac5ac124a36f) Thanks [@beeman](https://github.com/beeman)! - feat: export accountKeys from wallet-ui-context

- [#80](https://github.com/wallet-ui/wallet-ui/pull/80) [`4ca5cca`](https://github.com/wallet-ui/wallet-ui/commit/4ca5cca2538341fc98eb79f0df9af1ca4a014bc8) Thanks [@beeman](https://github.com/beeman)! - feat: implement @wallet-ui/react components"

- [#201](https://github.com/wallet-ui/wallet-ui/pull/201) [`b98d03f`](https://github.com/wallet-ui/wallet-ui/commit/b98d03f6cfe4a242a5b7c5d813e8541b28469755) Thanks [@beeman](https://github.com/beeman)! - update gill version to 0.10.2

- [#68](https://github.com/wallet-ui/wallet-ui/pull/68) [`ac85741`](https://github.com/wallet-ui/wallet-ui/commit/ac8574146f516a0184dcb8a83228e1b0cd1228cf) Thanks [@beeman](https://github.com/beeman)! - update gill to 0.7.0

- [#142](https://github.com/wallet-ui/wallet-ui/pull/142) [`1793450`](https://github.com/wallet-ui/wallet-ui/commit/1793450839f4723ffeb55a74f6fd757dc01bb658) Thanks [@beeman](https://github.com/beeman)! - fix cluster not found error

- [#81](https://github.com/wallet-ui/wallet-ui/pull/81) [`aa62988`](https://github.com/wallet-ui/wallet-ui/commit/aa629887506fdaf6a6ab49f0f483052733c2e7f1) Thanks [@beeman](https://github.com/beeman)! - fix: @wallet-ui/react exports

- [#80](https://github.com/wallet-ui/wallet-ui/pull/80) [`d8f1143`](https://github.com/wallet-ui/wallet-ui/commit/d8f1143d539fca3eb15706216a5e11668ef5a6b3) Thanks [@beeman](https://github.com/beeman)! - feat: implement @wallet-ui/playground-react package

- [#82](https://github.com/wallet-ui/wallet-ui/pull/82) [`f523b5a`](https://github.com/wallet-ui/wallet-ui/commit/f523b5a76808329eb0945008254de7f4a3f691e0) Thanks [@beeman](https://github.com/beeman)! - refactor: make gill a peer dependency

- [#191](https://github.com/wallet-ui/wallet-ui/pull/191) [`eb0d9d8`](https://github.com/wallet-ui/wallet-ui/commit/eb0d9d845c9cb8173896aa4937dce45735fb3750) Thanks [@beeman](https://github.com/beeman)! - expose selected cluster through useWalletUi hook

- [#97](https://github.com/wallet-ui/wallet-ui/pull/97) [`032f142`](https://github.com/wallet-ui/wallet-ui/commit/032f1422e6e6214c1d1825a0233975a9c6cee397) Thanks [@beeman](https://github.com/beeman)! - feat: use nanostores for storing selected account and cluster

- Updated dependencies [[`cdb50b1`](https://github.com/wallet-ui/wallet-ui/commit/cdb50b1bb7a91f81e23a7df9f52cafa040b00618), [`b98d03f`](https://github.com/wallet-ui/wallet-ui/commit/b98d03f6cfe4a242a5b7c5d813e8541b28469755), [`ac85741`](https://github.com/wallet-ui/wallet-ui/commit/ac8574146f516a0184dcb8a83228e1b0cd1228cf), [`0498ae1`](https://github.com/wallet-ui/wallet-ui/commit/0498ae161983058b0ec7bbc60e55deebed5a6db3), [`c6c9581`](https://github.com/wallet-ui/wallet-ui/commit/c6c9581bc2700dca1758e46fb2ca835627aa830d), [`d8f1143`](https://github.com/wallet-ui/wallet-ui/commit/d8f1143d539fca3eb15706216a5e11668ef5a6b3), [`f523b5a`](https://github.com/wallet-ui/wallet-ui/commit/f523b5a76808329eb0945008254de7f4a3f691e0), [`d259001`](https://github.com/wallet-ui/wallet-ui/commit/d259001d8775f6290767a014c2e086b97b790747), [`032f142`](https://github.com/wallet-ui/wallet-ui/commit/032f1422e6e6214c1d1825a0233975a9c6cee397), [`7a78374`](https://github.com/wallet-ui/wallet-ui/commit/7a78374c04e1e5b51e3e7adb3dc2b640d5a334cf)]:
    - @wallet-ui/core@1.1.0

## 1.0.0

### Major Changes

- [#6](https://github.com/wallet-ui/wallet-ui/pull/6) [`e46ae0c`](https://github.com/wallet-ui/wallet-ui/commit/e46ae0cc18f5be5467548d4e13ab3fc5fc65a1f4) Thanks [@beeman](https://github.com/beeman)! - initial commit

### Patch Changes

- Updated dependencies [[`e46ae0c`](https://github.com/wallet-ui/wallet-ui/commit/e46ae0cc18f5be5467548d4e13ab3fc5fc65a1f4)]:
    - @wallet-ui/core@1.0.0

import { useStore } from '@nanostores/react';
import {
    getUiWalletAccountStorageKey,
    UiWallet,
    UiWalletAccount,
    uiWalletAccountBelongsToUiWallet,
    uiWalletAccountsAreSame,
    useWallets,
} from '@wallet-standard/react';
import { createStorageAccount, SolanaCluster, StorageAccount } from '@wallet-ui/core';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { WalletUiAccountContext } from './wallet-ui-account-context';

let wasSetterInvoked = false;

function getSavedWalletAccount(
    wallets: readonly UiWallet[],
    savedWalletNameAndAddress?: string,
): UiWalletAccount | undefined {
    if (wasSetterInvoked) {
        // After the user makes an explicit choice of wallet, stop trying to auto-select the
        // saved wallet, if and when it appears.
        return;
    }
    if (!savedWalletNameAndAddress || typeof savedWalletNameAndAddress !== 'string') {
        return;
    }
    const [savedWalletName, savedAccountAddress] = savedWalletNameAndAddress.split(':');
    if (!savedWalletName || !savedAccountAddress) {
        return;
    }
    const wallet = wallets.find(w => w.name === savedWalletName);
    if (!wallet) {
        return;
    }
    return wallet.accounts.find(a => a.address === savedAccountAddress);
}

export interface WalletUiAccountContextProviderProps {
    children: React.ReactNode;
    cluster: SolanaCluster;
    storage?: StorageAccount;
}

/**
 * Saves the selected wallet account's storage key to the browser's local storage. In future
 * sessions it will try to return that same wallet account, or at least one from the same brand of
 * wallet if the wallet from which it came is still in the Wallet Standard registry.
 */
export function WalletUiAccountContextProvider({
    children,
    cluster,
    storage: providedStorage,
}: WalletUiAccountContextProviderProps) {
    const storage = useMemo(() => providedStorage ?? createStorageAccount(), [providedStorage]);
    const wallets = useWallets();
    const accountId = useStore(storage.value);
    const [account, setAccountInternal] = useState<UiWalletAccount | undefined>(() =>
        getSavedWalletAccount(wallets, accountId),
    );

    // Track the latest account outside of React state so that `setAccount` can resolve functional
    // updates and write to storage synchronously, instead of doing so inside the state updater.
    // React may run updaters during render, and writing to storage there notifies this
    // component's own `useStore` subscription mid-render.
    const accountRef = useRef(account);
    useEffect(() => {
        accountRef.current = account;
    }, [account]);

    const setAccount = useCallback(
        (setStateAction: React.SetStateAction<UiWalletAccount | undefined>) => {
            wasSetterInvoked = true;
            const nextWalletAccount =
                typeof setStateAction === 'function' ? setStateAction(accountRef.current) : setStateAction;
            accountRef.current = nextWalletAccount;
            setAccountInternal(nextWalletAccount);
            const accountKey = nextWalletAccount ? getUiWalletAccountStorageKey(nextWalletAccount) : undefined;
            storage.set(accountKey ? accountKey : undefined);
        },
        [storage],
    );

    const savedWalletAccount = useMemo(() => getSavedWalletAccount(wallets, accountId), [accountId, wallets]);
    const selectedAccount = account ?? savedWalletAccount;
    const walletAccount = useMemo(() => {
        if (selectedAccount) {
            for (const uiWallet of wallets) {
                for (const uiWalletAccount of uiWallet.accounts) {
                    if (uiWalletAccountsAreSame(selectedAccount, uiWalletAccount)) {
                        return uiWalletAccount;
                    }
                }
                if (uiWalletAccountBelongsToUiWallet(selectedAccount, uiWallet) && uiWallet.accounts[0]) {
                    // If the selected account belongs to this connected wallet, at least, then
                    // select one of its accounts.
                    return uiWallet.accounts[0];
                }
            }
        }
    }, [selectedAccount, wallets]);
    if (account && !walletAccount) {
        // If there is a selected wallet account but the wallet to which it belongs has since
        // disconnected, clear the selected wallet.
        setAccountInternal(undefined);
    }

    const wallet = useMemo(() => {
        if (!walletAccount) {
            return undefined;
        }
        for (const uiWallet of wallets) {
            for (const uiWalletAccount of uiWallet.accounts) {
                if (uiWalletAccountsAreSame(walletAccount, uiWalletAccount)) {
                    return uiWallet;
                }
            }
            if (uiWalletAccountBelongsToUiWallet(walletAccount, uiWallet) && uiWallet.accounts[0]) {
                // If the selected account belongs to this connected wallet, at least, then
                // select one of its accounts.
                return uiWallet;
            }
        }
    }, [walletAccount, wallets]);

    // Expose the error boundary reset keys to the context
    const accountKeys = useMemo(() => {
        if (!walletAccount) {
            return [];
        }
        return [cluster.id, getUiWalletAccountStorageKey(walletAccount)].filter(Boolean);
    }, [walletAccount, cluster.id]);

    return (
        <WalletUiAccountContext.Provider
            value={useMemo(
                () => ({
                    account: walletAccount,
                    accountKeys,
                    cluster,
                    setAccount,
                    wallet,
                }),
                [accountKeys, cluster, setAccount, wallet, walletAccount],
            )}
        >
            {children}
        </WalletUiAccountContext.Provider>
    );
}

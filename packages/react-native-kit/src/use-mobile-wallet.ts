import {
    Address,
    appendTransactionMessageInstructions,
    TransactionMessage,
    createTransactionMessage,
    estimateAndSetResourceLimitsFactory,
    estimateResourceLimitsFactory,
    getBase58Decoder,
    Instruction,
    pipe,
    setTransactionMessageComputeUnitLimit,
    setTransactionMessageFeePayerSigner,
    setTransactionMessageLifetimeUsingBlockhash,
    setTransactionMessageLoadedAccountsDataSizeLimit,
    signAndSendTransactionMessageWithSigners,
    Transaction,
    TransactionSendingSigner,
} from '@solana/kit';
import { AuthorizeAPI, SignInPayload } from '@solana-mobile/mobile-wallet-adapter-protocol';
import { transact } from '@solana-mobile/mobile-wallet-adapter-protocol-kit';
import { useCallback, useContext, useMemo } from 'react';

import { assertValidIdentityUri } from './assert-valid-identity-uri';
import type { BaseClient, Client } from './client';
import { SignInOutput } from './convert-sign-in-result';
import { MobileWalletProviderContext, type MobileWalletProviderState } from './mobile-wallet-provider';
import { getComputeUnitLimitFromEstimate } from './resource-limits';
import { SendTransactionsOptions, TransactionSignatures } from './types';
import { Account, useAuthorization } from './use-authorization';

const decoder = getBase58Decoder();
export function useMobileWallet<TClient extends BaseClient = Client>() {
    const ctx = useContext(MobileWalletProviderContext) as MobileWalletProviderState<TClient>;
    const {
        authorizeSessionWithSignIn,
        authorizeSession,
        deauthorizeSessions,
        selectedAccount,
        accounts,
        deauthorizeSession,
    } = useAuthorization(ctx);

    const connect = useCallback(async (): Promise<Account> => {
        assertValidIdentityUri(ctx.identity);
        return await transact(async wallet => await authorizeSession(wallet));
    }, [authorizeSession, ctx.identity]);

    const connectAnd = useCallback(
        async (cb: (wallet: AuthorizeAPI) => Promise<Account | void>): Promise<Account | void> => {
            assertValidIdentityUri(ctx.identity);
            return await transact(async wallet => await cb(wallet));
        },
        [ctx.identity],
    );

    const signIn = useCallback(
        async (signInPayload: SignInPayload): Promise<SignInOutput> => {
            assertValidIdentityUri(ctx.identity);
            return await transact(async wallet => await authorizeSessionWithSignIn(wallet, signInPayload));
        },
        [authorizeSessionWithSignIn, ctx.identity],
    );

    const disconnect = useCallback(async (): Promise<void> => await deauthorizeSessions(), [deauthorizeSessions]);

    const signAndSendTransactions = useCallback(
        async <T extends Transaction | Transaction[]>(
            transaction: T,
            minContextSlot: bigint,
        ): Promise<TransactionSignatures<T>> => {
            assertValidIdentityUri(ctx.identity);
            return await transact(async wallet => {
                await authorizeSession(wallet);
                const isTransactionsArray = Array.isArray(transaction);
                const signatures = await wallet.signAndSendTransactions({
                    minContextSlot: Number(minContextSlot),
                    transactions: isTransactionsArray ? transaction : [transaction],
                });

                return isTransactionsArray
                    ? (signatures as TransactionSignatures<T>)
                    : (signatures[0] as TransactionSignatures<T>);
            });
        },
        [authorizeSession, ctx.identity],
    );

    const signMessages = useCallback(
        async <K extends Uint8Array | Uint8Array[]>(message: K): Promise<K> => {
            assertValidIdentityUri(ctx.identity);
            return await transact(async wallet => {
                const authResult = await authorizeSession(wallet);
                const payloads: Uint8Array[] = Array.isArray(message) ? message : [message];
                const signed = await wallet.signMessages({
                    addresses: payloads.map(() => authResult.addressBase64),
                    payloads,
                });
                return (Array.isArray(message) ? signed : signed[0]) as K;
            });
        },
        [authorizeSession, ctx.identity],
    );

    const signTransactions = useCallback(
        async <T extends Transaction | Transaction[]>(transaction: T): Promise<T> => {
            assertValidIdentityUri(ctx.identity);
            return await transact(async wallet => {
                await authorizeSession(wallet);
                const signedTxs = await wallet.signTransactions({
                    transactions: Array.isArray(transaction) ? transaction : [transaction],
                });
                return Array.isArray(transaction) ? signedTxs : signedTxs[0];
            });
        },

        [authorizeSession, ctx.identity],
    );

    const getTransactionSigner = useCallback(
        (address: Address, minContextSlot: bigint): TransactionSendingSigner => {
            return {
                address,
                signAndSendTransactions: async (transactions: Transaction[]) => {
                    return await signAndSendTransactions(transactions, minContextSlot);
                },
            };
        },
        [signAndSendTransactions],
    );

    const sendTransactions = useCallback(
        async (instructions: Instruction[], options: SendTransactionsOptions = {}): Promise<string> => {
            if (!selectedAccount) {
                throw new Error('No account selected');
            }
            const { computeUnitLimit, loadedAccountsDataSizeLimit, version = 0 } = options;
            const {
                context: { slot: minContextSlot },
                value: latestBlockhash,
            } = await ctx.client.rpc.getLatestBlockhash().send();

            const signer = getTransactionSigner(selectedAccount.address, minContextSlot);

            // Applied before estimation so Kit skips the simulation when nothing is missing, and again after it: Kit
            // simulates with its own ceiling limits, and treats the maximum compute unit limit and the provisory
            // placeholder as "not set", so it would otherwise replace an explicit value with the estimate.
            const applyExplicitResourceLimits = <TMessage extends TransactionMessage>(tx: TMessage): TMessage =>
                pipe(
                    tx,
                    tx =>
                        computeUnitLimit === undefined
                            ? tx
                            : setTransactionMessageComputeUnitLimit(computeUnitLimit, tx),
                    tx =>
                        loadedAccountsDataSizeLimit === undefined
                            ? tx
                            : setTransactionMessageLoadedAccountsDataSizeLimit(loadedAccountsDataSizeLimit, tx),
                );

            let transactionMessage = pipe(
                createTransactionMessage({ version }),
                tx => appendTransactionMessageInstructions(instructions, tx),
                tx => setTransactionMessageFeePayerSigner(signer, tx),
                tx => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
                applyExplicitResourceLimits,
            );

            // A version 1 transaction is budgeted zero compute units unless it carries a compute unit limit, so
            // simulate to fill in whichever resource limits the caller left out.
            const estimateResourceLimits =
                options.estimateResourceLimits ??
                (version === 1 && (computeUnitLimit === undefined || loadedAccountsDataSizeLimit === undefined));
            if (estimateResourceLimits) {
                const estimate = estimateResourceLimitsFactory({ rpc: ctx.client.rpc });
                const estimated = await estimateAndSetResourceLimitsFactory(async (message, config) => {
                    const limits = await estimate(message, config);
                    return { ...limits, computeUnitLimit: getComputeUnitLimitFromEstimate(limits.computeUnitLimit) };
                })(transactionMessage);
                transactionMessage = applyExplicitResourceLimits(estimated);
            }

            const signatureBytes = await signAndSendTransactionMessageWithSigners(transactionMessage);
            return decoder.decode(signatureBytes);
        },
        [ctx.client.rpc, getTransactionSigner, selectedAccount],
    );

    /** @deprecated Use sendTransactions instead. */
    const sendTransaction = useCallback(
        async (instructions: Instruction[]): Promise<string> => {
            console.warn('[wallet-ui] `sendTransaction` is deprecated. Use `sendTransactions` instead.');
            return await sendTransactions(instructions);
        },
        [sendTransactions],
    );

    /** @deprecated Use signAndSendTransactions instead. */
    const signAndSendTransaction = useCallback(
        async <T extends Transaction | Transaction[]>(
            transaction: T,
            minContextSlot: bigint,
        ): Promise<TransactionSignatures<T>> => {
            console.warn('[wallet-ui] `signAndSendTransaction` is deprecated. Use `signAndSendTransactions` instead.');
            return await signAndSendTransactions(transaction, minContextSlot);
        },
        [signAndSendTransactions],
    );

    /** @deprecated Use signMessages instead. */
    const signMessage = useCallback(
        async <K extends Uint8Array | Uint8Array[]>(message: K): Promise<K> => {
            console.warn('[wallet-ui] `signMessage` is deprecated. Use `signMessages` instead.');
            return await signMessages(message);
        },
        [signMessages],
    );

    /** @deprecated Use signTransactions instead. */
    const signTransaction = useCallback(
        async <T extends Transaction | Transaction[]>(transaction: T): Promise<T> => {
            console.warn('[wallet-ui] `signTransaction` is deprecated. Use `signTransactions` instead.');
            return await signTransactions(transaction);
        },
        [signTransactions],
    );

    return useMemo(
        () => ({
            ...ctx,
            account: selectedAccount,
            accounts,
            connect,
            connectAnd,
            deauthorizeSession,
            disconnect,
            getTransactionSigner,
            sendTransaction,
            sendTransactions,
            signAndSendTransaction,
            signAndSendTransactions,
            signIn,
            signMessage,
            signMessages,
            signTransaction,
            signTransactions,
        }),
        [
            accounts,
            connect,
            connectAnd,
            ctx,
            deauthorizeSession,
            disconnect,
            getTransactionSigner,
            selectedAccount,
            sendTransaction,
            sendTransactions,
            signAndSendTransaction,
            signAndSendTransactions,
            signIn,
            signMessage,
            signMessages,
            signTransaction,
            signTransactions,
        ],
    );
}

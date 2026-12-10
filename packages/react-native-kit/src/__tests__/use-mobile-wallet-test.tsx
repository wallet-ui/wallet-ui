import type { Mock } from 'vitest';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { resetAsyncStorageMock } from '../../../test-config/react-native-unit-test-utils';
import type { BaseClient, Client } from '../client';
import { createExpectedAccount, FIRST_ADDRESS, FIRST_ADDRESS_BASE64 } from '../test-utils/fixtures';
import { useMobileWallet } from '../use-mobile-wallet';

const mockAppendTransactionMessageInstructions = vi.fn();
const mockAuthorizeSession = vi.fn();
const mockAuthorizeSessionWithSignIn = vi.fn();
const mockCreateTransactionMessage = vi.fn();
const mockDecodeBase58 = vi.fn();
const mockDeauthorizeSession = vi.fn();
const mockDeauthorizeSessions = vi.fn();
const mockEstimateResourceLimits = vi.fn();
const mockPipe = vi.fn();
const mockSetTransactionMessageComputeUnitLimit = vi.fn();
const mockSetTransactionMessageFeePayerSigner = vi.fn();
const mockSetTransactionMessageLifetimeUsingBlockhash = vi.fn();
const mockSetTransactionMessageLoadedAccountsDataSizeLimit = vi.fn();
const mockSignAndSendTransactionMessageWithSigners = vi.fn();
const mockTransact = vi.fn();
const mockUseContext = vi.fn();
const mockUseAuthorization = vi.fn();

vi.mock('@react-native-async-storage/async-storage', () => ({
    __esModule: true,
    default: {
        getItem: vi.fn(),
        removeItem: vi.fn(),
        setItem: vi.fn(),
    },
}));

vi.mock('react', () => {
    const react = {
        createContext: () => ({}),
        useCallback: (callback: unknown) => callback,
        useContext: (...args: unknown[]) => mockUseContext(...args),
        useEffect: () => undefined,
        useMemo: (factory: () => unknown) => factory(),
        useState: (factory: () => unknown) => [factory(), vi.fn()],
    };

    return {
        ...react,
        default: react,
    };
});

vi.mock('@solana-mobile/mobile-wallet-adapter-protocol-kit', () => ({
    transact: (...args: unknown[]) => mockTransact(...args),
}));

vi.mock('@solana/kit', () => ({
    appendTransactionMessageInstructions: (...args: unknown[]) => mockAppendTransactionMessageInstructions(...args),
    createTransactionMessage: (...args: unknown[]) => mockCreateTransactionMessage(...args),
    estimateAndSetResourceLimitsFactory:
        (estimate: (message: object, config?: unknown) => Promise<object>) =>
        async (transactionMessage: object, config?: unknown) => ({
            ...transactionMessage,
            resourceLimits: await estimate(transactionMessage, config),
        }),
    estimateResourceLimitsFactory: () => mockEstimateResourceLimits,
    getBase58Decoder: () => ({
        decode: (...args: unknown[]) => mockDecodeBase58(...args),
    }),
    pipe: (...args: unknown[]) => mockPipe(...args),
    setTransactionMessageComputeUnitLimit: (...args: unknown[]) => mockSetTransactionMessageComputeUnitLimit(...args),
    setTransactionMessageFeePayerSigner: (...args: unknown[]) => mockSetTransactionMessageFeePayerSigner(...args),
    setTransactionMessageLifetimeUsingBlockhash: (...args: unknown[]) =>
        mockSetTransactionMessageLifetimeUsingBlockhash(...args),
    setTransactionMessageLoadedAccountsDataSizeLimit: (...args: unknown[]) =>
        mockSetTransactionMessageLoadedAccountsDataSizeLimit(...args),
    signAndSendTransactionMessageWithSigners: (...args: unknown[]) =>
        mockSignAndSendTransactionMessageWithSigners(...args),
}));

vi.mock('../use-authorization', () => ({
    useAuthorization: (...args: unknown[]) => mockUseAuthorization(...args),
}));

describe('useMobileWallet', () => {
    it('connects through the transport and returns the selected account', async () => {
        expect.assertions(3);
        const { mobileWallet } = useMobileWalletTestHarness();
        const account = await mobileWallet.connect();

        expect(mockTransact).toHaveBeenCalledTimes(1);
        expect(mockAuthorizeSession).toHaveBeenCalledWith(expect.objectContaining({ authorize: expect.any(Function) }));
        expect(account).toEqual(createExpectedAccount({ label: 'Primary' }));
    });

    it('passes the transport wallet into connectAnd callbacks', async () => {
        expect.assertions(3);
        const callback = vi.fn().mockResolvedValue('connected-via-callback');
        const transportWallet = createTransportWallet();
        const { mobileWallet } = useMobileWalletTestHarness({ transportWallet });

        const result = await mobileWallet.connectAnd(callback);

        expect(callback).toHaveBeenCalledWith(transportWallet);
        expect(mockAuthorizeSession).not.toHaveBeenCalled();
        expect(result).toBe('connected-via-callback');
    });

    it('preserves a custom client type', () => {
        expect.assertions(1);
        const createClient = () => ({
            extraMethod: vi.fn(() => 'extra capability'),
            rpc: {} as BaseClient['rpc'],
            rpcSubscriptions: {} as BaseClient['rpcSubscriptions'],
        });
        const client = createClient();
        const { mobileWallet } = useMobileWalletTestHarness<ReturnType<typeof createClient>>({
            contextOverrides: { client },
        });
        const { mobileWallet: defaultMobileWallet } = useMobileWalletTestHarness();

        expectTypeOf(defaultMobileWallet.client.rpc.getBalance).toBeFunction();
        expectTypeOf<ReturnType<typeof mobileWallet.client.extraMethod>>().toEqualTypeOf<string>();
        expect(mobileWallet.client.extraMethod()).toBe('extra capability');
    });

    it('rejects invalid identity URI schemes before launching the wallet transport', async () => {
        expect.assertions(2);
        const { mobileWallet } = useMobileWalletTestHarness({
            contextOverrides: {
                identity: {
                    name: 'My App',
                    uri: 'my_app://my-app',
                },
            },
        });

        await expect(mobileWallet.connect()).rejects.toThrow('Invalid Mobile Wallet Adapter identity.uri');

        expect(mockTransact).not.toHaveBeenCalled();
    });

    it('signs in through the transport wallet', async () => {
        expect.assertions(3);
        const signInPayload = {
            domain: 'wallet-ui.dev',
            statement: 'Sign in to Wallet UI',
        };
        const transportWallet = createTransportWallet();
        const { mobileWallet } = useMobileWalletTestHarness({ transportWallet });

        const result = await mobileWallet.signIn(signInPayload);

        expect(mockTransact).toHaveBeenCalledTimes(1);
        expect(mockAuthorizeSessionWithSignIn).toHaveBeenCalledWith(transportWallet, signInPayload);
        expect(result).toEqual({
            account: createExpectedAccount({ label: 'Primary' }),
            signature: Uint8Array.from([1, 2, 3]),
            signedMessage: Uint8Array.from([4, 5, 6]),
        });
    });

    it('signs messages with the authorized address', async () => {
        expect.assertions(3);
        const signedMessage = Uint8Array.from([9, 9, 9]);
        const transportWallet = createTransportWallet({
            signMessages: vi.fn().mockResolvedValue([signedMessage]),
        });
        const { mobileWallet } = useMobileWalletTestHarness({ transportWallet });

        const result = await mobileWallet.signMessages(Uint8Array.from([1, 2, 3]));

        expect(mockAuthorizeSession).toHaveBeenCalledWith(transportWallet);
        expect(transportWallet.signMessages).toHaveBeenCalledWith({
            addresses: [FIRST_ADDRESS_BASE64],
            payloads: [Uint8Array.from([1, 2, 3])],
        });
        expect(result).toEqual(signedMessage);
    });

    it('lists the authorized address once when signing multiple messages', async () => {
        expect.assertions(2);
        const signedMessages = [Uint8Array.from([7, 7, 7]), Uint8Array.from([8, 8, 8])];
        const transportWallet = createTransportWallet({
            signMessages: vi.fn().mockResolvedValue(signedMessages),
        });
        const { mobileWallet } = useMobileWalletTestHarness({ transportWallet });

        const result = await mobileWallet.signMessages([Uint8Array.from([1, 2, 3]), Uint8Array.from([4, 5, 6])]);

        expect(transportWallet.signMessages).toHaveBeenCalledWith({
            addresses: [FIRST_ADDRESS_BASE64],
            payloads: [Uint8Array.from([1, 2, 3]), Uint8Array.from([4, 5, 6])],
        });
        expect(result).toEqual(signedMessages);
    });

    it('delegates signTransactions and signAndSendTransactions through the transport wallet', async () => {
        expect.assertions(5);
        const signedTransaction = {
            id: 'signed-transaction',
        };
        const transaction = {
            id: 'transaction',
        };
        const transportWallet = createTransportWallet({
            signAndSendTransactions: vi.fn().mockResolvedValue(['signature']),
            signTransactions: vi.fn().mockResolvedValue([signedTransaction]),
        });
        const { mobileWallet } = useMobileWalletTestHarness({ transportWallet });

        const signedResult = await mobileWallet.signTransactions(transaction as never);
        const submittedResult = await mobileWallet.signAndSendTransactions(transaction as never, 99n);

        expect(mockAuthorizeSession).toHaveBeenCalledWith(transportWallet);
        expect(transportWallet.signTransactions).toHaveBeenCalledWith({
            transactions: [transaction],
        });
        expect(transportWallet.signAndSendTransactions).toHaveBeenCalledWith({
            minContextSlot: 99,
            transactions: [transaction],
        });
        expect(signedResult).toEqual(signedTransaction);
        expect(submittedResult).toBe('signature');
    });

    it('routes deprecated aliases to the current methods', async () => {
        expect.assertions(4);
        const signedMessage = Uint8Array.from([6, 6, 6]);
        const signedTransaction = {
            id: 'signed-transaction',
        };
        const transportWallet = createTransportWallet({
            signAndSendTransactions: vi.fn().mockResolvedValue(['signature']),
            signMessages: vi.fn().mockResolvedValue([signedMessage]),
            signTransactions: vi.fn().mockResolvedValue([signedTransaction]),
        });
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const { mobileWallet } = useMobileWalletTestHarness({ transportWallet });

        expect(await mobileWallet.signMessage(Uint8Array.from([1, 1, 1]))).toEqual(signedMessage);
        expect(await mobileWallet.signAndSendTransaction({ id: 'tx' } as never, 10n)).toBe('signature');
        expect(await mobileWallet.signTransaction({ id: 'tx' } as never)).toEqual(signedTransaction);
        expect(warnSpy).toHaveBeenCalledTimes(3);
    });

    it('routes the deprecated sendTransaction alias to sendTransactions', async () => {
        expect.assertions(2);
        const { mobileWallet } = useMobileWalletTestHarness();
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

        expect(await mobileWallet.sendTransaction([{ id: 'ix' } as never])).toBe('decoded-signature');
        expect(warnSpy).toHaveBeenCalledWith(
            '[wallet-ui] `sendTransaction` is deprecated. Use `sendTransactions` instead.',
        );
    });

    it('builds and sends transactions through the kit pipeline helpers', async () => {
        expect.assertions(7);
        const blockhash = {
            blockhash: 'latest-blockhash',
            lastValidBlockHeight: 123,
        };
        const instructions = [{ id: 'instruction' }] as never[];
        const { mobileWallet } = useMobileWalletTestHarness({
            contextOverrides: {
                client: {
                    rpc: {
                        getLatestBlockhash: vi.fn(() => ({
                            send: vi.fn().mockResolvedValue({
                                context: {
                                    slot: 42n,
                                },
                                value: blockhash,
                            }),
                        })),
                    },
                    rpcSubscriptions: {},
                },
            },
        });

        const result = await mobileWallet.sendTransactions(instructions);

        expect(mockCreateTransactionMessage).toHaveBeenCalledWith({
            version: 0,
        });
        expect(mockAppendTransactionMessageInstructions).toHaveBeenCalledWith(instructions, {
            version: 0,
        });
        expect(mockSetTransactionMessageFeePayerSigner).toHaveBeenCalledWith(
            {
                address: FIRST_ADDRESS,
                signAndSendTransactions: expect.any(Function),
            },
            {
                instructions,
                transactionMessage: {
                    version: 0,
                },
            },
        );
        expect(mockSetTransactionMessageLifetimeUsingBlockhash).toHaveBeenCalledWith(blockhash, {
            signer: {
                address: FIRST_ADDRESS,
                signAndSendTransactions: expect.any(Function),
            },
            transactionMessage: {
                instructions,
                transactionMessage: {
                    version: 0,
                },
            },
        });
        expect(mockSignAndSendTransactionMessageWithSigners).toHaveBeenCalledWith({
            blockhash,
            transactionMessage: {
                signer: {
                    address: FIRST_ADDRESS,
                    signAndSendTransactions: expect.any(Function),
                },
                transactionMessage: {
                    instructions,
                    transactionMessage: {
                        version: 0,
                    },
                },
            },
        });
        expect(mockDecodeBase58).toHaveBeenCalledWith(Uint8Array.from([7, 8, 9]));
        expect(result).toBe('decoded-signature');
    });

    it('does not simulate a version 0 transaction unless asked to', async () => {
        expect.assertions(4);
        const instructions = [{ id: 'instruction' }] as never[];
        const { mobileWallet } = useMobileWalletTestHarness();

        await mobileWallet.sendTransactions(instructions);

        expect(mockEstimateResourceLimits).not.toHaveBeenCalled();
        expect(mockSetTransactionMessageComputeUnitLimit).not.toHaveBeenCalled();
        expect(mockSetTransactionMessageLoadedAccountsDataSizeLimit).not.toHaveBeenCalled();

        await mobileWallet.sendTransactions(instructions, { estimateResourceLimits: true });

        expect(mockEstimateResourceLimits).toHaveBeenCalledTimes(1);
    });

    it('builds a version 1 transaction with explicit resource limits without simulating', async () => {
        expect.assertions(5);
        const instructions = [{ id: 'instruction' }] as never[];
        const { mobileWallet } = useMobileWalletTestHarness();

        const result = await mobileWallet.sendTransactions(instructions, {
            computeUnitLimit: 200_000,
            loadedAccountsDataSizeLimit: 65_536,
            version: 1,
        });

        expect(mockCreateTransactionMessage).toHaveBeenCalledWith({ version: 1 });
        expect(mockSetTransactionMessageComputeUnitLimit).toHaveBeenCalledWith(
            200_000,
            expect.objectContaining({ blockhash: expect.anything() }),
        );
        expect(mockSetTransactionMessageLoadedAccountsDataSizeLimit).toHaveBeenCalledWith(
            65_536,
            expect.objectContaining({ computeUnitLimit: 200_000 }),
        );
        expect(mockEstimateResourceLimits).not.toHaveBeenCalled();
        expect(result).toBe('decoded-signature');
    });

    it('simulates a version 1 transaction to fill in the resource limits it is missing', async () => {
        expect.assertions(4);
        const instructions = [{ id: 'instruction' }] as never[];
        const { mobileWallet } = useMobileWalletTestHarness();
        mockEstimateResourceLimits.mockResolvedValue({ computeUnitLimit: 1_000, loadedAccountsDataSizeLimit: 4_096 });

        await mobileWallet.sendTransactions(instructions, { version: 1 });

        expect(mockCreateTransactionMessage).toHaveBeenCalledWith({ version: 1 });
        expect(mockSetTransactionMessageComputeUnitLimit).not.toHaveBeenCalled();
        expect(mockEstimateResourceLimits).toHaveBeenCalledTimes(1);
        expect(mockSignAndSendTransactionMessageWithSigners).toHaveBeenCalledWith(
            expect.objectContaining({
                blockhash: expect.anything(),
                // The 1,000 CU estimate gets the minimum 300 CU buffer; the data size limit is passed through.
                resourceLimits: { computeUnitLimit: 1_300, loadedAccountsDataSizeLimit: 4_096 },
            }),
        );
    });

    it('re-applies an explicit limit that Kit would treat as unset after estimating the other one', async () => {
        expect.assertions(3);
        const instructions = [{ id: 'instruction' }] as never[];
        const { mobileWallet } = useMobileWalletTestHarness();
        mockEstimateResourceLimits.mockResolvedValue({ computeUnitLimit: 1_000, loadedAccountsDataSizeLimit: 4_096 });

        // 1,400,000 is the runtime maximum, which Kit's estimator reads as "no explicit limit" and would replace.
        await mobileWallet.sendTransactions(instructions, { computeUnitLimit: 1_400_000, version: 1 });

        expect(mockEstimateResourceLimits).toHaveBeenCalledTimes(1);
        expect(mockSetTransactionMessageComputeUnitLimit).toHaveBeenCalledTimes(2);
        expect(mockSetTransactionMessageComputeUnitLimit).toHaveBeenLastCalledWith(
            1_400_000,
            expect.objectContaining({ resourceLimits: expect.anything() }),
        );
    });

    it('simulates a version 1 transaction when only one resource limit is given', async () => {
        expect.assertions(2);
        const instructions = [{ id: 'instruction' }] as never[];
        const { mobileWallet } = useMobileWalletTestHarness();
        mockEstimateResourceLimits.mockResolvedValue({ computeUnitLimit: 1_000, loadedAccountsDataSizeLimit: 4_096 });

        await mobileWallet.sendTransactions(instructions, { computeUnitLimit: 50_000, version: 1 });

        expect(mockSetTransactionMessageComputeUnitLimit).toHaveBeenCalledWith(50_000, expect.anything());
        expect(mockEstimateResourceLimits).toHaveBeenCalledTimes(1);
    });
});

function createAuthorizationHookValue() {
    return {
        accounts: [createExpectedAccount({ label: 'Primary' })],
        authorizeSession: mockAuthorizeSession,
        authorizeSessionWithSignIn: mockAuthorizeSessionWithSignIn,
        deauthorizeSession: mockDeauthorizeSession,
        deauthorizeSessions: mockDeauthorizeSessions,
        selectedAccount: createExpectedAccount({ label: 'Primary' }),
    };
}

function createContextValue(overrides: Record<string, unknown> = {}) {
    return {
        cache: undefined,
        chain: 'solana:devnet',
        client: {
            rpc: {
                getLatestBlockhash: vi.fn(() => ({
                    send: vi.fn().mockResolvedValue({
                        context: {
                            slot: 42n,
                        },
                        value: {
                            blockhash: 'latest-blockhash',
                            lastValidBlockHeight: 123,
                        },
                    }),
                })),
            },
            rpcSubscriptions: {},
        },
        identity: {
            name: 'Wallet UI',
            uri: 'https://wallet-ui.dev',
        },
        store: {},
        ...overrides,
    };
}

function createTransportWallet({
    authorize = vi.fn(),
    signAndSendTransactions = vi.fn(),
    signMessages = vi.fn(),
    signTransactions = vi.fn(),
}: {
    authorize?: Mock;
    signAndSendTransactions?: Mock;
    signMessages?: Mock;
    signTransactions?: Mock;
} = {}) {
    return {
        authorize,
        signAndSendTransactions,
        signMessages,
        signTransactions,
    };
}

function useMobileWalletTestHarness<TClient extends BaseClient = Client>({
    contextOverrides,
    transportWallet = createTransportWallet(),
}: {
    contextOverrides?: Record<string, unknown>;
    transportWallet?: ReturnType<typeof createTransportWallet>;
} = {}) {
    mockUseContext.mockReturnValue(createContextValue(contextOverrides));
    resetAsyncStorageMock(AsyncStorage as unknown as Parameters<typeof resetAsyncStorageMock>[0]);
    mockAppendTransactionMessageInstructions.mockImplementation((instructions, transactionMessage) => ({
        instructions,
        transactionMessage,
    }));
    mockAuthorizeSession.mockResolvedValue(createExpectedAccount({ label: 'Primary' }));
    mockAuthorizeSessionWithSignIn.mockResolvedValue({
        account: createExpectedAccount({ label: 'Primary' }),
        signature: Uint8Array.from([1, 2, 3]),
        signedMessage: Uint8Array.from([4, 5, 6]),
    });
    mockCreateTransactionMessage.mockReset();
    mockCreateTransactionMessage.mockImplementation(({ version }) => ({ version }));
    mockDecodeBase58.mockReturnValue('decoded-signature');
    mockDeauthorizeSession.mockResolvedValue(undefined);
    mockDeauthorizeSessions.mockResolvedValue(undefined);
    mockEstimateResourceLimits.mockReset();
    mockEstimateResourceLimits.mockResolvedValue({ computeUnitLimit: 1_000 });
    mockPipe.mockImplementation((value, ...steps) => steps.reduce((current, step) => step(current), value));
    mockSetTransactionMessageComputeUnitLimit.mockReset();
    mockSetTransactionMessageComputeUnitLimit.mockImplementation((computeUnitLimit, transactionMessage) => ({
        computeUnitLimit,
        transactionMessage,
    }));
    mockSetTransactionMessageLoadedAccountsDataSizeLimit.mockReset();
    mockSetTransactionMessageLoadedAccountsDataSizeLimit.mockImplementation(
        (loadedAccountsDataSizeLimit, transactionMessage) => ({
            loadedAccountsDataSizeLimit,
            transactionMessage,
        }),
    );
    mockSetTransactionMessageFeePayerSigner.mockImplementation((signer, transactionMessage) => ({
        signer,
        transactionMessage,
    }));
    mockSetTransactionMessageLifetimeUsingBlockhash.mockImplementation((blockhash, transactionMessage) => ({
        blockhash,
        transactionMessage,
    }));
    mockSignAndSendTransactionMessageWithSigners.mockResolvedValue(Uint8Array.from([7, 8, 9]));
    mockTransact.mockImplementation(async callback => await callback(transportWallet));
    mockUseAuthorization.mockReturnValue(createAuthorizationHookValue());

    return {
        mobileWallet: useMobileWallet<TClient>(),
        transportWallet,
    };
}

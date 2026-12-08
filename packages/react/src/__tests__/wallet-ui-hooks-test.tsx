import type { Mock } from 'vitest';

import { SolanaSignAndSendTransaction, SolanaSignTransaction } from '@solana/wallet-standard-features';
import { StandardConnect, StandardDisconnect } from '@wallet-standard/core';
import type { UiWallet, UiWalletAccount } from '@wallet-standard/react';

import { BaseDropdownItemType } from '../base-dropdown';
import { renderHook } from '../test-renderer';
import { createAccount, createWallet } from '../test-utils/wallet-ui-test-utils';
import { ellipsify, useWalletUiDropdown } from '../use-wallet-ui-dropdown';
import { useWalletUiSigner } from '../use-wallet-ui-signer';
import {
    getWalletUiAccountTransactionVersions,
    useWalletUiTransactionVersions,
} from '../use-wallet-ui-transaction-versions';
import { useWalletUiWallet } from '../use-wallet-ui-wallet';

const mockUseBaseDropdown = vi.fn();
const mockUseConnect = vi.fn();
const mockUseDisconnect = vi.fn();
const mockUseWalletAccountTransactionSendingSigner = vi.fn();
const mockUseWallets = vi.fn((): readonly unknown[] => []);
const mockUseWalletUi = vi.fn();
const mockUseWalletUiAccount = vi.fn();
const mockGetWalletAccountFeature = vi.fn((_account?: unknown, _featureName?: unknown) => ({}));
const mockGetWalletFeature = vi.fn((_wallet?: unknown, _featureName?: unknown) => ({}));
const TEST_ICON = 'data:image/png;base64,ZmFrZQ==';

afterEach(() => {
    mockGetWalletAccountFeature.mockReset();
    mockGetWalletAccountFeature.mockImplementation(() => ({}));
    mockGetWalletFeature.mockReset();
    mockGetWalletFeature.mockImplementation(() => ({}));
});

vi.mock('react-error-boundary', async () => {
    const React = await vi.importActual<typeof import('react')>('react');

    return {
        ErrorBoundary: ({ children }: { children: React.ReactNode }) =>
            React.createElement(React.Fragment, null, children),
    };
});

vi.mock('@solana/react', () => ({
    useWalletAccountTransactionSendingSigner: (...args: unknown[]) =>
        mockUseWalletAccountTransactionSendingSigner(...args),
}));

vi.mock('@wallet-standard/react', () => ({
    useConnect: (...args: unknown[]) => mockUseConnect(...args),
    useDisconnect: (...args: unknown[]) => mockUseDisconnect(...args),
    useWallets: () => mockUseWallets(),
}));

vi.mock('@wallet-standard/ui', () => ({
    getWalletAccountFeature: (account: unknown, featureName: unknown) =>
        mockGetWalletAccountFeature(account, featureName),
    getWalletFeature: (wallet: unknown, featureName: unknown) => mockGetWalletFeature(wallet, featureName),
}));

vi.mock('../use-base-dropdown', () => ({
    useBaseDropdown: () => mockUseBaseDropdown(),
}));

vi.mock('../use-wallet-ui', () => ({
    useWalletUi: () => mockUseWalletUi(),
}));

vi.mock('../use-wallet-ui-account', () => ({
    useWalletUiAccount: () => mockUseWalletUiAccount(),
}));

describe('ellipsify', () => {
    it('leaves short strings unchanged and truncates long strings', () => {
        expect(ellipsify('1234567')).toBe('1234567');
        expect(ellipsify('1234567890')).toBe('1234..7890');
    });
});

describe('useWalletUiDropdown', () => {
    it('builds connect items for disconnected wallets', async () => {
        expect.assertions(7);

        const account = createUiWalletAccount({ address: 'phantom-1', walletName: 'Phantom' });
        const connect = vi.fn();
        const dropdown = createDropdownControl();
        const wallet = createUiWallet({ accounts: [account], name: 'Phantom' });

        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi.mockReturnValue({
            account: undefined,
            connect,
            connected: false,
            copy: vi.fn(),
            disconnect: vi.fn(),
            wallet: undefined,
            wallets: [wallet],
        });

        const hook = getHookResult(renderHook(() => useWalletUiDropdown()).result);

        expect(hook.buttonProps.label).toBe('Select Wallet');
        expect(hook.buttonProps.leftSection).toBeUndefined();
        expect(hook.connected).toBe(false);
        expect(hook.dropdown).toBe(dropdown);
        expect(hook.items.map(item => item.label)).toEqual(['Phantom']);
        expect(hook.items[0]?.type).toBe(BaseDropdownItemType.WalletConnect);

        await hook.items[0]?.handler();

        expect(connect).toHaveBeenCalledWith(account);
    });

    it('falls back to the wallet-needed action when no wallets are available', async () => {
        expect.assertions(3);

        const dropdown = createDropdownControl();
        const open = vi.fn();
        const restoreWindow = stubWindowOpen(open);

        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi.mockReturnValue({
            account: undefined,
            connect: vi.fn(),
            connected: false,
            copy: vi.fn(),
            disconnect: vi.fn(),
            wallet: undefined,
            wallets: [],
        });

        try {
            const hook = getHookResult(renderHook(() => useWalletUiDropdown()).result);

            expect(hook.items.map(item => item.label)).toEqual(["You'll need a wallet on Solana to continue"]);
            expect(hook.items[0]?.type).toBe(BaseDropdownItemType.WalletNeeded);

            await hook.items[0]?.handler();

            expect(open).toHaveBeenCalledWith('https://solana.com/solana-wallets', '_blank');
        } finally {
            restoreWindow();
        }
    });

    it('marks unavailable wallets as disabled connect items', async () => {
        expect.assertions(6);

        const connect = vi.fn();
        const dropdown = createDropdownControl();
        const wallet = createUiWallet({ name: 'Phantom' });

        mockGetWalletFeature.mockImplementationOnce(() => {
            throw new Error('stale wallet handle');
        });
        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi.mockReturnValue({
            account: undefined,
            connect,
            connected: false,
            copy: vi.fn(),
            disconnect: vi.fn(),
            wallet: undefined,
            wallets: [wallet],
        });

        const hook = getHookResult(renderHook(() => useWalletUiDropdown()).result);

        expect(mockGetWalletFeature).toHaveBeenCalledWith(wallet, StandardConnect);
        expect(hook.items.map(item => item.label)).toEqual(['Phantom']);
        expect(hook.items[0]?.disabled).toBe(true);
        expect(hook.items[0]?.rightSection).toBe('Unavailable');

        await hook.items[0]?.handler();

        expect(connect).not.toHaveBeenCalled();
        expect(hook.items[0]?.type).toBe(BaseDropdownItemType.Item);
    });

    it('does not select an available wallet when it has no accounts', async () => {
        expect.assertions(2);

        const connect = vi.fn();
        const dropdown = createDropdownControl();
        const wallet = createUiWallet({ name: 'Phantom' });

        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi.mockReturnValue({
            account: undefined,
            connect,
            connected: false,
            copy: vi.fn(),
            disconnect: vi.fn(),
            wallet: undefined,
            wallets: [wallet],
        });

        const hook = getHookResult(renderHook(() => useWalletUiDropdown()).result);

        await hook.items[0]?.handler();

        expect(hook.items[0]?.type).toBe(BaseDropdownItemType.WalletConnect);
        expect(connect).not.toHaveBeenCalled();
    });

    it('builds copy and disconnect actions for connected wallets', async () => {
        expect.assertions(5);

        const account = createUiWalletAccount({ address: '1234567890', walletName: 'Phantom' });
        const copy = vi.fn();
        const disconnect = vi.fn();
        const dropdown = createDropdownControl();
        const wallet = createUiWallet({ accounts: [account], icon: TEST_ICON, name: 'Phantom' });

        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi.mockReturnValue({
            account,
            connect: vi.fn(),
            connected: true,
            copy,
            disconnect,
            wallet,
            wallets: [wallet],
        });

        const hook = getHookResult(renderHook(() => useWalletUiDropdown()).result);

        expect(hook.buttonProps.label).toBe('1234..7890');
        expect(hook.items.map(item => item.label)).toEqual(['Copy Address', 'Disconnect', 'Phantom']);

        await hook.items[0]?.handler();
        await hook.items[1]?.handler();

        expect(copy).toHaveBeenCalled();
        expect(disconnect).toHaveBeenCalled();
        expect(dropdown.close).toHaveBeenCalled();
    });

    it('clears connected state without wallet hooks when the selected wallet is unavailable', async () => {
        expect.assertions(5);

        const disconnect = vi.fn();
        const dropdown = createDropdownControl();
        const wallet = createUiWallet({ icon: TEST_ICON, name: 'Phantom' });

        mockGetWalletFeature.mockImplementation(() => {
            throw new Error('stale wallet handle');
        });
        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi.mockReturnValue({
            account: undefined,
            connect: vi.fn(),
            connected: true,
            copy: vi.fn(),
            disconnect,
            wallet,
            wallets: [wallet],
        });

        const hook = getHookResult(renderHook(() => useWalletUiDropdown()).result);

        expect(mockGetWalletFeature).toHaveBeenCalledWith(wallet, StandardConnect);
        expect(mockGetWalletFeature).not.toHaveBeenCalledWith(wallet, StandardDisconnect);
        expect(hook.items[1]?.type).toBe(BaseDropdownItemType.Item);

        await hook.items[1]?.handler();

        expect(disconnect).toHaveBeenCalled();
        expect(dropdown.close).toHaveBeenCalled();
    });

    it('falls back to the wallet name and connected label when the account is missing', () => {
        expect.assertions(2);

        const dropdown = createDropdownControl();
        const wallet = createUiWallet({ accounts: [], icon: TEST_ICON, name: 'Phantom' });

        mockUseBaseDropdown.mockReturnValue(dropdown);
        mockUseWalletUi
            .mockReturnValueOnce({
                account: undefined,
                connect: vi.fn(),
                connected: true,
                copy: vi.fn(),
                disconnect: vi.fn(),
                wallet,
                wallets: [wallet],
            })
            .mockReturnValueOnce({
                account: undefined,
                connect: vi.fn(),
                connected: true,
                copy: vi.fn(),
                disconnect: vi.fn(),
                wallet: undefined,
                wallets: [],
            });

        const hook = renderHook(() => useWalletUiDropdown());

        expect(getHookResult(hook.result).buttonProps.label).toBe('Phantom');

        hook.rerenderHook(() => useWalletUiDropdown());

        expect(getHookResult(hook.result).buttonProps.label).toBe('Connected');
    });
});

describe('useWalletUiSigner', () => {
    it('delegates to the Solana signer hook with the selected cluster id', () => {
        const account = createAccount({ address: 'phantom-1', walletName: 'Phantom' }) as unknown as UiWalletAccount;
        const signer = { send: vi.fn() };

        mockUseWalletAccountTransactionSendingSigner.mockReturnValue(signer);
        mockUseWalletUi.mockReturnValue({
            cluster: {
                id: 'solana:testnet',
            },
        });

        const hook = renderHook(() => useWalletUiSigner({ account }));

        expect(hook.result.current).toBe(signer);
        expect(mockUseWalletAccountTransactionSendingSigner).toHaveBeenCalledWith(account, 'solana:testnet');
    });
});

describe('getWalletUiAccountTransactionVersions', () => {
    it('reads the versions advertised on the sign-and-send feature', () => {
        expect.assertions(2);

        const account = createUiWalletAccountWithFeatures({
            address: 'seeker-1',
            features: [SolanaSignAndSendTransaction, SolanaSignTransaction],
        });
        mockGetWalletAccountFeature.mockReturnValue({ supportedTransactionVersions: ['legacy', 0, 1] });

        expect(getWalletUiAccountTransactionVersions(account)).toEqual(['legacy', 0, 1]);
        expect(mockGetWalletAccountFeature).toHaveBeenCalledWith(account, SolanaSignAndSendTransaction);
    });

    it('falls back to the sign-transaction feature for wallets that only sign', () => {
        expect.assertions(3);

        const account = createUiWalletAccountWithFeatures({ address: 'ledger-1', features: [SolanaSignTransaction] });
        mockGetWalletAccountFeature.mockReturnValue({ supportedTransactionVersions: ['legacy', 0] });

        expect(getWalletUiAccountTransactionVersions(account)).toEqual(['legacy', 0]);
        expect(mockGetWalletAccountFeature).toHaveBeenCalledTimes(1);
        expect(mockGetWalletAccountFeature).toHaveBeenCalledWith(account, SolanaSignTransaction);
    });

    it('returns no versions for an account without signing features', () => {
        expect.assertions(2);

        const account = createUiWalletAccountWithFeatures({ address: 'watch-1', features: [] });

        expect(getWalletUiAccountTransactionVersions(account)).toEqual([]);
        expect(mockGetWalletAccountFeature).not.toHaveBeenCalled();
    });
});

describe('useWalletUiTransactionVersions', () => {
    const wallets = [{ name: 'Seeker' }];

    afterEach(() => {
        mockUseWallets.mockReset();
        mockUseWallets.mockReturnValue([]);
    });

    it('memoizes the versions while the account handle and wallet list are stable', () => {
        expect.assertions(3);

        const account = createUiWalletAccountWithFeatures({
            address: 'seeker-1',
            features: [SolanaSignAndSendTransaction],
        });
        mockGetWalletAccountFeature.mockReturnValue({ supportedTransactionVersions: ['legacy', 0, 1] });
        mockUseWallets.mockReturnValue(wallets);

        const hook = renderHook(() => useWalletUiTransactionVersions({ account }));
        const first = getHookResult(hook.result);

        hook.rerenderHook(() => useWalletUiTransactionVersions({ account }));

        expect(first).toEqual(['legacy', 0, 1]);
        expect(getHookResult(hook.result)).toBe(first);
        expect(mockGetWalletAccountFeature).toHaveBeenCalledTimes(1);
    });

    it('re-reads the feature when the wallet list changes but the account handle stays the same', () => {
        expect.assertions(3);

        // The MWA wallet starts out advertising legacy and v0, and adds v1 once it learns the connected wallet app
        // supports it. The account handle survives that change; the wallet list does not.
        const account = createUiWalletAccountWithFeatures({
            address: 'seeker-1',
            features: [SolanaSignAndSendTransaction],
        });
        mockGetWalletAccountFeature.mockReturnValue({ supportedTransactionVersions: ['legacy', 0] });
        mockUseWallets.mockReturnValue(wallets);

        const hook = renderHook(() => useWalletUiTransactionVersions({ account }));

        expect(getHookResult(hook.result)).toEqual(['legacy', 0]);

        mockGetWalletAccountFeature.mockReturnValue({ supportedTransactionVersions: ['legacy', 0, 1] });
        mockUseWallets.mockReturnValue([{ name: 'Seeker' }]);
        hook.rerenderHook(() => useWalletUiTransactionVersions({ account }));

        expect(getHookResult(hook.result)).toEqual(['legacy', 0, 1]);
        expect(mockGetWalletAccountFeature).toHaveBeenCalledTimes(2);
    });
});

describe('useWalletUiWallet', () => {
    it('connects the first account and exposes the wallet loading state', async () => {
        expect.assertions(6);

        const account = createUiWalletAccount({ address: 'phantom-1', walletName: 'Phantom' });
        const connect = vi.fn().mockResolvedValue([account]);
        const connectAccount = vi.fn();
        const disconnect = vi.fn().mockResolvedValue(undefined);
        const setAccount = vi.fn();
        const wallet = createUiWallet({ accounts: [account], name: 'Phantom' });

        mockUseConnect.mockReturnValue([true, connect]);
        mockUseDisconnect.mockReturnValue([false, disconnect]);
        mockUseWalletUi.mockReturnValue({ connect: connectAccount });
        mockUseWalletUiAccount.mockReturnValue({ setAccount });

        const hook = getHookResult(renderHook(() => useWalletUiWallet({ wallet })).result);

        expect(hook.isConnecting).toBe(true);
        expect(hook.isDisconnecting).toBe(false);

        await expect(hook.connect()).resolves.toEqual([account]);
        await hook.disconnect();

        expect(setAccount).toHaveBeenCalledWith(account);
        expect(connectAccount).toHaveBeenCalledWith(account);
        expect(disconnect).toHaveBeenCalled();
    });

    it('warns and skips account selection when connect returns no accounts', async () => {
        expect.assertions(6);

        const connect = vi.fn().mockResolvedValue([]);
        const connectAccount = vi.fn();
        const disconnect = vi.fn();
        const setAccount = vi.fn();
        const wallet = createUiWallet({ accounts: [], name: 'Phantom' });

        mockUseConnect.mockReturnValue([false, connect]);
        mockUseDisconnect.mockReturnValue([true, disconnect]);
        mockUseWalletUi.mockReturnValue({ connect: connectAccount });
        mockUseWalletUiAccount.mockReturnValue({ setAccount });

        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const hook = getHookResult(renderHook(() => useWalletUiWallet({ wallet })).result);

            expect(hook.isConnecting).toBe(false);
            expect(hook.isDisconnecting).toBe(true);

            await expect(hook.connect()).resolves.toEqual([]);

            expect(warn).toHaveBeenCalledWith('Connect to Phantom but there are no accounts.');
            expect(connectAccount).not.toHaveBeenCalled();
            expect(setAccount).not.toHaveBeenCalled();
        } finally {
            warn.mockRestore();
        }
    });
});

function createDropdownControl() {
    return {
        api: {},
        close: vi.fn(),
        open: vi.fn(),
    };
}

function stubWindowOpen(open: Mock) {
    if (typeof window !== 'undefined') {
        const spy = vi.spyOn(window, 'open').mockImplementation((...args) => {
            open(...args);
            return null;
        });

        return () => {
            spy.mockRestore();
        };
    }

    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

    Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: {
            open,
        },
    });

    return () => {
        if (descriptor) {
            Object.defineProperty(globalThis, 'window', descriptor);
        } else {
            Reflect.deleteProperty(globalThis, 'window');
        }
    };
}

function createUiWallet({
    accounts = [],
    icon,
    name,
}: {
    accounts?: UiWalletAccount[];
    icon?: UiWallet['icon'];
    name: string;
}): UiWallet {
    return {
        ...(createWallet({
            accounts: accounts as unknown as ReturnType<typeof createAccount>[],
            name,
        }) as unknown as UiWallet),
        ...(icon ? { icon } : {}),
    };
}

function createUiWalletAccount({ address, walletName }: { address: string; walletName: string }): UiWalletAccount {
    return createAccount({ address, walletName }) as unknown as UiWalletAccount;
}

function createUiWalletAccountWithFeatures({
    address,
    features,
}: {
    address: string;
    features: readonly string[];
}): UiWalletAccount {
    return { ...createAccount({ address, walletName: 'Seeker' }), features } as unknown as UiWalletAccount;
}

function getHookResult<T>(result: { __type: 'error'; current: Error } | { __type: 'result'; current?: T }): T {
    if (result.__type === 'error') {
        throw result.current;
    }
    if (result.current === undefined) {
        throw new Error('Missing hook result');
    }
    return result.current;
}

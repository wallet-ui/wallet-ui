import { createStorageAccount, type SolanaCluster } from '@wallet-ui/core';
import React, { useContext } from 'react';
import { act, create } from 'react-test-renderer';

import { createAccount, createWallet, type TestAccount, type TestWallet } from '../test-utils/wallet-ui-test-utils';
import { WalletUiAccountContext } from '../wallet-ui-account-context';
import { WalletUiAccountContextProvider } from '../wallet-ui-account-context-provider';

const CLUSTER: SolanaCluster = {
    id: 'solana:testnet',
    label: 'Testnet',
    url: 'https://api.testnet.solana.com',
};

const mockUseWallets = vi.fn();
let mockWallets: TestWallet[] = [];

vi.mock('@wallet-standard/react', async () => {
    const { mockWalletStandardReact } = await vi.importActual<typeof import('../test-utils/wallet-ui-test-utils')>(
        '../test-utils/wallet-ui-test-utils',
    );
    return mockWalletStandardReact(() => mockUseWallets());
});

describe('WalletUiAccountContextProvider setAccount', () => {
    beforeEach(() => {
        mockUseWallets.mockReset();
        mockUseWallets.mockImplementation(() => mockWallets);
        mockWallets = [];
    });

    it('does not write to storage while rendering after a prior update to the provider', () => {
        expect.assertions(3);

        const account = createAccount({ address: 'phantom-1', walletName: 'Phantom' });
        mockWallets = [createWallet({ accounts: [account], name: 'Phantom' })];
        const storage = createStorageAccount();
        storage.set('Phantom:phantom-1');

        let contextValue: { account?: TestAccount; setAccount(value: TestAccount | undefined): void } | undefined;
        function Probe() {
            contextValue = useContext(WalletUiAccountContext) as typeof contextValue;
            return null;
        }
        const renderNode = () =>
            React.createElement(WalletUiAccountContextProvider, {
                children: React.createElement(Probe),
                cluster: CLUSTER,
                storage,
            });

        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        let renderer!: ReturnType<typeof create>;
        act(() => {
            renderer = create(renderNode());
        });

        // Another tab changes the stored key, which updates the provider through its `useStore`
        // subscription. Any later state updater now runs during render instead of eagerly.
        act(() => {
            storage.set('Phantom:phantom-2');
        });
        act(() => {
            contextValue?.setAccount(undefined);
        });

        const renderWarnings = errorSpy.mock.calls
            .map(call => String(call[0]))
            .filter(message => message.includes('Cannot update a component'));
        errorSpy.mockRestore();
        act(() => {
            renderer.unmount();
        });

        expect(renderWarnings).toEqual([]);
        expect(storage.get()).toBeUndefined();
        expect(contextValue?.account).toBeUndefined();
    });
});

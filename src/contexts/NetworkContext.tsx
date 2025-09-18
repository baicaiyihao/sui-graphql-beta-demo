'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { betaClient } from '@/lib/graphql/beta-client';

export type Network = 'mainnet' | 'testnet' | 'devnet';

interface NetworkContextType {
  network: Network;
  setNetwork: (network: Network) => void;
  endpoint: string;
}

const ENDPOINTS = {
  mainnet: 'https://graphql.mainnet.sui.io/graphql',
  testnet: 'https://graphql.testnet.sui.io/graphql',
  devnet: 'https://graphql.devnet.sui.io/graphql',
};

const NetworkContext = createContext<NetworkContextType | null>(null);

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [network, setNetwork] = useState<Network>('testnet');

  useEffect(() => {
    const saved = localStorage.getItem('sui-network');
    if (saved && (saved === 'mainnet' || saved === 'testnet' || saved === 'devnet')) {
      setNetwork(saved as Network);
      betaClient.setNetwork(saved as Network);
    }
  }, []);

  const handleSetNetwork = (newNetwork: Network) => {
    setNetwork(newNetwork);
    localStorage.setItem('sui-network', newNetwork);
    
    // 更新全局客户端的网络
    betaClient.setNetwork(newNetwork);
    
    // 刷新页面以清除缓存的查询
    window.location.reload();
  };

  return (
    <NetworkContext.Provider
      value={{
        network,
        setNetwork: handleSetNetwork,
        endpoint: ENDPOINTS[network],
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within NetworkProvider');
  }
  return context;
}
'use client';

import { useNetwork } from '@/contexts/NetworkContext';
import { useState } from 'react';

export function NetworkSelector() {
  const { network, setNetwork } = useNetwork();
  const [isOpen, setIsOpen] = useState(false);

  const networks = [
    { id: 'mainnet' as const, label: 'Mainnet', color: 'bg-green-500' },
    { id: 'testnet' as const, label: 'Testnet', color: 'bg-yellow-500' },
    { id: 'devnet' as const, label: 'Devnet', color: 'bg-blue-500' },
  ];

  const currentNetwork = networks.find(n => n.id === network);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 border rounded-lg hover:bg-gray-50 transition-colors"
      >
        <span className={`w-2 h-2 rounded-full ${currentNetwork?.color}`}></span>
        <span className="text-sm font-medium">{currentNetwork?.label}</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-36 bg-white rounded-lg shadow-lg border z-20">
            {networks.map((net) => (
              <button
                key={net.id}
                onClick={() => {
                  setNetwork(net.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 transition-colors ${
                  network === net.id ? 'bg-gray-50' : ''
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${net.color}`}></span>
                <span className="text-sm">{net.label}</span>
                {network === net.id && (
                  <svg className="w-4 h-4 ml-auto text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
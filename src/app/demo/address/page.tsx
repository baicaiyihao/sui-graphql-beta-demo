'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { GET_ADDRESS_TRANSACTIONS } from '@/lib/graphql/queries/address';

export default function AddressPage() {
  const [address, setAddress] = useState('');
  const [searchAddress, setSearchAddress] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['addressTx', searchAddress],
    queryFn: () =>
      betaClient.query(GET_ADDRESS_TRANSACTIONS, {
        address: searchAddress,
        first: 20,
      }),
    enabled: !!searchAddress,
  });

  const handleSearch = () => {
    if (address) {
      setSearchAddress(address);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Address Explorer</h1>
      
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter address (0x...)"
          className="flex-1 px-4 py-2 border rounded-lg"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg"
        >
          Search
        </button>
      </div>

      {isLoading && <p>Loading...</p>}

      {data?.transactions && (
        <div>
          <h2 className="text-xl font-bold mb-4">
            Transactions ({data.transactions.nodes.length}
            {data.transactions.pageInfo.hasNextPage && '+'})
          </h2>
          
          <div className="space-y-2">
            {data.transactions.nodes.map((tx: any) => (
              <div key={tx.digest} className="p-4 bg-gray-100 rounded-lg">
                <p className="font-mono text-sm">{tx.digest}</p>
                <p className="text-sm">Status: {tx.effects?.status}</p>
                <p className="text-sm">
                  Gas: {tx.effects?.gasEffects?.gasSummary?.computationCost}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { GET_TRANSACTION_BY_DIGEST } from '@/lib/graphql/queries/advanced';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Loading } from './ui/Loading';

interface TransactionDetailsProps {
  initialDigest?: string;
}

export function TransactionDetails({ initialDigest = '' }: TransactionDetailsProps) {
  const [digest, setDigest] = useState(initialDigest);
  const [searchDigest, setSearchDigest] = useState(initialDigest);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['transaction', searchDigest],
    queryFn: () =>
      betaClient.query(GET_TRANSACTION_BY_DIGEST, { digest: searchDigest }),
    enabled: !!searchDigest,
  });

  const handleSearch = () => {
    if (digest && digest !== searchDigest) {
      setSearchDigest(digest);
    } else if (digest) {
      refetch();
    }
  };

  return (
    <Card title="Transaction Details">
      <div className="space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter transaction digest"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={digest}
            onChange={(e) => setDigest(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={!digest || isLoading}>
            {isLoading ? 'Loading...' : 'Search'}
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            Error: {(error as Error).message}
          </div>
        )}

        {isLoading && <Loading />}

        {data?.transaction && (
          <div className="space-y-3">
            <div className="p-4 bg-gray-50 rounded-lg space-y-2">
              <h3 className="font-semibold text-lg">Transaction Info</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-600">Digest:</span>
                <span className="font-mono truncate">{data.transaction.digest}</span>
                
                <span className="text-gray-600">Status:</span>
                <span
                  className={`font-semibold ${
                    data.transaction.effects?.status === 'SUCCESS'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {data.transaction.effects?.status}
                </span>

                <span className="text-gray-600">Gas Price:</span>
                <span>{data.transaction.gasInput?.gasPrice}</span>

                <span className="text-gray-600">Gas Budget:</span>
                <span>{data.transaction.gasInput?.gasBudget}</span>
              </div>
            </div>

            {data.transaction.effects && (
              <div className="p-4 bg-blue-50 rounded-lg space-y-2">
                <h3 className="font-semibold text-lg">Effects</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-gray-600">Checkpoint:</span>
                  <span>{data.transaction.effects.checkpoint?.sequenceNumber}</span>

                  <span className="text-gray-600">Epoch:</span>
                  <span>{data.transaction.effects.epoch?.epochId}</span>

                  <span className="text-gray-600">Timestamp:</span>
                  <span>
                    {data.transaction.effects.timestamp
                      ? new Date(parseInt(data.transaction.effects.timestamp)).toLocaleString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import {
  GET_TRANSACTION_BY_DIGEST,
  GET_TRANSACTIONS_BY_AFFECTED_OBJECT,
} from '@/lib/graphql/queries/advanced';

export default function TransactionsPage() {
  const [digest, setDigest] = useState('');
  const [objectId, setObjectId] = useState('');

  const {
    data: transaction,
    isLoading: loadingTx,
    refetch: fetchTransaction,
  } = useQuery({
    queryKey: ['transaction', digest],
    queryFn: () => betaClient.query(GET_TRANSACTION_BY_DIGEST, { digest }),
    enabled: false,
  });

  const {
    data: affectedTxs,
    isLoading: loadingAffected,
    refetch: fetchAffected,
  } = useQuery({
    queryKey: ['affectedTransactions', objectId],
    queryFn: () =>
      betaClient.query(GET_TRANSACTIONS_BY_AFFECTED_OBJECT, {
        objectID: objectId,
      }),
    enabled: false,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Transactions Explorer</h1>

      <Card title="Get Transaction by Digest">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter transaction digest"
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={digest}
              onChange={(e) => setDigest(e.target.value)}
            />
            <Button
              onClick={() => fetchTransaction()}
              disabled={!digest || loadingTx}
            >
              Search
            </Button>
          </div>

          {loadingTx && <Loading />}

          {transaction?.transaction && (
            <div className="p-4 bg-gray-50 rounded-lg space-y-2">
              <p>
                <strong>Digest:</strong> {transaction.transaction.digest}
              </p>
              <p>
                <strong>Gas Price:</strong>{' '}
                {transaction.transaction.gasInput?.gasPrice}
              </p>
              <p>
                <strong>Gas Budget:</strong>{' '}
                {transaction.transaction.gasInput?.gasBudget}
              </p>
              <p>
                <strong>Status:</strong>{' '}
                {transaction.transaction.effects?.status}
              </p>
              <p>
                <strong>Timestamp:</strong>{' '}
                {transaction.transaction.effects?.timestamp}
              </p>
            </div>
          )}
        </div>
      </Card>

      <Card title="Transactions by Affected Object">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter object ID"
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={objectId}
              onChange={(e) => setObjectId(e.target.value)}
            />
            <Button
              onClick={() => fetchAffected()}
              disabled={!objectId || loadingAffected}
            >
              Search
            </Button>
          </div>

          {loadingAffected && <Loading />}

          {affectedTxs?.transactions?.nodes && (
            <div className="space-y-2">
              {affectedTxs.transactions.nodes.map((tx: any, index: number) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm">
                    <strong>Digest:</strong> {tx.digest}
                  </p>
                  <p className="text-sm">
                    <strong>Sender:</strong> {tx.sender?.address}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
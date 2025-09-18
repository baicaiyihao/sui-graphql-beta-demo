'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { Card } from '@/components/ui/Card';
import { Loading } from '@/components/ui/Loading';
import { GET_REFERENCE_GAS_PRICE, GET_HISTORICAL_EPOCH } from '@/lib/graphql/queries/basic';

export default function EpochPage() {
  const [epochId, setEpochId] = useState<number | null>(null);

  const { data: currentEpoch, isLoading: loadingCurrent } = useQuery({
    queryKey: ['currentEpoch'],
    queryFn: () =>
      betaClient.query<{ epoch: { referenceGasPrice: string } }>(
        GET_REFERENCE_GAS_PRICE
      ),
  });

  const { data: historicalEpoch, isLoading: loadingHistorical } = useQuery({
    queryKey: ['historicalEpoch', epochId],
    queryFn: () =>
      betaClient.query(GET_HISTORICAL_EPOCH, { epochId }),
    enabled: epochId !== null,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Epoch Information</h1>

      <Card title="Current Epoch">
        {loadingCurrent ? (
          <Loading />
        ) : (
          <div className="space-y-2">
            <p>
              <span className="font-semibold">Reference Gas Price:</span>{' '}
              {currentEpoch?.epoch?.referenceGasPrice}
            </p>
          </div>
        )}
      </Card>

      <Card title="Query Historical Epoch">
        <div className="space-y-4">
          <input
            type="number"
            placeholder="Enter epoch ID"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setEpochId(Number(e.target.value) || null)}
          />

          {loadingHistorical && <Loading />}

          {historicalEpoch?.epoch && (
            <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
              <p>
                <strong>Epoch ID:</strong> {historicalEpoch.epoch.epochId}
              </p>
              <p>
                <strong>Total Stake Rewards:</strong>{' '}
                {historicalEpoch.epoch.totalStakeRewards}
              </p>
              <p>
                <strong>Reference Gas Price:</strong>{' '}
                {historicalEpoch.epoch.referenceGasPrice}
              </p>
              <p>
                <strong>Total Checkpoints:</strong>{' '}
                {historicalEpoch.epoch.totalCheckpoints}
              </p>
              <p>
                <strong>Total Gas Fees:</strong>{' '}
                {historicalEpoch.epoch.totalGasFees}
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
'use client';

import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { GET_REFERENCE_GAS_PRICE } from '@/lib/graphql/queries/basic';
import { Card } from './ui/Card';
import { Loading } from './ui/Loading';

export function EpochInfo() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['epochInfo'],
    queryFn: () =>
      betaClient.query<{ epoch: { referenceGasPrice: string } }>(
        GET_REFERENCE_GAS_PRICE
      ),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) return <Loading />;
  if (error) return <div className="text-red-500">Error loading epoch info</div>;

  return (
    <Card title="Current Epoch Information">
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-600">Reference Gas Price:</span>
          <span className="font-mono font-semibold">
            {data?.epoch?.referenceGasPrice || 'N/A'}
          </span>
        </div>
      </div>
    </Card>
  );
}
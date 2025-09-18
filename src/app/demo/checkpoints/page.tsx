'use client';

import { useState, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { betaClient } from '@/lib/graphql/beta-client';
import {
  GET_CHECKPOINTS_FORWARD,
  GET_CHECKPOINTS_BACKWARD,
} from '@/lib/graphql/queries/pagination';

interface Checkpoint {
  digest: string;
  timestamp: string;
  sequenceNumber: number;
}

export default function CheckpointsPage() {
  const [forwardCheckpoints, setForwardCheckpoints] = useState<Checkpoint[]>([]);
  const [backwardCheckpoints, setBackwardCheckpoints] = useState<Checkpoint[]>([]);
  const [forwardCursor, setForwardCursor] = useState<string | null>(null);
  const [backwardCursor, setBackwardCursor] = useState<string | null>(null);
  const [hasNextForward, setHasNextForward] = useState(true);
  const [hasPrevBackward, setHasPrevBackward] = useState(true);
  const [loading, setLoading] = useState(false);

  const loadForward = useCallback(async () => {
    setLoading(true);
    try {
      const result = await betaClient.query<{
        checkpoints: {
          pageInfo: { hasNextPage: boolean; endCursor: string };
          nodes: Checkpoint[];
        };
      }>(GET_CHECKPOINTS_FORWARD, {
        first: 5,
        after: forwardCursor,
      });

      setForwardCheckpoints((prev) => [...prev, ...result.checkpoints.nodes]);
      setForwardCursor(result.checkpoints.pageInfo.endCursor);
      setHasNextForward(result.checkpoints.pageInfo.hasNextPage);
    } catch (error) {
      console.error('Failed to load checkpoints:', error);
    } finally {
      setLoading(false);
    }
  }, [forwardCursor]);

  const loadBackward = useCallback(async () => {
    setLoading(true);
    try {
      const result = await betaClient.query<{
        checkpoints: {
          pageInfo: { hasPreviousPage: boolean; startCursor: string };
          nodes: Checkpoint[];
        };
      }>(GET_CHECKPOINTS_BACKWARD, {
        last: 5,
        before: backwardCursor,
      });

      setBackwardCheckpoints((prev) => [...prev, ...result.checkpoints.nodes]);
      setBackwardCursor(result.checkpoints.pageInfo.startCursor);
      setHasPrevBackward(result.checkpoints.pageInfo.hasPreviousPage);
    } catch (error) {
      console.error('Failed to load checkpoints:', error);
    } finally {
      setLoading(false);
    }
  }, [backwardCursor]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Checkpoints Browser</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Forward Pagination (Genesis → Latest)">
          <div className="space-y-4">
            {forwardCheckpoints.length === 0 ? (
              <p className="text-gray-500">Click load to start</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {forwardCheckpoints.map((cp) => (
                  <div key={cp.digest} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold">
                      Sequence: {cp.sequenceNumber}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(parseInt(cp.timestamp)).toLocaleString()}
                    </p>
                    <p className="text-xs truncate">Digest: {cp.digest}</p>
                  </div>
                ))}
              </div>
            )}

            {hasNextForward && (
              <Button
                onClick={loadForward}
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Loading...' : 'Load More →'}
              </Button>
            )}
          </div>
        </Card>

        <Card title="Backward Pagination (Latest → Genesis)">
          <div className="space-y-4">
            {backwardCheckpoints.length === 0 ? (
              <p className="text-gray-500">Click load to start</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {backwardCheckpoints.map((cp) => (
                  <div key={cp.digest} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold">
                      Sequence: {cp.sequenceNumber}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(parseInt(cp.timestamp)).toLocaleString()}
                    </p>
                    <p className="text-xs truncate">Digest: {cp.digest}</p>
                  </div>
                ))}
              </div>
            )}

            {hasPrevBackward && (
              <Button
                onClick={loadBackward}
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Loading...' : '← Load Previous'}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
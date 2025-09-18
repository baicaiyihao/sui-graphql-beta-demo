'use client';

import { usePagination } from '@/hooks/usePagination';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Loading } from './ui/Loading';

export function CheckpointList() {
  const { items, loading, hasMore, loadMore, error } = usePagination(
    'checkpoints',
    5
  );

  return (
    <Card title="Recent Checkpoints">
      <div className="space-y-4">
        {items.length === 0 && !loading && (
          <p className="text-gray-500 text-center">No checkpoints loaded yet</p>
        )}

        <div className="space-y-2">
          {items.map((checkpoint: any) => (
            <div
              key={checkpoint.digest}
              className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">
                    Checkpoint #{checkpoint.sequenceNumber}
                  </p>
                  <p className="text-xs text-gray-600">
                    {new Date(parseInt(checkpoint.timestamp)).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono truncate max-w-xs">
                    {checkpoint.digest}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            Error: {error.message}
          </div>
        )}

        {loading && <Loading />}

        {hasMore && !loading && (
          <Button onClick={loadMore} className="w-full">
            Load More Checkpoints
          </Button>
        )}

        {!hasMore && items.length > 0 && (
          <p className="text-center text-gray-500 text-sm">
            No more checkpoints to load
          </p>
        )}
      </div>
    </Card>
  );
}
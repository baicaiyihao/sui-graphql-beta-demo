'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { GET_OBJECT_DETAILS } from '@/lib/graphql/queries/advanced';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Loading } from './ui/Loading';

export function ObjectExplorer() {
  const [objectId, setObjectId] = useState('');
  const [searchId, setSearchId] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['object', searchId],
    queryFn: () => betaClient.query(GET_OBJECT_DETAILS, { objectId: searchId }),
    enabled: !!searchId,
  });

  const handleSearch = () => {
    if (objectId && objectId !== searchId) {
      setSearchId(objectId);
    } else if (objectId) {
      refetch();
    }
  };

  return (
    <Card title="Object Explorer">
      <div className="space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter object ID"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={objectId}
            onChange={(e) => setObjectId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={!objectId || isLoading}>
            Explore
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            Error: {(error as Error).message}
          </div>
        )}

        {isLoading && <Loading />}

        {data?.object && (
          <div className="space-y-3">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Object Information</h3>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-gray-600">Address:</span>{' '}
                  <span className="font-mono">{data.object.address}</span>
                </p>
                <p>
                  <span className="text-gray-600">Version:</span>{' '}
                  {data.object.version}
                </p>
                <p>
                  <span className="text-gray-600">Digest:</span>{' '}
                  <span className="font-mono truncate">{data.object.digest}</span>
                </p>
              </div>
            </div>

            {data.object.asMoveObject && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold mb-2">Move Object Details</h3>
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="text-gray-600">Type:</span>{' '}
                    <span className="font-mono text-xs">
                      {data.object.asMoveObject.contents?.type?.repr}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="text-gray-600">Has Public Transfer:</span>{' '}
                    <span className="font-semibold">
                      {data.object.asMoveObject.hasPublicTransfer ? 'Yes' : 'No'}
                    </span>
                  </p>
                  {data.object.asMoveObject.contents?.json && (
                    <details>
                      <summary className="cursor-pointer text-sm text-blue-600">
                        View Contents
                      </summary>
                      <pre className="mt-2 p-2 bg-white rounded text-xs overflow-x-auto">
                        {JSON.stringify(
                          data.object.asMoveObject.contents.json,
                          null,
                          2
                        )}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { GET_OBJECTS_BY_TYPE, GET_OWNED_OBJECTS } from '@/lib/graphql/queries/advanced';

export default function ObjectsPage() {
  const [objectType, setObjectType] = useState('0x2::coin::Coin<0x2::sui::SUI>');
  const [ownerAddress, setOwnerAddress] = useState('');

  const {
    data: objectsByType,
    isLoading: loadingType,
    refetch: fetchByType,
  } = useQuery({
    queryKey: ['objectsByType', objectType],
    queryFn: () => betaClient.query(GET_OBJECTS_BY_TYPE, { type: objectType }),
    enabled: false,
  });

  const {
    data: ownedObjects,
    isLoading: loadingOwned,
    refetch: fetchOwned,
  } = useQuery({
    queryKey: ['ownedObjects', ownerAddress],
    queryFn: () =>
      betaClient.query(GET_OWNED_OBJECTS, {
        owner: ownerAddress,
        first: 10,
      }),
    enabled: false,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Objects Explorer</h1>

      <Card title="Get Objects by Type">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter object type (e.g., 0x2::coin::Coin<0x2::sui::SUI>)"
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={objectType}
              onChange={(e) => setObjectType(e.target.value)}
            />
            <Button
              onClick={() => fetchByType()}
              disabled={!objectType || loadingType}
            >
              Search
            </Button>
          </div>

          {loadingType && <Loading />}

          {objectsByType?.objects?.nodes && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {objectsByType.objects.nodes.map((obj: any, index: number) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-mono">
                    <strong>Address:</strong> {obj.address}
                  </p>
                  <p className="text-sm">
                    <strong>Digest:</strong> {obj.digest}
                  </p>
                  {obj.asMoveObject?.contents?.json && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm text-blue-600">
                        View Contents
                      </summary>
                      <pre className="mt-2 p-2 bg-white rounded text-xs overflow-x-auto">
                        {JSON.stringify(obj.asMoveObject.contents.json, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <Card title="Get Owned Objects">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter owner address"
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={ownerAddress}
              onChange={(e) => setOwnerAddress(e.target.value)}
            />
            <Button
              onClick={() => fetchOwned()}
              disabled={!ownerAddress || loadingOwned}
            >
              Search
            </Button>
          </div>

          {loadingOwned && <Loading />}

          {ownedObjects?.address?.objects?.nodes && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {ownedObjects.address.objects.nodes.map(
                (obj: any, index: number) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-mono">
                      <strong>Address:</strong> {obj.address}
                    </p>
                    <p className="text-sm">
                      <strong>Version:</strong> {obj.version}
                    </p>
                    <p className="text-sm">
                      <strong>Type:</strong>{' '}
                      {obj.asMoveObject?.contents?.type?.repr}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
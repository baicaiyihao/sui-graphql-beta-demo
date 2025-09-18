'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { GET_ALL_DYNAMIC_FIELDS } from '@/lib/graphql/queries/advanced';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Loading } from './ui/Loading';

export function DynamicFieldViewer() {
  const [objectAddress, setObjectAddress] = useState('');
  const [searchAddress, setSearchAddress] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dynamicFields', searchAddress],
    queryFn: () =>
      betaClient.query(GET_ALL_DYNAMIC_FIELDS, { id: searchAddress }),
    enabled: !!searchAddress,
  });

  const handleSearch = () => {
    if (objectAddress && objectAddress !== searchAddress) {
      setSearchAddress(objectAddress);
    } else if (objectAddress) {
      refetch();
    }
  };

  return (
    <Card title="Dynamic Field Viewer">
      <div className="space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter object address with dynamic fields"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={objectAddress}
            onChange={(e) => setObjectAddress(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={!objectAddress || isLoading}>
            View Fields
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            Error: {(error as Error).message}
          </div>
        )}

        {isLoading && <Loading />}

        {data?.address?.dynamicFields?.nodes && (
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Found {data.address.dynamicFields.nodes.length} dynamic field(s)
            </p>
            
            {data.address.dynamicFields.nodes.map((field: any, index: number) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-gray-600">Field #{index + 1}</span>
                  </div>
                  
                  {field.name && (
                    <div>
                      <p className="text-sm font-semibold">Name:</p>
                      <p className="text-xs font-mono">{field.name.type?.repr}</p>
                    </div>
                  )}

                  {field.value && (
                    <div>
                      <p className="text-sm font-semibold">Value Type:</p>
                      <p className="text-xs">{field.value.__typename}</p>
                      
                      {field.value.json && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm text-blue-600">
                            View Value
                          </summary>
                          <pre className="mt-2 p-2 bg-white rounded text-xs overflow-x-auto">
                            {JSON.stringify(field.value.json, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {data?.address?.dynamicFields?.nodes?.length === 0 && (
          <p className="text-gray-500 text-center">No dynamic fields found</p>
        )}
      </div>
    </Card>
  );
}
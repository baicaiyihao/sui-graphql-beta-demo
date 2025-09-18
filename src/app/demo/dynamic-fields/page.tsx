'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { betaClient } from '@/lib/graphql/beta-client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import {
  GET_DYNAMIC_FIELD,
  GET_ALL_DYNAMIC_FIELDS,
} from '@/lib/graphql/queries/advanced';

export default function DynamicFieldsPage() {
  const [objectAddress, setObjectAddress] = useState('');
  const [fieldType, setFieldType] = useState('');
  const [fieldBcs, setFieldBcs] = useState('');

  const {
    data: dynamicField,
    isLoading: loadingField,
    refetch: fetchField,
  } = useQuery({
    queryKey: ['dynamicField', objectAddress, fieldType, fieldBcs],
    queryFn: () =>
      betaClient.query(GET_DYNAMIC_FIELD, {
        objectAddress,
        fieldType,
        fieldBcs,
      }),
    enabled: false,
  });

  const {
    data: allFields,
    isLoading: loadingAll,
    refetch: fetchAllFields,
  } = useQuery({
    queryKey: ['allDynamicFields', objectAddress],
    queryFn: () =>
      betaClient.query(GET_ALL_DYNAMIC_FIELDS, {
        id: objectAddress,
      }),
    enabled: false,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dynamic Fields Explorer</h1>

      <Card title="Get Specific Dynamic Field">
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Object Address"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={objectAddress}
            onChange={(e) => setObjectAddress(e.target.value)}
          />
          <input
            type="text"
            placeholder="Field Type (e.g., 0x2::kiosk::Lock)"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={fieldType}
            onChange={(e) => setFieldType(e.target.value)}
          />
          <input
            type="text"
            placeholder="Field BCS (base64 encoded)"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={fieldBcs}
            onChange={(e) => setFieldBcs(e.target.value)}
          />

          <Button
            onClick={() => fetchField()}
            disabled={!objectAddress || !fieldType || !fieldBcs || loadingField}
            className="w-full"
          >
            Fetch Dynamic Field
          </Button>

          {loadingField && <Loading />}

          {dynamicField?.object?.dynamicField && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Field Data:</h3>
              <pre className="text-xs overflow-x-auto">
                {JSON.stringify(dynamicField.object.dynamicField, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </Card>

      <Card title="Get All Dynamic Fields">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Object Address"
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={objectAddress}
              onChange={(e) => setObjectAddress(e.target.value)}
            />
            <Button
              onClick={() => fetchAllFields()}
              disabled={!objectAddress || loadingAll}
            >
              Fetch All Fields
            </Button>
          </div>

          {loadingAll && <Loading />}

          {allFields?.address?.dynamicFields?.nodes && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {allFields.address.dynamicFields.nodes.map(
                (field: any, index: number) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm">
                      <strong>Name Type:</strong> {field.name?.type?.repr}
                    </p>
                    <p className="text-sm">
                      <strong>Value Type:</strong> {field.value?.__typename}
                    </p>
                    {field.value?.json && (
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
                )
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
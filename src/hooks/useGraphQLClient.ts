import { useNetwork } from '@/contexts/NetworkContext';
import { useMemo } from 'react';

export function useGraphQLClient() {
  const { network } = useNetwork();

  const client = useMemo(() => {
    return {
      async query(query: string, variables?: any) {
        const response = await fetch('/api/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-sui-network': network,
          },
          body: JSON.stringify({ query, variables }),
        });

        const data = await response.json();
        
        if (data.errors) {
          throw new Error(data.errors[0].message);
        }
        
        return data.data;
      }
    };
  }, [network]);

  return client;
}
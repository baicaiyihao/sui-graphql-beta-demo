import { useState, useEffect, useCallback } from 'react';
import { betaClient } from '@/lib/graphql/beta-client';
import { handleGraphQLError } from '@/lib/graphql/error-handling';

export function useSuiQuery<T = any>(
  query: string,
  variables?: Record<string, any>,
  options?: {
    enabled?: boolean;
    refetchInterval?: number;
    onSuccess?: (data: T) => void;
    onError?: (error: Error) => void;
  }
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    if (options?.enabled === false) return;

    setLoading(true);
    setError(null);

    try {
      const result = await betaClient.query<T>(query, variables);
      setData(result);
      options?.onSuccess?.(result);
    } catch (err) {
      const formattedError = handleGraphQLError(err);
      setError(formattedError);
      options?.onError?.(formattedError);
    } finally {
      setLoading(false);
    }
  }, [query, JSON.stringify(variables), options?.enabled]);

  useEffect(() => {
    execute();

    if (options?.refetchInterval) {
      const interval = setInterval(execute, options.refetchInterval);
      return () => clearInterval(interval);
    }
  }, [execute, options?.refetchInterval]);

  return {
    data,
    loading,
    error,
    refetch: execute,
    isSuccess: !loading && !error && data !== null,
    isError: !loading && error !== null,
  };
}

// Lazy query hook
export function useLazySuiQuery<T = any>(
  query: string
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async (variables?: Record<string, any>) => {
    setLoading(true);
    setError(null);

    try {
      const result = await betaClient.query<T>(query, variables);
      setData(result);
      return result;
    } catch (err) {
      const formattedError = handleGraphQLError(err);
      setError(formattedError);
      throw formattedError;
    } finally {
      setLoading(false);
    }
  }, [query]);

  return [execute, { data, loading, error }] as const;
}
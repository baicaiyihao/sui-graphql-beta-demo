import { useState, useCallback, useEffect } from 'react';
import { betaClient } from '@/lib/graphql/beta-client';
import { GET_CHECKPOINTS_FORWARD } from '@/lib/graphql/queries/pagination';

interface PaginationOptions {
  pageSize?: number;
  initialCursor?: string | null;
  autoLoad?: boolean;
}

export function usePagination<T = any>(
  queryName: string,
  pageSize: number = 10,
  options?: PaginationOptions
) {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(
    options?.initialCursor || null
  );
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Map query names to actual queries
  const getQuery = (name: string) => {
    switch (name) {
      case 'checkpoints':
        return GET_CHECKPOINTS_FORWARD;
      // Add more queries as needed
      default:
        throw new Error(`Unknown query: ${name}`);
    }
  };

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError(null);

    try {
      const query = getQuery(queryName);
      const result = await betaClient.query<any>(query, {
        first: options?.pageSize || pageSize,
        after: cursor,
      });

      // Extract data based on query structure
      const queryKey = queryName; // e.g., 'checkpoints'
      const response = result[queryKey];
      
      if (!response) {
        throw new Error(`No data returned for query: ${queryName}`);
      }

      const newItems = response.nodes || [];
      setItems((prev) => [...prev, ...newItems]);
      setCursor(response.pageInfo?.endCursor || null);
      setHasMore(response.pageInfo?.hasNextPage || false);
      setTotalCount((prev) => prev + newItems.length);
    } catch (err: any) {
      console.error('Pagination failed:', err);
      setError(err instanceof Error ? err : new Error('Pagination failed'));
    } finally {
      setLoading(false);
    }
  }, [queryName, pageSize, cursor, loading, hasMore, options?.pageSize]);

  const reset = useCallback(() => {
    setItems([]);
    setCursor(null);
    setHasMore(true);
    setError(null);
    setTotalCount(0);
  }, []);

  const refresh = useCallback(async () => {
    reset();
    await loadMore();
  }, [reset, loadMore]);

  // Auto-load on mount if specified
  useEffect(() => {
    if (options?.autoLoad && items.length === 0 && !loading) {
      loadMore();
    }
  }, [options?.autoLoad]);

  return {
    items,
    loading,
    error,
    hasMore,
    loadMore,
    reset,
    refresh,
    totalCount,
    cursor,
  };
}

// Infinite scroll hook
export function useInfiniteScroll<T = any>(
  queryName: string,
  pageSize: number = 10,
  options?: {
    rootMargin?: string;
    threshold?: number;
  }
) {
  const [observerRef, setObserverRef] = useState<HTMLElement | null>(null);
  const pagination = usePagination<T>(queryName, pageSize);

  useEffect(() => {
    if (!observerRef || !pagination.hasMore || pagination.loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          pagination.loadMore();
        }
      },
      {
        rootMargin: options?.rootMargin || '100px',
        threshold: options?.threshold || 0.1,
      }
    );

    observer.observe(observerRef);

    return () => {
      observer.disconnect();
    };
  }, [observerRef, pagination.hasMore, pagination.loading, pagination.loadMore]);

  return {
    ...pagination,
    setObserverRef,
  };
}
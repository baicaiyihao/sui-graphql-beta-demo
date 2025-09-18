import { betaClient } from './beta-client';

// Batch query helper
export async function batchQuery(
  queries: Array<{ query: string; variables?: any }>
) {
  const results = await Promise.allSettled(
    queries.map(({ query, variables }) =>
      betaClient.query(query, variables)
    )
  );

  return results.map((result, index) => ({
    index,
    success: result.status === 'fulfilled',
    data: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason : null,
  }));
}

// Retry helper
export async function queryWithRetry<T>(
  query: string,
  variables?: any,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await betaClient.query<T>(query, variables);
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }

  throw lastError;
}

// Simple in-memory cache
class QueryCache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private ttl = 60000; // 1 minute default

  constructor(ttl?: number) {
    if (ttl) this.ttl = ttl;
  }

  set(key: string, data: any) {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  get(key: string) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clear() {
    this.cache.clear();
  }

  delete(key: string) {
    this.cache.delete(key);
  }
}

export const queryCache = new QueryCache();

// Cached query helper
export async function cachedQuery<T>(
  query: string,
  variables?: any
): Promise<T> {
  const cacheKey = JSON.stringify({ query, variables });
  const cached = queryCache.get(cacheKey);

  if (cached) {
    return cached as T;
  }

  const result = await betaClient.query<T>(query, variables);
  queryCache.set(cacheKey, result);
  return result;
}

// Format large numbers
export function formatNumber(num: string | number): string {
  const n = typeof num === 'string' ? parseInt(num) : num;
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(2) + 'K';
  return n.toString();
}

// Format timestamp
export function formatTimestamp(timestamp: string | number): string {
  const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
  return new Date(ts).toLocaleString();
}

// Truncate address
export function truncateAddress(address: string, length = 6): string {
  if (address.length <= length * 2) return address;
  return `${address.slice(0, length)}...${address.slice(-length)}`;
}

// Parse SUI amount
export function parseSuiAmount(amount: string): string {
  const value = BigInt(amount);
  const sui = value / BigInt(1e9);
  const remainder = value % BigInt(1e9);
  return `${sui}.${remainder.toString().padStart(9, '0')} SUI`;
}

// Validate Sui address
export function isValidSuiAddress(address: string): boolean {
  const suiAddressRegex = /^0x[a-fA-F0-9]{64}$/;
  return suiAddressRegex.test(address);
}

// Validate transaction digest
export function isValidTransactionDigest(digest: string): boolean {
  // Base58 encoded 32 bytes
  const digestRegex = /^[1-9A-HJ-NP-Za-km-z]{44}$/;
  return digestRegex.test(digest);
}
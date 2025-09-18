// src/lib/graphql/error-handling.ts

export class GraphQLError extends Error {
  constructor(
    message: string,
    public code?: string,
    public extensions?: any
  ) {
    super(message);
    this.name = 'GraphQLError';
  }
}

export function handleGraphQLError(error: any): GraphQLError {
  // 处理来自 API 路由的错误响应
  if (error.response?.errors?.[0]) {
    const gqlError = error.response.errors[0];
    return new GraphQLError(
      gqlError.message,
      gqlError.extensions?.code,
      gqlError.extensions
    );
  }

  // 处理 fetch 错误
  if (error instanceof Response) {
    return new GraphQLError(`HTTP error! status: ${error.status}`);
  }

  if (error.message) {
    return new GraphQLError(error.message);
  }

  return new GraphQLError('Unknown GraphQL error');
}

// Error type guards
export function isNetworkError(error: any): boolean {
  return error.code === 'ENOTFOUND' || 
         error.code === 'ECONNREFUSED' ||
         error.message?.includes('network') ||
         error.message?.includes('fetch');
}

export function isAuthenticationError(error: any): boolean {
  return error.code === 'UNAUTHENTICATED' ||
         error.extensions?.code === 'UNAUTHENTICATED';
}

export function isRateLimitError(error: any): boolean {
  return error.code === 'RATE_LIMITED' ||
         error.extensions?.code === 'RATE_LIMITED' ||
         error.status === 429;
}

// 直接查询函数（不依赖 betaClient）
async function executeQuery<T>(
  query: string,
  variables?: any,
  options?: {
    withUsage?: boolean;
    network?: string;
  }
): Promise<T> {
  const response = await fetch('/api/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sui-network': options?.network || 'testnet',
      ...(options?.withUsage && { 'x-sui-rpc-show-usage': 'true' })
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  if (data.errors) {
    throw handleGraphQLError({ response: data });
  }

  return options?.withUsage ? data : data.data;
}

// 更新后的监控查询
export async function monitoredQuery<T>(
  query: string,
  variables?: any,
  options?: {
    onSuccess?: (duration: number, usage?: any) => void;
    onError?: (error: Error) => void;
    retryOnError?: boolean;
    maxRetries?: number;
    network?: string;
  }
): Promise<T> {
  const startTime = performance.now();
  let retries = 0;
  const maxRetries = options?.maxRetries || 3;

  while (retries <= maxRetries) {
    try {
      const result = await executeQuery<T>(
        query,
        variables,
        { 
          withUsage: true,
          network: options?.network 
        }
      );
      
      const duration = performance.now() - startTime;
      options?.onSuccess?.(duration, (result as any).extensions?.usage);
      
      return (result as any).data || result;
    } catch (error: any) {
      const formattedError = handleGraphQLError(error);
      
      if (
        options?.retryOnError &&
        retries < maxRetries &&
        !isAuthenticationError(error)
      ) {
        retries++;
        await new Promise((resolve) => 
          setTimeout(resolve, Math.pow(2, retries) * 1000)
        );
        continue;
      }

      options?.onError?.(formattedError);
      throw formattedError;
    }
  }

  throw new GraphQLError('Max retries exceeded');
}

// Error recovery strategies
export const ErrorRecovery = {
  async withFallback<T>(
    primary: () => Promise<T>,
    fallback: () => Promise<T>
  ): Promise<T> {
    try {
      return await primary();
    } catch (primaryError) {
      console.warn('Primary operation failed, trying fallback:', primaryError);
      try {
        return await fallback();
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
        throw primaryError; // Throw original error
      }
    }
  },

  async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number
  ): Promise<T> {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Operation timed out')), timeoutMs)
    );

    return Promise.race([promise, timeout]);
  },

  // 新增：自动切换网络
  async withNetworkFallback<T>(
    query: string,
    variables?: any
  ): Promise<T> {
    const networks = ['testnet', 'mainnet', 'devnet'];
    let lastError: Error | null = null;

    for (const network of networks) {
      try {
        return await executeQuery<T>(query, variables, { network });
      } catch (error) {
        console.warn(`Failed on ${network}, trying next...`);
        lastError = error as Error;
      }
    }

    throw lastError || new Error('All networks failed');
  }
};
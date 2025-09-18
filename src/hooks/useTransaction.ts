import { useState, useCallback } from 'react';
import { betaClient } from '@/lib/graphql/beta-client';
import {
  executeTransaction,
  simulateTransaction,
} from '@/lib/graphql/mutations';
import toast from 'react-hot-toast';

export function useTransaction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (transactionBcs: string, signatures: string[]) => {
      setLoading(true);
      setError(null);

      try {
        // ✅ 不再传入 betaClient
        const result = await executeTransaction(
          transactionBcs,
          signatures
        );

        toast.success('Transaction executed successfully!');
        return result;
      } catch (err: any) {
        const errorMessage = err.message || 'Transaction failed';
        setError(err);
        toast.error(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const simulate = useCallback(async (transactionBcs: string) => {
    setLoading(true);
    setError(null);

    try {
      // ✅ 不再传入 betaClient
      const result = await simulateTransaction(transactionBcs);
      return result;
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    execute,
    simulate,
    loading,
    error,
  };
}

// Hook for tracking transaction status
export function useTransactionStatus(digest?: string) {
  const [status, setStatus] = useState<'pending' | 'success' | 'failed' | null>(
    null
  );

  const checkStatus = useCallback(async () => {
    if (!digest) return;

    try {
      const result = await betaClient.query(`
        query GetTransactionStatus($digest: String!) {
          transaction(digest: $digest) {
            effects {
              status
            }
          }
        }
      `, { digest });

      const txStatus = result.transaction?.effects?.status;
      setStatus(
        txStatus === 'SUCCESS'
          ? 'success'
          : txStatus === 'FAILURE'
          ? 'failed'
          : 'pending'
      );
    } catch (error) {
      console.error('Failed to check transaction status:', error);
      setStatus('pending');
    }
  }, [digest]);

  return {
    status,
    checkStatus,
  };
}
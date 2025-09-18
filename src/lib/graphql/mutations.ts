import { gql } from 'graphql-request';
import { betaClient } from './beta-client';  // 使用正确的导入

export const EXECUTE_TRANSACTION = gql`
  mutation ExecuteTransaction($tx: String!, $sigs: [String!]!) {
    executeTransaction(transactionDataBcs: $tx, signatures: $sigs) {
      errors
      effects {
        status
        epoch {
          startTimestamp
          epochId
        }
        checkpoint {
          sequenceNumber
        }
        gasEffects {
          gasSummary {
            computationCost
            storageCost
            storageRebate
            nonRefundableStorageFee
          }
        }
        balanceChanges {
          nodes {
            owner {
              address
            }
            amount
            coinType {
              repr
            }
          }
        }
        objectChanges {
          nodes {
            address
            idCreated
            idDeleted
          }
        }
      }
    }
  }
`;

export const SIMULATE_TRANSACTION = gql`
  mutation SimulateTransaction($tx: String!) {
    simulateTransaction(transactionDataBcs: $tx) {
      errors
      effects {
        status
        gasEffects {
          gasSummary {
            computationCost
            storageCost
            storageRebate
          }
        }
      }
    }
  }
`;

// 定义返回类型
interface ExecuteTransactionResult {
  executeTransaction: {
    errors?: string[];
    effects?: {
      status: string;
      epoch?: {
        startTimestamp?: string;
        epochId?: number;
      };
      checkpoint?: {
        sequenceNumber?: number;
      };
      gasEffects?: {
        gasSummary: {
          computationCost: string;
          storageCost?: string;
          storageRebate?: string;
          nonRefundableStorageFee?: string;
        };
      };
      balanceChanges?: {
        nodes: Array<{
          owner: {
            address: string;
          };
          amount: string;
          coinType?: {
            repr: string;
          };
        }>;
      };
      objectChanges?: {
        nodes: Array<{
          address: string;
          idCreated?: boolean;
          idDeleted?: boolean;
        }>;
      };
    };
  };
}

interface SimulateTransactionResult {
  simulateTransaction: {
    errors?: string[];
    effects?: {
      status: string;
      gasEffects?: {
        gasSummary: {
          computationCost: string;
          storageCost?: string;
          storageRebate?: string;
        };
      };
    };
  };
}

// 执行交易函数 - 使用全局 betaClient
export async function executeTransaction(
  transactionBcs: string,
  signatures: string[]
) {
  try {
    const result = await betaClient.query<ExecuteTransactionResult>(
      EXECUTE_TRANSACTION,
      {
        tx: transactionBcs,
        sigs: signatures,
      }
    );

    if (result.executeTransaction.errors?.length) {
      throw new Error(result.executeTransaction.errors.join(', '));
    }

    return result.executeTransaction;
  } catch (error) {
    console.error('Transaction execution failed:', error);
    throw error;
  }
}

// 模拟交易函数 - 使用全局 betaClient
export async function simulateTransaction(
  transactionBcs: string
) {
  try {
    const result = await betaClient.query<SimulateTransactionResult>(
      SIMULATE_TRANSACTION,
      {
        tx: transactionBcs,
      }
    );

    if (result.simulateTransaction.errors?.length) {
      throw new Error(result.simulateTransaction.errors.join(', '));
    }

    return result.simulateTransaction;
  } catch (error) {
    console.error('Transaction simulation failed:', error);
    throw error;
  }
}
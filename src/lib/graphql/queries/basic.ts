import { gql } from 'graphql-request';

export const GET_REFERENCE_GAS_PRICE = gql`
  query GetReferenceGasPrice {
    epoch {
      referenceGasPrice
    }
  }
`;

export const GET_HISTORICAL_EPOCH = gql`
  query GetHistoricalEpoch($epochId: Int!) {
    epoch(epochId: $epochId) {
      epochId
      totalStakeRewards
      referenceGasPrice
      totalCheckpoints
      totalGasFees
      totalStakeSubsidies
      storageFund {
        totalObjectStorageRebates
        nonRefundableBalance
      }
    }
  }
`;

export const GET_CHECKPOINT_BY_SEQUENCE = gql`
  query GetCheckpointBySequence($sequenceNumber: Int!) {
    checkpoint(sequenceNumber: $sequenceNumber) {
      digest
      timestamp
      sequenceNumber
      epoch {
        epochId
      }
    }
  }
`;
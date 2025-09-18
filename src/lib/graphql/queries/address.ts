import { gql } from 'graphql-request';

export const GET_ADDRESS_TRANSACTIONS = gql`
  query GetAddressTransactions(
    $address: String!
    $first: Int
    $after: String
  ) {
    transactions(
      first: $first
      after: $after
      filter: { sentAddress: $address }
    ) {
      pageInfo {
        hasNextPage
        endCursor
        hasPreviousPage
        startCursor
      }
      nodes {
        digest
        sender {
          address
        }
        effects {
          status
          timestamp
          checkpoint {
            sequenceNumber
          }
          gasEffects {
            gasSummary {
              computationCost
              storageCost
            }
          }
        }
      }
    }
  }
`;

export const GET_ADDRESS_FULL_INFO = gql`
  query GetAddressFullInfo($address: String!) {
    address(address: $address) {
      balance {
        totalBalance
      }
      coins {
        nodes {
          coinBalance
          coinType {
            repr
          }
        }
      }
      objects(first: 100) {
        nodes {
          address
          version
          digest
        }
      }
      transactionBlocks(first: 50) {
        pageInfo {
          hasNextPage
        }
        nodes {
          digest
          effects {
            status
            timestamp
          }
        }
      }
    }
  }
`;
import { gql } from 'graphql-request';

export const GET_CHECKPOINTS_FORWARD = gql`
  query GetCheckpointsForward($first: Int!, $after: String) {
    checkpoints(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        digest
        timestamp
        sequenceNumber
        epoch {
          epochId
        }
      }
    }
  }
`;

export const GET_CHECKPOINTS_BACKWARD = gql`
  query GetCheckpointsBackward($last: Int!, $before: String) {
    checkpoints(last: $last, before: $before) {
      pageInfo {
        hasPreviousPage
        startCursor
      }
      nodes {
        digest
        timestamp
        sequenceNumber
        epoch {
          epochId
        }
      }
    }
  }
`;

export const GET_TRANSACTIONS_PAGINATED = gql`
  query GetTransactionsPaginated(
    $first: Int
    $after: String
    $filter: TransactionFilter
  ) {
    transactions(first: $first, after: $after, filter: $filter) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        digest
        sender {
          address
        }
        kind {
          __typename
        }
        effects {
          status
          timestamp
        }
      }
    }
  }
`;

export const GET_EVENTS_PAGINATED = gql`
  query GetEventsPaginated(
    $first: Int
    $after: String
    $filter: EventFilter
  ) {
    events(first: $first, after: $after, filter: $filter) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        sendingModule {
          package {
            address
          }
          name
        }
        type {
          repr
        }
        json
        timestamp
      }
    }
  }
`;
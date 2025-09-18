import { gql } from 'graphql-request';

export const GET_TRANSACTION_BY_DIGEST = gql`
  query GetTransactionByDigest($digest: String!) {
    transaction(digest: $digest) {
      digest
      sender {
        address
      }
      gasInput {
        gasSponsor {
          address
        }
        gasPrice
        gasBudget
      }
      effects {
        status
        timestamp
        checkpoint {
          sequenceNumber
        }
        epoch {
          epochId
          referenceGasPrice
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

export const GET_TRANSACTIONS_BY_AFFECTED_OBJECT = gql`
  query GetTransactionsByAffectedObject($objectID: String!) {
    transactions(filter: { affectedObject: $objectID }) {
      nodes {
        sender {
          address
        }
        digest
        effects {
          status
          timestamp
          objectChanges {
            nodes {
              address
            }
          }
        }
      }
    }
  }
`;

export const GET_TRANSACTIONS_BY_FUNCTION = gql`
  query GetTransactionsByFunction($function: String!, $limit: Int = 10) {
    transactions(last: $limit, filter: { function: $function }) {
      nodes {
        digest
        sender {
          address
        }
        effects {
          status
          timestamp
        }
      }
    }
  }
`;

export const GET_BALANCE_CHANGES = gql`
  query GetBalanceChanges($address: String!, $function: String!) {
    transactions(
      filter: {
        function: $function
        sentAddress: $address
      }
    ) {
      nodes {
        digest
        effects {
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
        }
      }
    }
  }
`;

export const GET_OBJECTS_BY_TYPE = gql`
  query GetObjectsByType($type: String!) {
    objects(filter: { type: $type }) {
      nodes {
        address
        digest
        version
        asMoveObject {
          hasPublicTransfer
          contents {
            type {
              repr
            }
            json
          }
        }
      }
    }
  }
`;

export const GET_OWNED_OBJECTS = gql`
  query GetOwnedObjects(
    $owner: String!
    $first: Int
    $after: String
    $type: String
  ) {
    address(address: $owner) {
      objects(first: $first, after: $after, filter: { type: $type }) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          address
          digest
          version
          asMoveObject {
            contents {
              type {
                repr
              }
              json
            }
          }
        }
      }
    }
  }
`;

export const GET_OBJECT_DETAILS = gql`
  query GetObjectDetails($objectId: String!) {
    object(address: $objectId) {
      address
      version
      digest
      asMoveObject {
        hasPublicTransfer
        contents {
          type {
            repr
          }
          json
          bcs
        }
      }
      previousTransactionBlock {
        digest
      }
    }
  }
`;

export const GET_DYNAMIC_FIELD = gql`
  query GetDynamicField(
    $objectAddress: String!
    $fieldType: String!
    $fieldBcs: String!
  ) {
    object(address: $objectAddress) {
      dynamicField(name: { type: $fieldType, bcs: $fieldBcs }) {
        name {
          type {
            repr
          }
          json
          bcs
        }
        value {
          __typename
          ... on MoveValue {
            type {
              repr
            }
            json
            bcs
          }
          ... on MoveObject {
            hasPublicTransfer
            contents {
              type {
                repr
              }
              json
              bcs
            }
          }
        }
      }
    }
  }
`;

export const GET_ALL_DYNAMIC_FIELDS = gql`
  query GetAllDynamicFields($id: String!, $first: Int = 10, $after: String) {
    address(address: $id) {
      dynamicFields(first: $first, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          name {
            type {
              repr
            }
            json
          }
          value {
            __typename
            ... on MoveValue {
              type {
                repr
              }
              json
            }
            ... on MoveObject {
              hasPublicTransfer
              contents {
                type {
                  repr
                }
                json
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_PACKAGE_VERSIONS = gql`
  query GetPackageVersions($address: String!) {
    packageVersions(address: $address) {
      nodes {
        version
        modules {
          nodes {
            name
            functions {
              nodes {
                name
                visibility
                isEntry
                parameters {
                  repr
                }
                return {
                  repr
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_COINS = gql`
  query GetCoins($owner: String!, $coinType: String) {
    address(address: $owner) {
      coins(type: $coinType) {
        nodes {
          coinBalance
          coinType {
            repr
          }
          coinObjectAddress
        }
      }
    }
  }
`;
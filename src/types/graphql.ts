// Base types
export type SuiAddress = string;
export type TransactionDigest = string;
export type ObjectId = string;
export type SequenceNumber = number;

// Transaction types
export interface Transaction {
  digest: TransactionDigest;
  sender?: {
    address: SuiAddress;
  };
  gasInput?: GasInput;
  effects?: TransactionEffects;
  kind?: {
    __typename: string;
  };
}

export interface GasInput {
  gasSponsor?: {
    address: SuiAddress;
  };
  gasPrice?: string;
  gasBudget?: string;
}

export interface TransactionEffects {
  status: 'SUCCESS' | 'FAILURE';
  timestamp?: string;
  checkpoint?: {
    sequenceNumber: SequenceNumber;
  };
  epoch?: {
    epochId: number;
    referenceGasPrice: string;
  };
  gasEffects?: GasEffects;
  balanceChanges?: {
    nodes: BalanceChange[];
  };
  objectChanges?: {
    nodes: ObjectChange[];
  };
}

export interface GasEffects {
  gasSummary: {
    computationCost: string;
    storageCost?: string;
    storageRebate?: string;
    nonRefundableStorageFee?: string;
  };
}

export interface BalanceChange {
  owner: {
    address: SuiAddress;
  };
  amount: string;
  coinType?: {
    repr: string;
  };
}

export interface ObjectChange {
  address: ObjectId;
  idCreated?: boolean;
  idDeleted?: boolean;
}

// Object types
export interface SuiObject {
  address: ObjectId;
  version: string;
  digest: string;
  asMoveObject?: MoveObject;
  previousTransactionBlock?: {
    digest: TransactionDigest;
  };
}

export interface MoveObject {
  hasPublicTransfer: boolean;
  contents: MoveValue;
}

export interface MoveValue {
  type: {
    repr: string;
  };
  json?: any;
  bcs?: string;
}

// Dynamic field types
export interface DynamicField {
  name: MoveValue;
  value: DynamicFieldValue;
}

export type DynamicFieldValue = MoveValue | MoveObject;

// Checkpoint types
export interface Checkpoint {
  digest: string;
  timestamp: string;
  sequenceNumber: SequenceNumber;
  epoch?: {
    epochId: number;
  };
}

// Epoch types
export interface Epoch {
  epochId: number;
  referenceGasPrice: string;
  totalStakeRewards?: string;
  totalCheckpoints?: number;
  totalGasFees?: string;
  totalStakeSubsidies?: string;
  storageFund?: {
    totalObjectStorageRebates: string;
    nonRefundableBalance: string;
  };
}

// Package types
export interface Package {
  address: SuiAddress;
  version: number;
  modules: {
    nodes: Module[];
  };
}

export interface Module {
  name: string;
  functions: {
    nodes: MoveFunction[];
  };
}

export interface MoveFunction {
  name: string;
  visibility: string;
  isEntry: boolean;
  parameters: {
    repr: string;
  }[];
  return?: {
    repr: string;
  };
}

// Pagination types
export interface PageInfo {
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  startCursor?: string;
  endCursor?: string;
}

export interface PaginatedResponse<T> {
  pageInfo: PageInfo;
  nodes: T[];
  edges?: Array<{
    cursor: string;
    node: T;
  }>;
}

// Event types
export interface Event {
  sendingModule?: {
    package: {
      address: SuiAddress;
    };
    name: string;
  };
  type: {
    repr: string;
  };
  json?: any;
  timestamp?: string;
}

// Coin types
export interface Coin {
  coinBalance: string;
  coinType: {
    repr: string;
  };
  coinObjectAddress: ObjectId;
}

// Filter types
export interface TransactionFilter {
  kind?: string;
  function?: string;
  affectedObject?: ObjectId;
  sentAddress?: SuiAddress;
  recvAddress?: SuiAddress;
  inputObject?: ObjectId;
  changedObject?: ObjectId;
}

export interface ObjectFilter {
  type?: string;
  owner?: SuiAddress;
}

export interface EventFilter {
  sender?: SuiAddress;
  transactionDigest?: TransactionDigest;
  emittingModule?: string;
  eventType?: string;
  timeRange?: {
    startTime?: string;
    endTime?: string;
  };
}

// Execution types
export interface ExecutionResult {
  errors?: string[];
  effects?: TransactionEffects;
}

export interface SimulationResult {
  errors?: string[];
  effects?: {
    status: string;
    gasEffects?: GasEffects;
  };
}

// Address types
export interface AddressInfo {
  address: SuiAddress;
  balance?: {
    totalBalance: string;
  };
  objects?: PaginatedResponse<SuiObject>;
  coins?: PaginatedResponse<Coin>;
  dynamicFields?: PaginatedResponse<DynamicField>;
}
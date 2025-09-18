import { GraphQLClient } from 'graphql-request';
import { DocumentNode } from 'graphql';

export type Network = 'mainnet' | 'testnet' | 'devnet';

class SuiBetaGraphQLClient {
  private client: GraphQLClient;
  private _network: Network = 'testnet';
  private static instance: SuiBetaGraphQLClient;

  private constructor() {
    // 使用 API 路由，避免 CORS
    this.client = new GraphQLClient('/api/graphql');
    this.updateHeaders();
  }

  static getInstance(): SuiBetaGraphQLClient {
    if (!SuiBetaGraphQLClient.instance) {
      SuiBetaGraphQLClient.instance = new SuiBetaGraphQLClient();
    }
    return SuiBetaGraphQLClient.instance;
  }

  private updateHeaders() {
    this.client.setHeaders({
      'Content-Type': 'application/json',
      'x-sui-network': this._network,
    });
  }

  // 网络切换方法
  setNetwork(network: Network) {
    this._network = network;
    this.updateHeaders();
  }

  get network() {
    return this._network;
  }

  async query<T = any>(
    query: string | DocumentNode,
    variables?: Record<string, any>
  ): Promise<T> {
    try {
      return await this.client.request<T>(query, variables);
    } catch (error: any) {
      console.error('GraphQL request failed:', error);
      throw error;
    }
  }
}

// 导出单例
export const betaClient = SuiBetaGraphQLClient.getInstance();
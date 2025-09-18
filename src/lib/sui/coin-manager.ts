import { betaClient } from '@/lib/graphql/beta-client';
import { gql } from 'graphql-request';

const GET_COIN_METADATA = gql`
  query GetCoinMetadata($coinType: String!) {
    coinMetadata(coinType: $coinType) {
      address
      decimals
      name
      symbol
      description
      iconUrl
      supply
      display {
        key
        value
      }
    }
  }
`;

export class CoinManager {
  private metadataCache = new Map<string, any>();

  async getMetadata(coinType: string) {
    if (this.metadataCache.has(coinType)) {
      return this.metadataCache.get(coinType);
    }

    const result = await betaClient.query<any>(GET_COIN_METADATA, { coinType });
    
    const metadata = result.coinMetadata;
    if (!metadata) {
      throw new Error(`Coin type ${coinType} not found`);
    }

    const processed = {
      ...metadata,
      totalSupply: metadata.supply ? BigInt(metadata.supply) : null,
      displayMap: this.buildDisplayMap(metadata.display)
    };

    this.metadataCache.set(coinType, processed);
    return processed;
  }

  private buildDisplayMap(display: any[] | null) {
    if (!display) return {};
    
    const map: Record<string, string> = {};
    for (const entry of display) {
      if (entry.value) {
        map[entry.key] = entry.value;
      }
    }
    return map;
  }

  formatAmount(amount: string | bigint, coinType: string): Promise<string> {
    return this.getMetadata(coinType).then(metadata => {
      const value = typeof amount === 'string' ? BigInt(amount) : amount;
      const decimals = metadata.decimals || 9;
      const divisor = BigInt(10 ** decimals);
      
      const whole = value / divisor;
      const fraction = value % divisor;
      
      const fractionStr = fraction.toString().padStart(decimals, '0');
      const trimmed = fractionStr.replace(/0+$/, '');
      
      if (trimmed === '') {
        return `${whole} ${metadata.symbol}`;
      }
      
      return `${whole}.${trimmed} ${metadata.symbol}`;
    });
  }

  parseAmount(input: string, coinType: string): Promise<bigint> {
    return this.getMetadata(coinType).then(metadata => {
      const decimals = metadata.decimals || 9;
      
      const parts = input.split('.');
      const whole = BigInt(parts[0] || '0');
      
      let fraction = 0n;
      if (parts[1]) {
        const fractionStr = parts[1].padEnd(decimals, '0').slice(0, decimals);
        fraction = BigInt(fractionStr);
      }
      
      return whole * BigInt(10 ** decimals) + fraction;
    });
  }
}

export const coinManager = new CoinManager();
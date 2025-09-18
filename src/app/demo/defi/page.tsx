'use client';

import { useState } from 'react';
import { betaClient } from '@/lib/graphql/beta-client';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { gql } from 'graphql-request';

// 主查询保持不变
const GET_DEFI_POSITION = gql`
  query GetDeFiPosition($address: SuiAddress!) {
    address(address: $address) {
      address
      balances {
        nodes {
          coinType {
            repr
          }
          totalBalance
        }
      }
      objects(first: 50) {
        nodes {
          address
          digest
          version
          owner {
            __typename
            ... on AddressOwner {
              address {
                address
              }
            }
            ... on Shared {
              initialSharedVersion
            }
            ... on Immutable {
              __typename
            }
          }
        }
      }
      transactions(first: 10) {
        nodes {
          digest
          sender {
            address
          }
          effects {
            status
            timestamp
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
  }
`;

// 查询代币元数据以获取精度
const GET_COIN_METADATA = gql`
  query GetCoinMetadata($coinType: String!) {
    coinMetadata(coinType: $coinType) {
      decimals
      name
      symbol
      description
      iconUrl
    }
  }
`;

export default function DeFiPage() {
  const [address, setAddress] = useState('');
  const [position, setPosition] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 缓存代币元数据
  const metadataCache = new Map<string, any>();

  // 获取代币元数据
  const getCoinMetadata = async (coinType: string) => {
    // 检查缓存
    if (metadataCache.has(coinType)) {
      return metadataCache.get(coinType);
    }

    try {
      const result = await betaClient.query<any>(GET_COIN_METADATA, { coinType });
      const metadata = result.coinMetadata;
      
      if (metadata) {
        metadataCache.set(coinType, metadata);
        return metadata;
      }
    } catch (err) {
      console.log(`Failed to get metadata for ${coinType}`);
    }

    // 默认值
    const defaultMetadata = {
      decimals: guessDecimals(coinType),
      symbol: getTokenName(coinType),
      name: getTokenName(coinType)
    };
    
    metadataCache.set(coinType, defaultMetadata);
    return defaultMetadata;
  };

  // 猜测常见代币的精度
  const guessDecimals = (coinType: string): number => {
    const type = coinType.toLowerCase();
    
    // 常见稳定币
    if (type.includes('usdt') || type.includes('usdc') || type.includes('busd')) {
      return 6;
    }
    
    // SUI 原生币
    if (type.includes('sui::sui')) {
      return 9;
    }
    
    // 常见的 18 位精度代币
    if (type.includes('eth') || type.includes('wbtc')) {
      return 18;
    }
    
    // LP tokens 通常是 9 位
    if (type.includes('lp') || type.includes('nevlp')) {
      return 9;
    }
    
    // 默认假设 9 位（SUI 标准）
    return 9;
  };

  // 格式化带正确精度的金额
  const formatAmountWithDecimals = (amount: string, decimals: number, symbol?: string): string => {
    try {
      const value = BigInt(amount || '0');
      
      // 处理无精度的代币
      if (decimals === 0) {
        return `${value.toString()}${symbol ? ' ' + symbol : ''}`;
      }
      
      const divisor = BigInt(10 ** decimals);
      const whole = value / divisor;
      const remainder = value % divisor;
      
      // 如果整数部分很大，简化显示
      if (whole > BigInt(1_000_000_000)) {
        const billions = Number(whole) / 1_000_000_000;
        return `${billions.toFixed(2)}B${symbol ? ' ' + symbol : ''}`;
      }
      if (whole > BigInt(1_000_000)) {
        const millions = Number(whole) / 1_000_000;
        return `${millions.toFixed(2)}M${symbol ? ' ' + symbol : ''}`;
      }
      if (whole > BigInt(1_000)) {
        const thousands = Number(whole) / 1_000;
        return `${thousands.toFixed(2)}K${symbol ? ' ' + symbol : ''}`;
      }
      
      // 小额显示完整精度
      if (remainder === BigInt(0)) {
        return `${whole}${symbol ? ' ' + symbol : ''}`;
      }
      
      // 根据精度调整显示的小数位数
      const decimalPlaces = decimals <= 6 ? decimals : 3;
      const decimalStr = remainder.toString().padStart(decimals, '0').substring(0, decimalPlaces).replace(/0+$/, '');
      
      if (decimalStr) {
        return `${whole}.${decimalStr}${symbol ? ' ' + symbol : ''}`;
      }
      
      return `${whole}${symbol ? ' ' + symbol : ''}`;
    } catch (err) {
      console.error('Format error:', err);
      return '0';
    }
  };

  const analyzePosition = async () => {
    if (!address) return;
    
    setLoading(true);
    setError(null);
    setPosition(null);
    
    try {
      // 主查询
      const result = await betaClient.query<any>(GET_DEFI_POSITION, { address });
      const data = result.address;
      
      if (!data) {
        throw new Error('Address not found');
      }

      const balances = data.balances?.nodes || [];
      const transactions = data.transactions?.nodes || [];
      const objects = data.objects?.nodes || [];
      
      // 获取所有代币的元数据
      const tokensWithMetadata = await Promise.all(
        balances.map(async (balance: any) => {
          const metadata = await getCoinMetadata(balance.coinType.repr);
          
          return {
            type: balance.coinType.repr,
            symbol: metadata.symbol || getTokenName(balance.coinType.repr),
            name: metadata.name,
            decimals: metadata.decimals || 9,
            amount: balance.totalBalance,
            formatted: formatAmountWithDecimals(
              balance.totalBalance,
              metadata.decimals || 9,
              metadata.symbol
            ),
            iconUrl: metadata.iconUrl
          };
        })
      );

      // 找出 SUI 余额
      const suiToken = tokensWithMetadata.find(t => 
        t.type === '0x2::sui::SUI'
      );
      
      // 按余额价值排序（这里简化处理，实际应该用 USD 价值）
      tokensWithMetadata.sort((a, b) => {
        // SUI 排第一
        if (a.type === '0x2::sui::SUI') return -1;
        if (b.type === '0x2::sui::SUI') return 1;
        
        // 其他按余额数量排序
        try {
          return BigInt(b.amount) > BigInt(a.amount) ? 1 : -1;
        } catch {
          return 0;
        }
      });
      
      setPosition({
        address: data.address,
        
        summary: {
          totalSui: suiToken?.formatted || '0 SUI',
          tokenTypes: balances.length,
          totalObjects: objects.length,
          recentTxCount: transactions.length
        },
        
        tokens: tokensWithMetadata.slice(0, 20), // 显示前20个
        
        transactions: transactions.slice(0, 5).map((tx: any) => ({
          digest: tx.digest.substring(0, 10) + '...',
          status: tx.effects?.status || 'Unknown',
          time: formatTime(tx.effects?.timestamp),
          gasUsed: formatGas(tx.effects?.gasEffects?.gasSummary?.computationCost)
        })),
        
        insights: generateInsights(suiToken, tokensWithMetadata, objects, transactions)
      });
      
    } catch (err: any) {
      console.error('Analysis failed:', err);
      const errorMsg = err.response?.errors?.[0]?.message || err.message || 'Analysis failed';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // 辅助函数
  const getTokenName = (type: string): string => {
    const parts = type.split('::');
    return parts.length >= 3 ? parts[parts.length - 1] : type;
  };

  const formatTime = (timestamp?: string): string => {
    if (!timestamp) return 'N/A';
    try {
      return new Date(parseInt(timestamp)).toLocaleString();
    } catch {
      return 'Invalid';
    }
  };

  const formatGas = (gas?: string): string => {
    if (!gas) return '0';
    try {
      return (BigInt(gas) / BigInt(1_000_000)).toString() + ' MIST';
    } catch {
      return gas;
    }
  };

  const generateInsights = (
    suiToken: any,
    tokens: any[],
    objects: any[],
    transactions: any[]
  ) => {
    const insights = [];
    
    // SUI 余额分析
    if (suiToken) {
      try {
        const suiAmount = BigInt(suiToken.amount);
        if (suiAmount < BigInt(1_000_000_000)) { // < 1 SUI
          insights.push({
            type: 'warning',
            text: `SUI 余额较低 (${suiToken.formatted})，可能影响交易`
          });
        } else if (suiAmount > BigInt(100_000_000_000)) { // > 100 SUI
          insights.push({
            type: 'opportunity',
            text: `大量 SUI 可用 (${suiToken.formatted})`
          });
        }
      } catch {}
    }
    
    // 代币多样性
    if (tokens.length > 10) {
      insights.push({
        type: 'info',
        text: `持有 ${tokens.length} 种不同代币`
      });
    }
    
    // 识别 DeFi 参与
    const defiTokens = tokens.filter(t => 
      t.type.toLowerCase().includes('lp') || 
      t.type.toLowerCase().includes('reward') ||
      t.type.toLowerCase().includes('nev')
    );
    
    if (defiTokens.length > 0) {
      insights.push({
        type: 'positive',
        text: `参与了 ${defiTokens.length} 个 DeFi 协议`
      });
    }
    
    return insights.length > 0 ? insights : [{ type: 'info', text: '账户状态正常' }];
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">DeFi Position Analyzer</h1>
      
      <Card title="Address Input">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter Sui address (0x...)"
            className="flex-1 px-4 py-2 border rounded-lg"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && analyzePosition()}
          />
          <Button onClick={analyzePosition} disabled={!address || loading}>
            {loading ? 'Analyzing...' : 'Analyze'}
          </Button>
        </div>
        
        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 rounded">
            {error}
          </div>
        )}
      </Card>

      {position && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card title="SUI Balance">
              <p className="text-xl font-bold">{position.summary.totalSui}</p>
            </Card>
            <Card title="Tokens">
              <p className="text-xl font-bold">{position.summary.tokenTypes}</p>
            </Card>
            <Card title="Objects">
              <p className="text-xl font-bold">{position.summary.totalObjects}</p>
            </Card>
            <Card title="Transactions">
              <p className="text-xl font-bold">{position.summary.recentTxCount}</p>
            </Card>
          </div>

          {position.tokens.length > 0 && (
            <Card title="Token Holdings">
              <div className="space-y-2">
                {position.tokens.map((token: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                    <div className="flex-1">
                      <div className="font-semibold">{token.symbol}</div>
                      <div className="text-xs text-gray-500">
                        Decimals: {token.decimals}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{token.formatted}</div>
                      <div className="text-xs text-gray-500">{token.amount}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {position.insights.length > 0 && (
            <Card title="Insights">
              {position.insights.map((insight: any, i: number) => (
                <div key={i} className={`p-2 rounded mb-2 ${
                  insight.type === 'warning' ? 'bg-yellow-50' :
                  insight.type === 'opportunity' ? 'bg-blue-50' :
                  insight.type === 'positive' ? 'bg-green-50' :
                  'bg-gray-50'
                }`}>
                  {insight.text}
                </div>
              ))}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
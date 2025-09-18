import { betaClient } from '@/lib/graphql/beta-client';
import { gql } from 'graphql-request';

const GET_VALIDATORS = gql`
  query GetValidators {
    epoch {
      epochId
      validatorSet {
        totalStake
        activeValidators(first: 100) {
          nodes {
            name
            description
            imageUrl
            address {
              address
            }
            votingPower
            gasPrice
            commissionRate
            nextEpochCommissionRate
            stakingPoolId
            stakingPoolSuiBalance
            apy
            atRisk
          }
        }
      }
    }
  }
`;

export class ValidatorSelector {
  async selectBestValidators(count: number = 5) {
    const result = await betaClient.query<any>(GET_VALIDATORS);
    
    const validators = result.epoch?.validatorSet?.activeValidators?.nodes || [];
    
    const scored = validators.map((v: any) => ({
      validator: v,
      score: this.scoreValidator(v)
    }));
    
    scored.sort((a: { score: number; }, b: { score: number; }) => b.score - a.score);
    
    return scored.slice(0, count).map((item: { validator: { name: any; address: { address: any; }; stakingPoolId: any; apy: any; commissionRate: any; votingPower: any; atRisk: any; gasPrice: any; }; score: any; }) => ({
      name: item.validator.name,
      address: item.validator.address.address,
      poolId: item.validator.stakingPoolId,
      
      metrics: {
        apy: item.validator.apy || 0,
        commission: item.validator.commissionRate || 0,
        votingPower: item.validator.votingPower || 0,
        atRisk: item.validator.atRisk || 0,
        gasPrice: item.validator.gasPrice || 0
      },
      
      score: item.score,
      recommendation: this.getRecommendation(item.validator)
    }));
  }

  private scoreValidator(validator: any): number {
    let score = 100;
    
    // APY 权重（40%）
    const apy = validator.apy || 0;
    score += (apy / 10) * 40;
    
    // 佣金率权重（30%，越低越好）
    const commission = validator.commissionRate || 0;
    score -= (commission / 10000) * 30;
    
    // 投票权重（20%，适中最好）
    const votingPower = validator.votingPower || 0;
    if (votingPower > 500 && votingPower < 2000) {
      score += 20;
    } else if (votingPower < 100) {
      score -= 10;
    } else if (votingPower > 5000) {
      score -= 5;
    }
    
    // 风险评分（10%）
    const atRisk = validator.atRisk || 0;
    score -= atRisk * 10;
    
    return Math.max(0, Math.min(100, score));
  }

  private getRecommendation(validator: any): string {
    const recommendations = [];
    
    if (validator.apy > 5) {
      recommendations.push('高收益');
    }
    
    if (validator.commissionRate < 500) {
      recommendations.push('低佣金');
    }
    
    if (validator.votingPower > 500 && validator.votingPower < 2000) {
      recommendations.push('权重适中');
    }
    
    if (validator.atRisk === 0) {
      recommendations.push('低风险');
    }
    
    return recommendations.join(', ') || '标准选择';
  }
}

export const validatorSelector = new ValidatorSelector();
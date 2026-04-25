import { TokenStats } from './TokenCounter.js';

export type BudgetAction = 'warn' | 'stop' | 'none';

export interface BudgetConfig {
  maxTokens?: number;
  maxCostUSD?: number;
  warningThreshold?: number;
}

export interface BudgetResult {
  action: BudgetAction;
  message: string;
  current: TokenStats;
  config: BudgetConfig;
}

export class BudgetGuardrail {
  private config: BudgetConfig;
  private warnThreshold: number;

  constructor(config: BudgetConfig = {}) {
    this.config = config;
    this.warnThreshold = config.warningThreshold ?? 0.8;
  }

  check(stats: TokenStats): BudgetResult {
    const { maxTokens, maxCostUSD } = this.config;

    // Check cost first
    if (maxCostUSD !== undefined && stats.costUSD >= maxCostUSD) {
      return {
        action: 'stop',
        message: `⛔ Budget exceeded: $${stats.costUSD.toFixed(4)} > $${maxCostUSD} limit`,
        current: stats,
        config: this.config,
      };
    }

    // Check tokens
    if (maxTokens !== undefined && stats.totalTokens >= maxTokens) {
      return {
        action: 'stop',
        message: `⛔ Token limit reached: ${stats.totalTokens} > ${maxTokens} limit`,
        current: stats,
        config: this.config,
      };
    }

    // Warning threshold
    if (maxCostUSD !== undefined && stats.costUSD >= maxCostUSD * this.warnThreshold) {
      return {
        action: 'warn',
        message: `⚠️ Budget warning: $${stats.costUSD.toFixed(4)} / $${maxCostUSD} (${((stats.costUSD / maxCostUSD) * 100).toFixed(0)}%)`,
        current: stats,
        config: this.config,
      };
    }

    if (maxTokens !== undefined && stats.totalTokens >= maxTokens * this.warnThreshold) {
      return {
        action: 'warn',
        message: `⚠️ Token warning: ${stats.totalTokens} / ${maxTokens} (${((stats.totalTokens / maxTokens) * 100).toFixed(0)}%)`,
        current: stats,
        config: this.config,
      };
    }

    return {
      action: 'none',
      message: `✅ Budget OK: $${stats.costUSD.toFixed(4)} / ${maxCostUSD ? '$' + maxCostUSD : '∞'}, ${stats.totalTokens} / ${maxTokens ?? '∞'} tokens`,
      current: stats,
      config: this.config,
    };
  }

  updateConfig(config: Partial<BudgetConfig>): void {
    this.config = { ...this.config, ...config };
  }
}
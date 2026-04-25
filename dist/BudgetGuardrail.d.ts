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
export declare class BudgetGuardrail {
    private config;
    private warnThreshold;
    constructor(config?: BudgetConfig);
    check(stats: TokenStats): BudgetResult;
    updateConfig(config: Partial<BudgetConfig>): void;
}
//# sourceMappingURL=BudgetGuardrail.d.ts.map
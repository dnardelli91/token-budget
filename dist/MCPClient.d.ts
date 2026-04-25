import { TokenStats } from './TokenCounter.js';
import { BudgetConfig, BudgetResult } from './BudgetGuardrail.js';
export interface MCPClientConfig {
    agentId?: string;
    model?: string;
    budget?: BudgetConfig;
    logDir?: string;
}
export declare class TokenBudgetMCPClient {
    private mcpClient;
    private tokenCounter;
    private budgetGuard;
    private evolution;
    private model;
    private messageHistory;
    constructor(config?: MCPClientConfig);
    connect(serverCommand: string, args?: string[]): Promise<void>;
    trackRequest(messages: Array<{
        role: string;
        content: string;
    }>): Promise<{
        stats: TokenStats;
        budgetCheck: BudgetResult;
    }>;
    getStats(): Promise<TokenStats>;
    updateBudget(config: Partial<BudgetConfig>): void;
    endSession(): string;
    getLogPath(): string;
}
//# sourceMappingURL=MCPClient.d.ts.map
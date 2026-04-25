import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { TokenCounter } from './TokenCounter.js';
import { BudgetGuardrail } from './BudgetGuardrail.js';
import { SelfEvolutionTracker } from './SelfEvolutionTracker.js';
export class TokenBudgetMCPClient {
    mcpClient = null;
    tokenCounter;
    budgetGuard;
    evolution;
    model;
    messageHistory = [];
    constructor(config = {}) {
        this.model = config.model ?? 'gpt-4o';
        this.tokenCounter = new TokenCounter();
        this.budgetGuard = new BudgetGuardrail(config.budget ?? {});
        this.evolution = new SelfEvolutionTracker(config.agentId, config.logDir ?? './logs');
    }
    async connect(serverCommand, args = []) {
        const transport = new StdioClientTransport({
            command: serverCommand,
            args,
        });
        this.mcpClient = new Client({ name: 'token-budget-client', version: '1.0.0' }, { capabilities: {} });
        await this.mcpClient.connect(transport);
    }
    async trackRequest(messages) {
        this.messageHistory.push(...messages);
        const stats = await this.tokenCounter.countMessages(messages, this.model);
        const budgetCheck = this.budgetGuard.check(stats);
        if (budgetCheck.action === 'warn') {
            this.evolution.recordBudgetWarning(stats.totalTokens, stats.costUSD);
        }
        else if (budgetCheck.action === 'stop') {
            this.evolution.recordBudgetStop(stats.totalTokens, stats.costUSD);
        }
        return { stats, budgetCheck };
    }
    getStats() {
        return this.tokenCounter.countMessages(this.messageHistory, this.model);
    }
    updateBudget(config) {
        this.budgetGuard.updateConfig(config);
    }
    endSession() {
        const summary = this.evolution.getSummary();
        this.evolution.endSession();
        return summary;
    }
    getLogPath() {
        return this.evolution.getLogPath();
    }
}
//# sourceMappingURL=MCPClient.js.map
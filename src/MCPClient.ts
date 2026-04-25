import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { TokenCounter, TokenStats } from './TokenCounter.js';
import { BudgetGuardrail, BudgetConfig, BudgetResult } from './BudgetGuardrail.js';
import { SelfEvolutionTracker } from './SelfEvolutionTracker.js';

export interface MCPClientConfig {
  agentId?: string;
  model?: string;
  budget?: BudgetConfig;
  logDir?: string;
}

export class TokenBudgetMCPClient {
  private mcpClient: Client | null = null;
  private tokenCounter: TokenCounter;
  private budgetGuard: BudgetGuardrail;
  private evolution: SelfEvolutionTracker;
  private model: string;
  private messageHistory: Array<{ role: string; content: string }> = [];

  constructor(config: MCPClientConfig = {}) {
    this.model = config.model ?? 'gpt-4o';
    this.tokenCounter = new TokenCounter();
    this.budgetGuard = new BudgetGuardrail(config.budget ?? {});
    this.evolution = new SelfEvolutionTracker(config.agentId, config.logDir ?? './logs');
  }

  async connect(serverCommand: string, args: string[] = []): Promise<void> {
    const transport = new StdioClientTransport({
      command: serverCommand,
      args,
    });

    this.mcpClient = new Client(
      { name: 'token-budget-client', version: '1.0.0' },
      { capabilities: {} }
    );

    await this.mcpClient.connect(transport);
  }

  async trackRequest(messages: Array<{ role: string; content: string }>): Promise<{ stats: TokenStats; budgetCheck: BudgetResult }> {
    this.messageHistory.push(...messages);

    const stats = await this.tokenCounter.countMessages(messages, this.model);
    const budgetCheck = this.budgetGuard.check(stats);

    if (budgetCheck.action === 'warn') {
      this.evolution.recordBudgetWarning(stats.totalTokens, stats.costUSD);
    } else if (budgetCheck.action === 'stop') {
      this.evolution.recordBudgetStop(stats.totalTokens, stats.costUSD);
    }

    return { stats, budgetCheck };
  }

  getStats(): Promise<TokenStats> {
    return this.tokenCounter.countMessages(this.messageHistory, this.model);
  }

  updateBudget(config: Partial<BudgetConfig>): void {
    this.budgetGuard.updateConfig(config);
  }

  endSession(): string {
    const summary = this.evolution.getSummary();
    this.evolution.endSession();
    return summary;
  }

  getLogPath(): string {
    return this.evolution.getLogPath();
  }
}
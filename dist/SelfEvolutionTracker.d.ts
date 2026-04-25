export interface EvolutionEvent {
    timestamp: string;
    trigger: 'budget_warning' | 'budget_stop' | 'strategy_change' | 'context_truncation' | 'manual' | 'session_start' | 'session_end';
    detail: string;
    stats?: {
        tokens?: number;
        costUSD?: number;
        messages?: number;
    };
}
export interface SelfEvolutionLog {
    agentId: string;
    sessionId: string;
    startTime: string;
    events: EvolutionEvent[];
    skillChanges: string[];
}
export declare class SelfEvolutionTracker {
    private log;
    private logPath;
    constructor(agentId?: string, logDir?: string);
    logEntry(event: Omit<EvolutionEvent, 'timestamp'>): void;
    recordBudgetWarning(tokens: number, costUSD: number): void;
    recordBudgetStop(tokens: number, costUSD: number): void;
    recordStrategyChange(oldStrategy: string, newStrategy: string, reason: string): void;
    recordContextTruncation(tokensBefore: number, tokensAfter: number): void;
    endSession(): SelfEvolutionLog;
    getLogPath(): string;
    getSummary(): string;
}
//# sourceMappingURL=SelfEvolutionTracker.d.ts.map
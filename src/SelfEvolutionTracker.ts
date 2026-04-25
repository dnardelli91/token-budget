import fs from 'fs';
import path from 'path';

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

export class SelfEvolutionTracker {
  private log: SelfEvolutionLog;
  private logPath: string;

  constructor(agentId: string = 'agent-default', logDir: string = './logs') {
    this.logPath = path.join(logDir, `evolution-${Date.now()}.json`);
    
    this.log = {
      agentId,
      sessionId: `session-${Date.now()}`,
      startTime: new Date().toISOString(),
      events: [],
      skillChanges: [],
    };

    this.logEntry({ trigger: 'session_start', detail: `Session ${this.log.sessionId} initialized` });
  }

  logEntry(event: Omit<EvolutionEvent, 'timestamp'>): void {
    const fullEvent: EvolutionEvent = {
      timestamp: new Date().toISOString(),
      ...event,
    };
    this.log.events.push(fullEvent);

    try {
      fs.writeFileSync(this.logPath, JSON.stringify(this.log, null, 2));
    } catch (e) {
      console.error('Failed to write evolution log:', e);
    }
  }

  recordBudgetWarning(tokens: number, costUSD: number): void {
    this.logEntry({
      trigger: 'budget_warning',
      detail: 'Token budget warning triggered - agent should optimize',
      stats: { tokens, costUSD },
    });
  }

  recordBudgetStop(tokens: number, costUSD: number): void {
    this.logEntry({
      trigger: 'budget_stop',
      detail: 'Token budget hard stop - agent must halt',
      stats: { tokens, costUSD },
    });
  }

  recordStrategyChange(oldStrategy: string, newStrategy: string, reason: string): void {
    this.logEntry({
      trigger: 'strategy_change',
      detail: `Strategy change: ${oldStrategy} → ${newStrategy}. Reason: ${reason}`,
    });
    this.log.skillChanges.push(`${new Date().toISOString()} - ${reason}`);
  }

  recordContextTruncation(tokensBefore: number, tokensAfter: number): void {
    this.logEntry({
      trigger: 'context_truncation',
      detail: `Context truncated: ${tokensBefore} → ${tokensAfter} tokens`,
      stats: { tokens: tokensAfter },
    });
  }

  endSession(): SelfEvolutionLog {
    this.logEntry({ trigger: 'session_end', detail: `Session ${this.log.sessionId} ended` });
    return this.log;
  }

  getLogPath(): string {
    return this.logPath;
  }

  getSummary(): string {
    const warnings = this.log.events.filter(e => e.trigger === 'budget_warning').length;
    const stops = this.log.events.filter(e => e.trigger === 'budget_stop').length;
    const strategies = this.log.skillChanges.length;
    return `Session: ${this.log.sessionId} | Warnings: ${warnings} | Stops: ${stops} | Strategy changes: ${strategies}`;
  }
}
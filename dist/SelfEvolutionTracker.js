import fs from 'fs';
import path from 'path';
export class SelfEvolutionTracker {
    log;
    logPath;
    constructor(agentId = 'agent-default', logDir = './logs') {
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
    logEntry(event) {
        const fullEvent = {
            timestamp: new Date().toISOString(),
            ...event,
        };
        this.log.events.push(fullEvent);
        try {
            fs.writeFileSync(this.logPath, JSON.stringify(this.log, null, 2));
        }
        catch (e) {
            console.error('Failed to write evolution log:', e);
        }
    }
    recordBudgetWarning(tokens, costUSD) {
        this.logEntry({
            trigger: 'budget_warning',
            detail: 'Token budget warning triggered - agent should optimize',
            stats: { tokens, costUSD },
        });
    }
    recordBudgetStop(tokens, costUSD) {
        this.logEntry({
            trigger: 'budget_stop',
            detail: 'Token budget hard stop - agent must halt',
            stats: { tokens, costUSD },
        });
    }
    recordStrategyChange(oldStrategy, newStrategy, reason) {
        this.logEntry({
            trigger: 'strategy_change',
            detail: `Strategy change: ${oldStrategy} → ${newStrategy}. Reason: ${reason}`,
        });
        this.log.skillChanges.push(`${new Date().toISOString()} - ${reason}`);
    }
    recordContextTruncation(tokensBefore, tokensAfter) {
        this.logEntry({
            trigger: 'context_truncation',
            detail: `Context truncated: ${tokensBefore} → ${tokensAfter} tokens`,
            stats: { tokens: tokensAfter },
        });
    }
    endSession() {
        this.logEntry({ trigger: 'session_end', detail: `Session ${this.log.sessionId} ended` });
        return this.log;
    }
    getLogPath() {
        return this.logPath;
    }
    getSummary() {
        const warnings = this.log.events.filter(e => e.trigger === 'budget_warning').length;
        const stops = this.log.events.filter(e => e.trigger === 'budget_stop').length;
        const strategies = this.log.skillChanges.length;
        return `Session: ${this.log.sessionId} | Warnings: ${warnings} | Stops: ${stops} | Strategy changes: ${strategies}`;
    }
}
//# sourceMappingURL=SelfEvolutionTracker.js.map
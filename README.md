# Token Budget — Agent Token Budget & Self-Evolution Tracker

Real-time token counting, budget guardrails, and evolution logging for MCP-compatible AI agents.

## Features

- **Token Counter** — count tokens in messages using tiktoken (GPT-4, Claude, Gemini support)
- **Budget Guardrail** — configurable max tokens/cost with warning + hard-stop actions
- **Self-Evolution Log** — JSON log of agent strategy changes, budget events, and session stats
- **MCP Client** — connect to any MCP-compatible agent (Claude Code, Cursor, Windsurf, etc.)
- **CLI** — standalone CLI tool + npm package

## Install

```bash
npm install token-budget
```

## Usage

### CLI

```bash
# Count tokens in text
npx token-budget --count "Hello world"

# Check budget config
npx token-budget --budget --max-tokens 100000 --max-cost 0.50

# Connect to MCP server
npx token-budget --connect npx --yes @anthropic/claude-code
```

### Module

```typescript
import { TokenBudgetMCPClient, BudgetConfig } from 'token-budget';

const client = new TokenBudgetMCPClient({
  agentId: 'my-agent',
  model: 'gpt-4o',
  budget: { maxTokens: 100000, maxCostUSD: 0.50, warningThreshold: 0.8 },
  logDir: './logs',
});

await client.connect('npx', ['--yes', '@anthropic/claude-code']);
```

## Architecture

```
src/
├── TokenCounter.ts       # Token counting via tiktoken
├── BudgetGuardrail.ts    # Budget checking with warn/stop actions
├── SelfEvolutionTracker.ts  # JSON evolution log
├── MCPClient.ts          # MCP client wrapper
└── cli.ts                # CLI entry point
```

## License

MIT
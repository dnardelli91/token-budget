#!/usr/bin/env node
import { TokenBudgetMCPClient } from './MCPClient.js';
import { BudgetConfig } from './BudgetGuardrail.js';
import { TokenCounter } from './TokenCounter.js';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Token Budget CLI — Agent Token Budget & Self-Evolution Tracker

Usage:
  token-budget --connect <server> [args...]   Connect to MCP server
  token-budget --count <text>                Count tokens in text
  token-budget --budget --max-tokens <n>     Check budget status
  token-budget --version                      Show version

Examples:
  token-budget --count "Hello world"
  token-budget --connect npx --yes @anthropic/claude-code
  token-budget --budget --max-tokens 100000 --max-cost 0.50

Environment:
  TB_AGENT_ID      Agent identifier (default: agent-default)
  TB_MODEL         Model name (default: gpt-4o)
  TB_LOG_DIR       Log directory (default: ./logs)
`);
  process.exit(0);
}

if (args.includes('--version') || args.includes('-v')) {
  console.log('token-budget v1.0.0');
  process.exit(0);
}

// Inline token counting for quick use
if (args.includes('--count')) {
  const textIdx = args.indexOf('--count') + 1;
  const text = args[textIdx] ?? '';
  const counter = new TokenCounter();
  const model = process.env.TB_MODEL ?? 'gpt-4o';
  
  counter.count(text, model).then(tokens => {
    console.log(`Tokens: ${tokens} (model: ${model})`);
  });
  process.exit(0);
}

// Budget check mode
if (args.includes('--budget')) {
  const config: BudgetConfig = {};
  
  const maxTokensIdx = args.indexOf('--max-tokens');
  if (maxTokensIdx > -1) config.maxTokens = parseInt(args[maxTokensIdx + 1]);

  const maxCostIdx = args.indexOf('--max-cost');
  if (maxCostIdx > -1) config.maxCostUSD = parseFloat(args[maxCostIdx + 1]);

  const warningIdx = args.indexOf('--warning');
  if (warningIdx > -1) config.warningThreshold = parseFloat(args[warningIdx + 1]);

  console.log('Budget config:', JSON.stringify(config, null, 2));
  process.exit(0);
}

console.log('Run with --help for usage');
process.exit(1);
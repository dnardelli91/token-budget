import { encoding_for_model } from 'tiktoken';
const MODEL_COSTS = {
    'gpt-4o': { input: 2.5, output: 10 },
    'gpt-4o-mini': { input: 0.15, output: 0.6 },
    'gpt-4-turbo': { input: 10, output: 30 },
    'gpt-4': { input: 30, output: 60 },
    'claude-3-5-sonnet': { input: 3, output: 15 },
    'claude-3-5-haiku': { input: 0.8, output: 4 },
    'claude-3-opus': { input: 15, output: 75 },
    'gemini-2.0-flash': { input: 0.1, output: 0.4 },
    'default': { input: 1, output: 4 },
};
export class TokenCounter {
    encoders = new Map();
    async count(text, model = 'gpt-4o') {
        let encoder = this.encoders.get(model);
        if (!encoder) {
            try {
                encoder = encoding_for_model(model);
            }
            catch {
                encoder = encoding_for_model('gpt-4o');
            }
            this.encoders.set(model, encoder);
        }
        return encoder.encode(text).length;
    }
    async countMessages(messages, model = 'gpt-4o') {
        let promptTokens = 0;
        let completionTokens = 0;
        for (const msg of messages) {
            const count = await this.count(msg.content || '', model);
            if (msg.role === 'assistant') {
                completionTokens += count;
            }
            else {
                promptTokens += count;
            }
        }
        const totalTokens = promptTokens + completionTokens;
        const costs = MODEL_COSTS[model] ?? MODEL_COSTS['default'];
        const costUSD = (promptTokens / 1_000_000) * costs.input + (completionTokens / 1_000_000) * costs.output;
        return { promptTokens, completionTokens, totalTokens, costUSD };
    }
    formatStats(stats) {
        return `Tokens: ${stats.totalTokens.toLocaleString()} (prompt: ${stats.promptTokens}, completion: ${stats.completionTokens}) | Cost: $${stats.costUSD.toFixed(4)}`;
    }
}
//# sourceMappingURL=TokenCounter.js.map
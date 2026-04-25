export interface TokenStats {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    costUSD: number;
}
export declare class TokenCounter {
    private encoders;
    count(text: string, model?: string): Promise<number>;
    countMessages(messages: Array<{
        role: string;
        content: string;
    }>, model?: string): Promise<TokenStats>;
    formatStats(stats: TokenStats): string;
}
//# sourceMappingURL=TokenCounter.d.ts.map
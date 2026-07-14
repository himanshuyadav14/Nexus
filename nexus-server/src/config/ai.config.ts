import { env } from "./env.config";

export type AIProviderName = "openai" | "gemini" | "claude";

/**
 * AI provider configuration.
 * Active provider is selected via `AI_PROVIDER` env (`openai` | `gemini` | `claude`).
 */
export const aiConfig = {
  provider: (env.AI_PROVIDER || "openai") as AIProviderName,
  openai: {
    apiKey: env.OPENAI_API_KEY,
    model: "gpt-4o-mini",
    maxTokens: 1000,
    baseUrl: "https://api.openai.com/v1",
  },
  gemini: {
    apiKey: env.GEMINI_API_KEY,
    // Free-tier friendly; override with GEMINI_MODEL if needed
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
  },
  claude: {
    apiKey: env.CLAUDE_API_KEY,
    model: "claude-3-haiku-20240307",
    maxTokens: 1000,
    baseUrl: "https://api.anthropic.com/v1",
  },
  maxInputChars: 3000,
};

export function getActiveAIApiKey(): string {
  const { provider } = aiConfig;
  if (provider === "openai") return aiConfig.openai.apiKey;
  if (provider === "gemini") return aiConfig.gemini.apiKey;
  return aiConfig.claude.apiKey;
}

export function assertAIConfigured(): void {
  const key = getActiveAIApiKey();
  if (!key || key.includes("your_") || key.includes("yourGemini") || key.includes("yourClaude")) {
    throw new Error(
      `AI provider "${aiConfig.provider}" is not configured. Set the corresponding API key.`
    );
  }
}

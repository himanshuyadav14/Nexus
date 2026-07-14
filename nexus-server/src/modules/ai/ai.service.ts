import {
  aiConfig,
  assertAIConfigured,
  AIProviderName,
} from "../../config/ai.config";
import { ApiError } from "../../utils/ApiError";

type AIAction =
  | "improve"
  | "summarize"
  | "continue"
  | "generate-task-description";

const SYSTEM_PROMPTS: Record<AIAction, string> = {
  improve:
    "You are a writing assistant. Improve the grammar, clarity, and flow of the given text. Preserve the original meaning and tone. Return only the improved text with no preamble.",
  summarize:
    "You are a writing assistant. Summarize the given text as concise bullet points. Return only the bullet summary with no preamble.",
  continue:
    "You are a writing assistant. Continue writing from where the given text left off, matching its tone and style. Return only the continuation (do not repeat the original) with no preamble.",
  "generate-task-description":
    "You are a productivity assistant. Given a task title, write a clear, actionable task description in 2–4 short paragraphs or bullets. Return only the description with no preamble.",
};

function truncate(input: string): string {
  return input.slice(0, aiConfig.maxInputChars);
}

async function callOpenAI(system: string, user: string): Promise<string> {
  const res = await fetch(`${aiConfig.openai.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${aiConfig.openai.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: aiConfig.openai.model,
      max_tokens: aiConfig.openai.maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${body}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("OpenAI returned an empty response");
  return text;
}

async function callGemini(system: string, user: string): Promise<string> {
  const url = `${aiConfig.gemini.baseUrl}/models/${aiConfig.gemini.model}:generateContent?key=${aiConfig.gemini.apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini error ${res.status}: ${body}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();
  if (!text) throw new Error("Gemini returned an empty response");
  return text;
}

async function callClaude(system: string, user: string): Promise<string> {
  const res = await fetch(`${aiConfig.claude.baseUrl}/messages`, {
    method: "POST",
    headers: {
      "x-api-key": aiConfig.claude.apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: aiConfig.claude.model,
      max_tokens: aiConfig.claude.maxTokens,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Claude error ${res.status}: ${body}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = data.content
    ?.filter((c) => c.type === "text")
    .map((c) => c.text || "")
    .join("")
    .trim();
  if (!text) throw new Error("Claude returned an empty response");
  return text;
}

const adapters: Record<
  AIProviderName,
  (system: string, user: string) => Promise<string>
> = {
  openai: callOpenAI,
  gemini: callGemini,
  claude: callClaude,
};

export class AIService {
  static getActiveProvider(): AIProviderName {
    return aiConfig.provider;
  }

  static async run(action: AIAction, input: string): Promise<string> {
    const trimmed = input?.trim();
    if (!trimmed) {
      throw ApiError.badRequest(
        action === "generate-task-description"
          ? "Title is required"
          : "Content is required"
      );
    }

    try {
      assertAIConfigured();
    } catch (err) {
      throw ApiError.internal(
        err instanceof Error ? err.message : "AI is not configured"
      );
    }

    const system = SYSTEM_PROMPTS[action];
    const user =
      action === "generate-task-description"
        ? `Task title: ${truncate(trimmed)}`
        : truncate(trimmed);

    const adapter = adapters[aiConfig.provider];

    try {
      return await adapter(system, user);
    } catch (error) {
      console.error(`[ai:${aiConfig.provider}]`, error);
      throw ApiError.internal(
        "AI provider request failed. Check API keys and try again."
      );
    }
  }

  static improve(content: string) {
    return this.run("improve", content);
  }

  static summarize(content: string) {
    return this.run("summarize", content);
  }

  static continue(content: string) {
    return this.run("continue", content);
  }

  static generateTaskDescription(title: string) {
    return this.run("generate-task-description", title);
  }
}

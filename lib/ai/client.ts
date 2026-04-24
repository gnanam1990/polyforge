import OpenAI from "openai";
import type { z } from "zod";

let _client: OpenAI | null = null;

export function getOpenAI(): OpenAI {
  if (!_client) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY is not set");
    _client = new OpenAI({ apiKey: key });
  }
  return _client;
}

export async function chatJSON<T>(
  system: string,
  user: string,
  schema: z.ZodType<T>,
  opts: { retries?: number; timeoutMs?: number } = {},
): Promise<T> {
  const client = getOpenAI();
  const retries = opts.retries ?? 1;
  const timeoutMs = opts.timeoutMs ?? 15000;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await client.chat.completions.create(
        {
          model: "gpt-4o",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          temperature: 0.3,
          max_tokens: 800,
        },
        { timeout: timeoutMs },
      );
      const content = res.choices[0]?.message?.content;
      if (!content) throw new Error("Empty response");
      const parsed = JSON.parse(content);
      return schema.parse(parsed);
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      await new Promise((r) => setTimeout(r, 500 + Math.random() * 500));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("chatJSON failed");
}

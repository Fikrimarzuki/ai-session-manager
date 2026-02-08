import { env } from "@/lib/env";
import type { AiProvider } from "../../application/ports";

/**
 * Minimal Gemini REST call (no extra SDK).
 * If AI_PROVIDER="mock", don't need GEMINI_API_KEY.
 */
type GeminiResponse = {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
};

export class GeminiAiProvider implements AiProvider {
  async generateReply(input: { sessionId: string; messages: Array<{ role: "user" | "assistant" | "system"; content: string }> }) {
    if (!env.GEMINI_API_KEY) throw new Error("Missing GEMINI_API_KEY.");

    // Flatten conversation into a prompt (simple)
    const prompt = input.messages
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n")
      .slice(-12000);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      env.GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Gemini HTTP ${res.status}: ${text.slice(0, 300)}`);
    }

    const data = (await res.json()) as GeminiResponse;
    const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!out) throw new Error("Gemini returned empty response.");
    return String(out).trim();
  }
}

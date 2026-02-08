import { env } from "@/lib/env";
import type { AiProvider } from "../../application/ports";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export class MockAiProvider implements AiProvider {
  async generateReply(input: {
    sessionId: string;
    messages: Array<{ role: "user" | "assistant" | "system"; content: string }>;
  }) {
    await sleep(env.MOCK_AI_DELAY_MS);

    const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
    const text = lastUser?.content ?? "";

    // Deterministic failure trigger
    if (text.trim().toLowerCase() === "/fail") {
      throw new Error("Mock AI failure triggered by /fail");
    }

    // Deterministic crash trigger (unexpected error)
    if (text.trim().toLowerCase() === "/crash") {
      // This simulates a bug in the provider code path (uncaught)
      throw new TypeError("Mock AI crashed (TypeError) triggered by /crash");
    }

    // Random failure
    if (Math.random() < env.MOCK_AI_FAILURE_RATE) {
      throw new Error("Mock AI failure (simulated).");
    }

    return `Mock reply: I received "${text.slice(0, 120)}"${text.length > 120 ? "…" : ""}`;
  }
}

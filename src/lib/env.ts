export const env = {
  MOCK_AI_DELAY_MS: Number(process.env.MOCK_AI_DELAY_MS ?? "900"),
  MOCK_AI_FAILURE_RATE: Number(process.env.MOCK_AI_FAILURE_RATE ?? "0.15"),
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  GEMINI_MODEL: process.env.GEMINI_MODEL ?? "gemini-1.5-flash",
  AI_PROVIDER: (process.env.AI_PROVIDER ?? "mock") as "mock" | "gemini",
} as const;

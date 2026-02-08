import { assertMessageContent } from "../../domain/message";
import { AiProviderError, NotFoundError } from "../../domain/errors";
import type { AiProvider, SessionRepository } from "../ports";
import { reporter } from "@/lib/reporter";

export async function sendMessage(
  deps: { repo: SessionRepository; ai: AiProvider },
  input: { sessionId: string; content: string }
) {
  assertMessageContent(input.content);

  const session = await deps.repo.getSession(input.sessionId);
  if (!session) throw new NotFoundError("Session not found.");

  // Auto-rename session based on first user message
  const isFirstUserMessage = session.messages.filter((m) => m.role === "user").length === 0;
  if (isFirstUserMessage) {
    const cleaned = input.content.trim().replace(/^\/\w+\s*/, "");
    const newTitle = (cleaned.length > 0 ? cleaned : "New session").slice(0, 40);
    await deps.repo.updateSessionTitle(input.sessionId, newTitle);
  }

  // 1 Persist user message
  const userMsg = await deps.repo.addMessage({
    sessionId: input.sessionId,
    role: "user",
    content: input.content.trim(),
  });

  const raw = input.content.trim().toLowerCase();

  // 2️ Ask AI
  let replyText = "";

  try {
    // Simulated failure
    if (raw === "/fail") {
      const err = new AiProviderError("Simulated AI failure triggered by /fail");
      reporter.captureException(err, {
        where: "sendMessage.simulated",
        type: "fail",
        sessionId: input.sessionId,
      });
      throw err;
    }

    // Simulated crash
    if (raw === "/crash") {
      const err = new Error("Simulated crash triggered by /crash");
      reporter.captureException(err, {
        where: "sendMessage.simulated",
        type: "crash",
        sessionId: input.sessionId,
      });
      throw err;
    }

    replyText = await deps.ai.generateReply({
      sessionId: input.sessionId,
      messages: [...session.messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

  } catch (e) {
    // Capture real provider errors
    reporter.captureException(e, {
      where: "sendMessage.ai.generateReply",
      sessionId: input.sessionId,
    });

    if (e instanceof AiProviderError) {
      throw e; // already correct type
    }

    throw new AiProviderError("AI provider failed. Please try again.");
  }

  // 3️ Persist assistant message
  const aiMsg = await deps.repo.addMessage({
    sessionId: input.sessionId,
    role: "assistant",
    content: replyText,
  });

  return { userMsg, aiMsg };
}

import { describe, expect, it, vi } from "vitest";
import { sendMessage } from "@/core/application/usecases/sendMessage";
import type { AiProvider, SessionRepository } from "@/core/application/ports";

function makeRepo(): SessionRepository {
  const store = {
    session: {
      id: "s1",
      title: "Test",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [] as Array<{
        id: string;
        sessionId: string;
        role: "user" | "assistant" | "system";
        content: string;
        createdAt: string;
      }>,
    },
  };

  return {
    async listSessions() {
      return [
        {
          id: store.session.id,
          title: store.session.title,
          createdAt: store.session.createdAt,
          updatedAt: store.session.updatedAt,
        },
      ];
    },

    async createSession() {
      throw new Error("not needed");
    },

    async getSession(id: string) {
      return id === store.session.id ? store.session : null;
    },

    async updateSessionTitle(sessionId: string, title: string) {
      if (sessionId !== store.session.id) return;
      store.session.title = title;
      store.session.updatedAt = new Date().toISOString();
    },

    async deleteSession(sessionId: string) {
      if (sessionId === store.session.id) {
        throw new Error("not needed for this test");
      }
    },

    async addMessage(input) {
      const msg = {
        id: `m${store.session.messages.length + 1}`,
        sessionId: input.sessionId,
        role: input.role,
        content: input.content,
        createdAt: new Date().toISOString(),
      };
      store.session.messages.push(msg);
      store.session.updatedAt = new Date().toISOString();
      return msg;
    },
  };
}

describe("sendMessage use-case", () => {
  it("persists user message, calls AI, persists assistant message", async () => {
    const repo = makeRepo();

    const ai: AiProvider = {
      generateReply: vi.fn(async () => "Hello from AI"),
    };

    const out = await sendMessage({ repo, ai }, { sessionId: "s1", content: "Hi" });

    expect(out.userMsg.role).toBe("user");
    expect(out.userMsg.content).toBe("Hi");
    expect(ai.generateReply).toHaveBeenCalledTimes(1);
    expect(out.aiMsg.role).toBe("assistant");
    expect(out.aiMsg.content).toBe("Hello from AI");

    const session = await repo.getSession("s1");
    expect(session?.messages).toHaveLength(2);
  });

  it("throws AiProviderError when provider fails", async () => {
    const repo = makeRepo();

    const ai: AiProvider = {
      generateReply: vi.fn(async () => {
        throw new Error("boom");
      }),
    };

    await expect(sendMessage({ repo, ai }, { sessionId: "s1", content: "Hi" })).rejects.toMatchObject({
      name: "AiProviderError",
    });
  });
});

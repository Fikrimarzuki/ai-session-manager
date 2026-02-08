import { prisma } from "@/lib/db";
import type { MessageRole } from "../../domain/message";
import type { MessageDTO, SessionDetailDTO, SessionRepository, SessionSummaryDTO } from "../../application/ports";

function toIso(d: Date) {
  return d.toISOString();
}

export class PrismaSessionRepo implements SessionRepository {
  async listSessions(): Promise<SessionSummaryDTO[]> {
    const sessions = await prisma.session.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, createdAt: true, updatedAt: true },
    });

    return sessions.map((s) => ({
      id: s.id,
      title: s.title,
      createdAt: toIso(s.createdAt),
      updatedAt: toIso(s.updatedAt),
    }));
  }

  async createSession(input: { title: string }): Promise<SessionSummaryDTO> {
    const s = await prisma.session.create({
      data: { title: input.title },
      select: { id: true, title: true, createdAt: true, updatedAt: true },
    });

    return { id: s.id, title: s.title, createdAt: toIso(s.createdAt), updatedAt: toIso(s.updatedAt) };
  }

  async getSession(id: string): Promise<SessionDetailDTO | null> {
    const s = await prisma.session.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        messages: { orderBy: { createdAt: "asc" }, select: { id: true, sessionId: true, role: true, content: true, createdAt: true } },
      },
    });

    if (!s) return null;

    return {
      id: s.id,
      title: s.title,
      createdAt: toIso(s.createdAt),
      updatedAt: toIso(s.updatedAt),
      messages: s.messages.map((m): MessageDTO => ({
        id: m.id,
        sessionId: m.sessionId,
        role: m.role as MessageRole,
        content: m.content,
        createdAt: toIso(m.createdAt),
      })),
    };
  }

  async updateSessionTitle(sessionId: string, title: string) {
    await prisma.session.update({
      where: { id: sessionId },
      data: { title: title.slice(0, 80) },
    });
  }

  async deleteSession(sessionId: string): Promise<void> {
    await prisma.session.delete({ where: { id: sessionId } });
  }


  async addMessage(input: { sessionId: string; role: MessageRole; content: string }): Promise<MessageDTO> {
    const m = await prisma.message.create({
      data: { sessionId: input.sessionId, role: input.role, content: input.content },
      select: { id: true, sessionId: true, role: true, content: true, createdAt: true },
    });

    return {
      id: m.id,
      sessionId: m.sessionId,
      role: m.role as MessageRole,
      content: m.content,
      createdAt: toIso(m.createdAt),
    };
  }
}

import type { MessageRole } from "../domain/message";

export type SessionSummaryDTO = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type MessageDTO = {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type SessionDetailDTO = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: MessageDTO[];
};

export interface SessionRepository {
  listSessions(): Promise<SessionSummaryDTO[]>;
  createSession(input: { title: string }): Promise<SessionSummaryDTO>;
  getSession(id: string): Promise<SessionDetailDTO | null>;
  updateSessionTitle(sessionId: string, title: string): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
  addMessage(input: { sessionId: string; role: MessageRole; content: string }): Promise<MessageDTO>;
}

export interface AiProvider {
  generateReply(input: { sessionId: string; messages: Array<{ role: MessageRole; content: string }> }): Promise<string>;
}

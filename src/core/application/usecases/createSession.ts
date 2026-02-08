import type { SessionRepository } from "../ports";

export async function createSession(repo: SessionRepository, title?: string) {
  const safeTitle = (title?.trim() || "New session").slice(0, 80);
  return repo.createSession({ title: safeTitle });
}

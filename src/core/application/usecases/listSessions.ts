import type { SessionRepository } from "../ports";

export function listSessions(repo: SessionRepository) {
  return repo.listSessions();
}

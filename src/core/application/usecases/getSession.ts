import type { SessionRepository } from "../ports";

export function getSession(repo: SessionRepository, id: string) {
  return repo.getSession(id);
}

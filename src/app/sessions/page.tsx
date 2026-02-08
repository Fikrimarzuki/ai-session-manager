"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/ErrorBanner";
import { SessionCard } from "@/components/SessionCard";
import { motion } from "framer-motion";

type SessionSummary = { id: string; title: string; createdAt: string; updatedAt: string };

async function fetchSessions(): Promise<SessionSummary[]> {
  const res = await fetch("/api/sessions", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load sessions");
  const data = await res.json();
  return data.sessions as SessionSummary[];
}

async function createSession(): Promise<SessionSummary> {
  const res = await fetch("/api/sessions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error("Failed to create session");
  const data = await res.json();
  return data.session as SessionSummary;
}

export default function SessionsPage() {
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["sessions"],
    queryFn: fetchSessions,
    placeholderData: (prev) => prev,
  });

  const createMut = useMutation({
    mutationFn: createSession,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Sessions</h1>
        <button
          className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 disabled:opacity-60 dark:hover:bg-neutral-900"
          onClick={() => createMut.mutate()}
          disabled={createMut.isPending}
        >
          {createMut.isPending ? "Creating…" : "Create session"}
        </button>
      </div>

      {error ? <ErrorBanner message={(error as Error).message} /> : null}
      {createMut.error ? <ErrorBanner message={(createMut.error as Error).message} /> : null}

      {isLoading ? (
        <div className="text-sm text-neutral-600 dark:text-neutral-400">Loading…</div>
      ) : (
        <motion.div
          className="grid gap-3"
          initial={false}
        >
          {(data ?? []).map((s, idx) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
            >
              <SessionCard id={s.id} title={s.title} updatedAt={s.updatedAt} />
            </motion.div>
          ))}

          {(data ?? []).length === 0 ? (
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              No sessions yet. Create one.
            </div>
          ) : null}
        </motion.div>

      )}
    </div>
  );
}

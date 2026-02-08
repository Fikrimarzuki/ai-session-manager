"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/ErrorBanner";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

type Message = { id: string; role: "user" | "assistant" | "system"; content: string; createdAt: string };
type SessionDetail = { id: string; title: string; createdAt: string; updatedAt: string; messages: Message[] };

async function fetchSession(id: string): Promise<SessionDetail> {
  const res = await fetch(`/api/sessions/${id}`, { cache: "no-store" });
  if (res.status === 404) throw new Error("Session not found");
  if (!res.ok) throw new Error("Failed to load session");
  const data = await res.json();
  return data.session as SessionDetail;
}

async function postMessage(sessionId: string, content: string) {
  const res = await fetch(`/api/sessions/${sessionId}/messages`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ content }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Failed to send message");
  }
  return res.json() as Promise<{ userMsg: Message; aiMsg: Message }>;
}

async function renameSession(id: string, title: string) {
  const res = await fetch(`/api/sessions/${id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Failed to rename session");
  }
}

async function deleteSession(id: string) {
  const res = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete session");
}


export default function SessionDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [text, setText] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["session", id],
    queryFn: () => fetchSession(id),
  });

  const sendMut = useMutation({
    mutationFn: (content: string) => postMessage(id, content),
    onSuccess: async () => {
      setText("");
      await qc.invalidateQueries({ queryKey: ["session", id] });
      await qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });

  const renameMut = useMutation({
    mutationFn: (title: string) => renameSession(id, title),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["session", id] });
      await qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => deleteSession(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["sessions"] });
      router.push("/sessions");
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/sessions"
          className="text-sm text-neutral-700 hover:underline dark:text-neutral-300"
        >
          ← Back to sessions
        </Link>
      </div>


      <div>
        <div className="text-xs text-neutral-600 dark:text-neutral-400">Session</div>
        <h1 className="text-xl font-semibold">{data?.title ?? (isLoading ? "Loading…" : "—")}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900"
          onClick={() => {
            const current = data?.title ?? "";
            const next = window.prompt("Rename session:", current);
            if (next && next.trim()) renameMut.mutate(next.trim());
          }}
          disabled={renameMut.isPending || isLoading}
        >
          Rename
        </button>

        <button
          type="button"
          className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 disabled:opacity-60 dark:hover:bg-neutral-900"
          onClick={() => {
            if (window.confirm("Delete this session? This cannot be undone.")) deleteMut.mutate();
          }}
          disabled={deleteMut.isPending}
        >
          {deleteMut.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>


      {error ? <ErrorBanner message={(error as Error).message} /> : null}

      <div className="space-y-3 rounded-xl border p-4">
        <div className="text-sm font-medium">Messages</div>

        {isLoading ? (
          <div className="text-sm text-neutral-600 dark:text-neutral-400">Loading…</div>
        ) : (
          <AnimatePresence>
            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.04 } },
              }}
              className="space-y-3"
            >
              {(data?.messages ?? []).map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-lg border p-3"
                >
                  <div className="text-xs text-neutral-600 dark:text-neutral-400">
                    {m.role} • {new Date(m.createdAt).toLocaleTimeString()}
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-sm">{m.content}</div>
                </motion.div>
              ))}
              {(data?.messages ?? []).length === 0 ? (
                <div className="text-sm text-neutral-600 dark:text-neutral-400">No messages yet.</div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {sendMut.error ? <ErrorBanner message={(sendMut.error as Error).message} /> : null}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          sendMut.mutate(text);
        }}
      >
        <input
          className="flex-1 rounded-lg border px-3 py-2 text-sm bg-transparent"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          disabled={sendMut.isPending}
        />
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 disabled:opacity-60 dark:hover:bg-neutral-900"
            disabled={sendMut.isPending}
            type="submit"
          >
            {sendMut.isPending ? "Sending…" : "Send"}
          </button>
          <button
            type="button"
            className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900"
            onClick={() => sendMut.mutate("/fail")}
            disabled={sendMut.isPending}
          >
            Simulate Fail
          </button>

          <button
            type="button"
            className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900"
            onClick={() => sendMut.mutate("/crash")}
            disabled={sendMut.isPending}
          >
            Simulate Crash
          </button>

        </div>
      </form>

      <div className="text-xs text-neutral-600 dark:text-neutral-400">
        Mock AI uses delay/failure from env: <code>MOCK_AI_DELAY_MS</code>, <code>MOCK_AI_FAILURE_RATE</code>.
      </div>
    </div>
  );
}

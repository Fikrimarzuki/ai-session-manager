"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

type ErrorEvent = {
  id: string;
  at: string;
  name: string;
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
};

async function fetchErrors(): Promise<ErrorEvent[]> {
  const res = await fetch("/api/monitoring/errors", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load monitoring events");
  const data = await res.json();
  return data.events as ErrorEvent[];
}

export default function MonitoringPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["monitoring-errors"],
    queryFn: fetchErrors,
    refetchInterval: 2000,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Monitoring</h1>
        <div className="flex items-center gap-2">
          <Link href="/sessions" className="text-sm hover:underline">
            ← Back
          </Link>
          <button
            className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900"
            onClick={() => refetch()}
          >
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? <div className="text-sm text-neutral-600 dark:text-neutral-400">Loading…</div> : null}
      {error ? <div className="text-sm text-red-600">{(error as Error).message}</div> : null}

      <div className="space-y-3">
        {(data ?? []).map((e) => (
          <div key={e.id} className="rounded-xl border bg-white p-4 shadow-sm dark:bg-neutral-900 dark:border-neutral-800">
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              {new Date(e.at).toLocaleString()} • <span className="font-medium">{e.name}</span>
            </div>
            <div className="mt-1 text-sm">{e.message}</div>

            {e.context ? (
              <pre className="mt-3 overflow-auto rounded-lg bg-neutral-50 p-3 text-xs dark:bg-neutral-950">
                {JSON.stringify(e.context, null, 2)}
              </pre>
            ) : null}
          </div>
        ))}

        {(data ?? []).length === 0 ? (
          <div className="text-sm text-neutral-600 dark:text-neutral-400">
            No events yet. Trigger one with <code>/fail</code> or <code>/crash</code>.
          </div>
        ) : null}
      </div>
    </div>
  );
}

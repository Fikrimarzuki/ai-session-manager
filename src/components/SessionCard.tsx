import Link from "next/link";

function truncate(s: string, n: number) {
  const t = s.trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
}

export function SessionCard({ id, title, updatedAt }: { id: string; title: string; updatedAt: string }) {
  return (
    <Link href={`/sessions/${id}`} className="block rounded-xl border p-4 transition active:translate-y-0 hover:bg-neutral-50 dark:hover:bg-neutral-900">
      <div className="font-medium">{truncate(title, 52)}</div>
      <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
        Updated: {new Date(updatedAt).toLocaleString()}
      </div>
    </Link>
  );
}

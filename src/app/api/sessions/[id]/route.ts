import { NextResponse } from "next/server";
import { PrismaSessionRepo } from "@/core/infrastructure/repos/PrismaSessionRepo";
import { getSession } from "@/core/application/usecases/getSession";
import { reporter } from "@/lib/reporter";

const repo = new PrismaSessionRepo();

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const session = await getSession(repo, id);

    if (!session) return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ session });
  } catch (e) {
    reporter.captureException(e, { route: "GET /api/sessions/[id]" });
    return NextResponse.json({ error: "Failed to load session." }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  let id: string | undefined;

  try {
    id = (await ctx.params).id;
    const body = (await req.json().catch(() => ({}))) as { title?: string };
    const title = (body.title ?? "").trim();

    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

    await repo.updateSessionTitle(id, title);
    return NextResponse.json({ ok: true });
  } catch (e) {
    reporter.captureException(e, { route: "PATCH /api/sessions/[id]", id: id ?? "unknown" });
    return NextResponse.json({ error: "Failed to rename session." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  let id: string | undefined;

  try {
    id = (await ctx.params).id;
    await repo.deleteSession(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    reporter.captureException(e, { route: "DELETE /api/sessions/[id]", id: id ?? "unknown" });
    return NextResponse.json({ error: "Failed to delete session." }, { status: 500 });
  }
}

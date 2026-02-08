import { NextResponse } from "next/server";
import { PrismaSessionRepo } from "@/core/infrastructure/repos/PrismaSessionRepo";
import { createSession } from "@/core/application/usecases/createSession";
import { listSessions } from "@/core/application/usecases/listSessions";
import { reporter } from "@/lib/reporter";

const repo = new PrismaSessionRepo();

export async function GET() {
  try {
    const sessions = await listSessions(repo);
    return NextResponse.json({ sessions });
  } catch (e) {
    reporter.captureException(e, { route: "GET /api/sessions" });
    return NextResponse.json({ error: "Failed to load sessions." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { title?: string };
    const session = await createSession(repo, body.title);
    return NextResponse.json({ session }, { status: 201 });
  } catch (e) {
    reporter.captureException(e, { route: "POST /api/sessions" });
    return NextResponse.json({ error: "Failed to create session." }, { status: 500 });
  }
}

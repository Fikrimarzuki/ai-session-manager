import { NextResponse } from "next/server";
import { PrismaSessionRepo } from "@/core/infrastructure/repos/PrismaSessionRepo";
import { MockAiProvider } from "@/core/infrastructure/ai/MockAiProvider";
import { GeminiAiProvider } from "@/core/infrastructure/ai/GeminiAiProvider";
import { sendMessage } from "@/core/application/usecases/sendMessage";
import { env } from "@/lib/env";
import { reporter } from "@/lib/reporter";
import { NotFoundError, DomainError, AiProviderError } from "@/core/domain/errors";

const repo = new PrismaSessionRepo();

function getAi() {
  return env.AI_PROVIDER === "gemini" ? new GeminiAiProvider() : new MockAiProvider();
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  let id: string | undefined;
  try {
    const params = await ctx.params; // unwrap once
    id = params.id;
    const body = (await req.json()) as { content?: string };
    const content = body.content ?? "";

    const result = await sendMessage({ repo, ai: getAi() }, { sessionId: id, content });

    return NextResponse.json({ userMsg: result.userMsg, aiMsg: result.aiMsg }, { status: 201 });
  } catch (e) {
    if (e instanceof NotFoundError) return NextResponse.json({ error: e.message }, { status: 404 });
    if (e instanceof DomainError) return NextResponse.json({ error: e.message }, { status: 400 });
    if (e instanceof AiProviderError) return NextResponse.json({ error: e.message }, { status: 502 });

    reporter.captureException(e, {
      route: "POST /api/sessions/[id]/messages",
      sessionId: id ?? "unknown", // safe logging
    });
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}

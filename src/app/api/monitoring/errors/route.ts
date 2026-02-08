import { NextResponse } from "next/server";
import { reporter } from "@/lib/reporter";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ events: reporter.getEvents() });
}

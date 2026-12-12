import { NextRequest, NextResponse } from "next/server";
import { groupBySession } from "@abacus/parser";
import { getCachedLines } from "@/app/lib/cache";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const project = searchParams.get("project") ?? undefined;
  const model = searchParams.get("model") ?? undefined;
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;
  const limit = Number(searchParams.get("limit")) || undefined;

  let lines = await getCachedLines();

  if (project) lines = lines.filter((l) => l.project === project);
  if (model) lines = lines.filter((l) => l.model === model);
  if (from) lines = lines.filter((l) => l.timestamp >= from);
  if (to) lines = lines.filter((l) => l.timestamp <= to);

  const sessions = groupBySession(lines);
  return NextResponse.json(limit ? sessions.slice(0, limit) : sessions);
}

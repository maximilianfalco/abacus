import { NextRequest } from "next/server";
import { groupBySession, type ParsedSession } from "@abacus/parser";
import { getCachedLines } from "@/app/lib/cache";

const COLUMNS: (keyof ParsedSession)[] = [
  "sessionId",
  "project",
  "model",
  "startedAt",
  "endedAt",
  "inputTokens",
  "outputTokens",
  "cacheCreationTokens",
  "cacheReadTokens",
  "cost",
  "messageCount",
];

function toCsvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Downloads every session as a CSV file. Takes the same filters as /api/sessions. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const project = searchParams.get("project") ?? undefined;
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  let lines = await getCachedLines();
  if (project) lines = lines.filter((l) => l.project === project);
  if (from) lines = lines.filter((l) => l.timestamp >= from);
  if (to) lines = lines.filter((l) => l.timestamp <= to);

  const rows = groupBySession(lines).map((s) => COLUMNS.map((c) => toCsvCell(s[c])).join(","));
  const csv = [COLUMNS.join(","), ...rows].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="abacus-sessions.csv"',
    },
  });
}

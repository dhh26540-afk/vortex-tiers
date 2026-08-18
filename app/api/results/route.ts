export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { addResult, getResults, MODES, TIERS, type Mode, type Tier } from "@/lib/store";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  const mode = req.nextUrl.searchParams.get("mode");
  let results = getResults();
  if (q) results = results.filter(r => r.player.toLowerCase().includes(q) || r.tester.toLowerCase().includes(q));
  if (mode && mode !== "All") results = results.filter(r => r.mode === mode);
  return NextResponse.json({ results });
}

export async function POST(req: NextRequest) {
  const secret = process.env.BOT_API_SECRET;
  if (secret && req.headers.get("x-bot-secret") !== secret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const player = String(body.player ?? "").trim();
    const mode = String(body.mode ?? "") as Mode;
    const tier = String(body.tier ?? "") as Tier;
    const tester = String(body.tester ?? "").trim();
    if (!player || !tester || !MODES.includes(mode) || !TIERS.includes(tier)) return NextResponse.json({ error: "player, tester, mode and a valid tier are required" }, { status: 400 });
    const result = addResult({ player, mode, tier, tester, discordUserId: body.discordUserId ? String(body.discordUserId) : undefined });
    return NextResponse.json({ result }, { status: 201 });
  } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
}

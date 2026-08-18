export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { getPlayers } from "@/lib/store";
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  const players = getPlayers().filter(p => !q || p.player.toLowerCase().includes(q));
  return NextResponse.json({ players });
}

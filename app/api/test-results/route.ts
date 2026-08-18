import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const auth = request.headers.get("x-bot-secret");
  if (!process.env.BOT_API_SECRET || auth !== process.env.BOT_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { player, mode, tier, tester, discordUserId } = body;

  if (!player || !mode || !tier || !tester) {
    return NextResponse.json({ error: "player, mode, tier and tester are required" }, { status: 400 });
  }

  // TODO: Replace this temporary response with a database insert.
  // Recommended production schema: players, tests, testers, discord_accounts.
  return NextResponse.json({
    ok: true,
    result: {
      id: crypto.randomUUID(),
      player, mode, tier, tester, discordUserId: discordUserId ?? null,
      createdAt: new Date().toISOString()
    }
  });
}
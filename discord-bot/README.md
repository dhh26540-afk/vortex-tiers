# Discord bot integration

This folder contains the integration contract for the Discord bot.

The bot should POST a test result to:

`POST https://YOUR-DOMAIN.com/api/test-results`

Headers:

`x-bot-secret: YOUR_BOT_API_SECRET`

JSON body:

```json
{
  "player": "Steve",
  "mode": "Crystal",
  "tier": "LT4",
  "tester": "TesterName",
  "discordUserId": "123456789012345678"
}
```

The production version should replace the temporary API response with a PostgreSQL/Prisma insert and then the bot should announce the result in the configured Discord results channel.

Suggested slash command:

`/test result player:Steve mode:Crystal tier:LT4`

Keep the API secret only in server-side environment variables. Never put it in browser/client code.

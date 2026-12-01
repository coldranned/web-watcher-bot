# web-watcher-bot

Watches a web page or API and sends a Telegram message when a new line with your words appears.

Runs on Cloudflare Workers, free plan: a cron trigger checks the page, Telegram delivers messages through a webhook, subscribers and sent lines are kept in Workers KV.

## Settings

Public settings are `vars` in `wrangler.jsonc`:

- `MODE` — who gets messages:
  - `chat_ids` — only the chats listed in `CHAT_IDS`
  - `password` — anyone who sends `PASSWORD` to the bot; `/stop` unsubscribes
- `SOURCE_URL` — the page or API to watch
- `JSON_PATH` — only for JSON responses: dot path to the text, array items by index (`hydra:member.0.data`). Leave empty for HTML or plain text
- `MUST_CONTAIN` — a line must contain all of these words
- `ANY_OF` — a line must contain at least one of these words
- `DRY_RUN` — `1` logs matches instead of sending

How often to check is `triggers.crons` in `wrangler.jsonc`, every 5 minutes by default.

Secrets are in `.env` (see `.env.example`): `BOT_TOKEN`, `WEBHOOK_SECRET`, `PASSWORD`, `CHAT_IDS`.

Words are matched as whole words, case-insensitive: `6.2` matches `6.1, 6.2 чергу` but not `16.2`.

Lines that are already on the page on the first run are not sent.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:8787/__scheduled to run a check. Telegram can't reach a local bot, so commands work only after deploy.

`npm run typecheck` — regenerate types from `wrangler.jsonc` and type check.

## Deploy

```bash
npx wrangler login
npm run deploy
```

The first deploy creates the KV namespace and writes its id into `wrangler.jsonc`. Then point Telegram to the worker once:

```bash
source .env
curl "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" -d url=<worker url> -d secret_token=$WEBHOOK_SECRET
```

Logs: `npx wrangler tail` or the Cloudflare dashboard.

## Examples

Zakarpattia outage schedule, queue 6.2 (the defaults in `wrangler.jsonc`):

```
SOURCE_URL=https://api-outage-zakarpat-energy.inneti.net/api/options?option_key=pw_gpv_nek_comand
JSON_PATH=hydra:member.0.data
MUST_CONTAIN=6.2
ANY_OF=включаємо,відключаємо
```

Any HTML page:

```
SOURCE_URL=https://example.com/news
JSON_PATH=
MUST_CONTAIN=release
ANY_OF=
```

To support a new kind of source, change `fetchLines` in `src/sources.ts`: it only has to return a list of text lines.

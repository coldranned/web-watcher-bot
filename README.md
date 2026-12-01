# web-watcher-bot

Watches a web page or API and sends a Telegram message when a new line with your words appears.

TypeScript on Node.js 24+.

## Run

```bash
npm install
cp .env.example .env
npm run dev
```

- `npm run dev` — run from `src/` and restart on file changes
- `npm run build` — type check and build into `dist/`
- `npm start` — run the built version

Check what matches right now without sending anything:

```bash
DRY_RUN=1 node src/index.ts
```

## Who gets messages

`MODE` in `.env`:

- `chat_ids` — only the chats listed in `CHAT_IDS`
- `password` — anyone who sends `PASSWORD` to the bot is subscribed; `/stop` unsubscribes. Subscribers are kept in `SUBSCRIBERS_FILE` (default `data/subscribers.json`), so they survive restarts

## Settings (`.env`)

- `BOT_TOKEN` — token from @BotFather
- `MODE` — `chat_ids` (default) or `password`
- `CHAT_IDS` — comma-separated chat ids, for `chat_ids` mode
- `PASSWORD` — subscription password, for `password` mode
- `SUBSCRIBERS_FILE` — where subscribers are stored, for `password` mode
- `SOURCE_URL` — the page or API to watch
- `JSON_PATH` — only for JSON responses: dot path to the text, array items by index (`hydra:member.0.data`). Leave empty for HTML or plain text
- `MUST_CONTAIN` — a line must contain all of these words
- `ANY_OF` — a line must contain at least one of these words
- `INTERVAL_MINUTES` — how often to check, default 5

Words are matched as whole words, case-insensitive: `6.2` matches `6.1, 6.2 чергу` but not `16.2`.

Lines that are already on the page at startup are not sent.

## Examples

Zakarpattia outage schedule, queue 6.2 (the defaults in `.env.example`):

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

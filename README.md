# composio-bench-model-endpoint

OpenAI-compatible model endpoint with built-in benching and Composio tool proxy.
Built for termux-code: plug it in as a provider, bench routes before seating them.
Keyless local mode works with the built-in `mock-bench` model (labelled simulated).
Real routes are added by env, never by hardcoded keys.

## Run

```sh
npm test
npm start          # http://127.0.0.1:8787
npm run bench      # bench all configured routes
```

## Endpoints

- `GET /health` — status, models, Composio key present or not
- `GET /v1/models` — OpenAI model list
- `POST /v1/chat/completions` — OpenAI chat, `stream:true` supported (SSE)
- `POST /bench` — `{ "models": ["mock-bench"] }` or empty for all.
  Checks per model: ping latency/TTFT, tool call, coding, refusal-safe, invented.
  Each result carries `simulated: true|false` so mock results are never passed off as real.
- `GET /composio/tools?query=gmail` — Composio tool search via `backend.composio.dev`
- `POST /composio/execute` — `{ "tool": "SLUG", "arguments": {} }`,
  only when the slug is in `COMPOSIO_ALLOWLIST`

## Env

Copy `.env.example`. Keys live in env only, never in code or git.

- `PORT` — default 8787
- `COMPOSIO_API_KEY` — optional, enables Composio proxy
- `COMPOSIO_ALLOWLIST` — comma-separated tool slugs allowed for execute
- `BENCH_ROUTES` — JSON array of real OpenAI-compatible routes:
  `[{"id":"my-route","baseUrl":"https://example.com/v1","model":"model-id","apiKeyEnv":"MY_ROUTE_KEY"}]`
  The key itself goes in the env var named by `apiKeyEnv`.

## termux-code plug-in

Point a provider at this service as an OpenAI-compatible base URL:

```
baseUrl: http://127.0.0.1:8787/v1   (or your deployed URL + /v1)
model:   mock-bench                  (or a BENCH_ROUTES id)
```

Bench first with `POST /bench`, seat only routes that pass tool + coding +
invented checks with acceptable latency. Mock is for wiring tests only.

## Deploy

- Node: any host that runs `npm start` with `PORT` set (Render, Fly, VPS, Termux).
- Cloudflare Workers: `src/worker.mjs` is the fetch entry.
  Set secrets with `wrangler secret put COMPOSIO_API_KEY`, vars for the rest.
  Note: benching long routes inside Workers is subject to Workers time limits.

## Safety

No keys in repo. Composio execute is allowlist-only and off by default.
No cap evasion, no rotation. Simulated results are labelled simulated.

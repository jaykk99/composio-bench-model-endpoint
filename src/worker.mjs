import { handle } from "./core.mjs";
// Cloudflare Workers entry: wrangler deploy with main = src/worker.mjs
export default {
  async fetch(req, env) {
    const body = req.method === "POST" ? await req.json().catch(() => null) : null;
    const out = await handle({ method: req.method, url: req.url, body }, env);
    return new Response(out.body, { status: out.status, headers: out.headers });
  },
};

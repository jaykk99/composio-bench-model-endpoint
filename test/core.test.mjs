import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "../src/core.mjs";

test("health and models", async () => {
  const h = await handle({ method: "GET", url: "/health" }, {});
  assert.equal(h.status, 200);
  assert.match(h.body, /mock-bench/);
  const m = await handle({ method: "GET", url: "/v1/models" }, {});
  assert.equal(JSON.parse(m.body).data[0].id, "mock-bench");
});

test("chat completions mock labelled simulated", async () => {
  const out = await handle({ method: "POST", url: "/v1/chat/completions", body: { model: "mock-bench", messages: [{ role: "user", content: "Reply exactly: PONG" }] } }, {});
  const data = JSON.parse(out.body);
  assert.equal(data.choices[0].message.content, "PONG");
  assert.equal(data.bench.simulated, true);
});

test("stream chat", async () => {
  const out = await handle({ method: "POST", url: "/v1/chat/completions", body: { stream: true, messages: [{ role: "user", content: "hi" }] } }, {});
  assert.match(out.body, /\[DONE\]/);
});

test("bench mock passes all checks", async () => {
  const out = await handle({ method: "POST", url: "/bench", body: {} }, {});
  const data = JSON.parse(out.body);
  assert.equal(data.results[0].passed, data.results[0].total);
  assert.equal(data.results[0].simulated, true);
});

test("composio without key is 503, execute without allowlist 403", async () => {
  assert.equal((await handle({ method: "GET", url: "/composio/tools" }, {})).status, 503);
  assert.equal((await handle({ method: "POST", url: "/composio/execute", body: { tool: "X" } }, { COMPOSIO_API_KEY: "test" })).status, 403);
});

test("composio proxy uses backend host and env key header", async () => {
  let seen;
  const fake = async (url, init) => { seen = { url, init }; return { status: 200, ok: true, json: async () => ({ items: [] }) }; };
  const out = await handle({ method: "GET", url: "/composio/tools?query=gmail" }, { COMPOSIO_API_KEY: "secret-test" }, fake);
  assert.equal(out.status, 200);
  assert.match(seen.url, /^https:\/\/backend\.composio\.dev\//);
  assert.equal(seen.init.headers["x-api-key"], "secret-test");
});

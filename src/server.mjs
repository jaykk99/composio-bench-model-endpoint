import { createServer } from "node:http";
import { handle } from "./core.mjs";

const port = Number(process.env.PORT || 8787);
createServer(async (req, res) => {
  let raw = "";
  for await (const c of req) raw += c;
  let body = null;
  try { body = raw ? JSON.parse(raw) : null; } catch { res.writeHead(400, {"content-type":"application/json"}); return res.end(JSON.stringify({error:"invalid JSON"})); }
  const out = await handle({ method: req.method, url: req.url, body });
  res.writeHead(out.status, out.headers);
  res.end(out.body);
}).listen(port, () => console.log(`composio-bench-model-endpoint on http://127.0.0.1:${port}`));

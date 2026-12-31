import { handle } from "./core.mjs";
const out = await handle({ method: "POST", url: "/bench", body: {} });
console.log(out.body);

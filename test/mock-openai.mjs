// Local stand-in for an OpenAI-compatible Chat Completions endpoint, to test the openai-compatible provider
// and run the whole pipeline without a key or spend. It reproduces the quirks real hosts showed: usage only
// in the last streamed chunk, reasoning in `reasoning_content`, a cut-off app reported as "stop", a reply
// that spends everything on reasoning, rate limits, refusals, and events split across network reads.
//   import { startMockOpenAI } from "./mock-openai.mjs"   (tests)
//   node test/mock-openai.mjs [port]                        (manual runs; default port 8788)
import http from "node:http";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ref = fs.readFileSync(new URL("../fixtures/reference.html", import.meta.url), "utf8");
const gen = fs.readFileSync(new URL("../fixtures/generic.html", import.meta.url), "utf8");
const REVIEW = (() => {
  const d = (s) => ({ score: s, evidence: "Mock evidence." });
  return { brand_fidelity: d(4), visual_craft: d(4), copy_voice: d(5), ux_completeness: d(4), code_quality: d(4), directed_design: d(3), overall: 7, ai_tells: ["Mock tell"], brand_violations: [], best_detail: "Clear balances.", worst_detail: "Dense form." };
})();

function images(body) {
  return body.messages.flatMap((m) => (Array.isArray(m.content) ? m.content : [])).filter((p) => p.type === "image_url");
}

// The reply for one request: { content, reasoning, finish, usage }.
function reply(body) {
  const schema = body.response_format?.json_schema?.schema;
  if (schema?.properties?.winner) {
    // Prefer the submission whose desktop screenshot is smaller, so both orders agree and the three
    // calibration fixtures rank as they should (reference < almost right < generic in file size).
    const img = images(body);
    const w = img[0].image_url.url.length <= img[2].image_url.url.length ? "1" : "2";
    return { content: JSON.stringify({ winner: w, strength: "clear", deciding_factor: "visual", evidence: "Mock evidence." }), reasoning: "Comparing.", finish: "stop", usage: { prompt_tokens: 7000, completion_tokens: 900, completion_tokens_details: { reasoning_tokens: 600 } } };
  }
  if (schema) return { content: JSON.stringify(REVIEW), reasoning: "Scoring.", finish: "stop", usage: { prompt_tokens: 14000, completion_tokens: 2500, completion_tokens_details: { reasoning_tokens: 1500 } } };
  if (body.model === "mock.truncated") {
    const cut = ref.slice(0, ref.indexOf("<script") + 400);
    return { content: cut, reasoning: "", finish: "stop", usage: { prompt_tokens: 2350, completion_tokens: 6800 } };
  }
  if (body.model === "mock.reasoning-only") return { content: "", reasoning: "Thinking at length.", finish: "length", usage: { prompt_tokens: 2350, completion_tokens: body.max_completion_tokens ?? 1000, completion_tokens_details: { reasoning_tokens: body.max_completion_tokens ?? 1000 } } };
  const html = body.model.includes("generic") ? gen : ref;
  return { content: "Here is the app:\n```html\n" + html + "\n```", reasoning: `Planning the ${body.reasoning_effort ?? "default"} build.`, finish: "stop", usage: { prompt_tokens: 2350, completion_tokens: 15000, completion_tokens_details: { reasoning_tokens: 9000 } } };
}

function chunksOf(r, model) {
  const base = { id: "chatcmpl-mock", object: "chat.completion.chunk", model };
  const out = [{ ...base, choices: [{ index: 0, delta: { role: "assistant" } }] }];
  if (r.reasoning) out.push({ ...base, choices: [{ index: 0, delta: { reasoning_content: r.reasoning } }] });
  for (let k = 0; k < r.content.length; k += 4000) out.push({ ...base, choices: [{ index: 0, delta: { content: r.content.slice(k, k + 4000) } }] });
  out.push({ ...base, choices: [{ index: 0, delta: {}, finish_reason: r.finish }] });
  out.push({ ...base, choices: [], usage: r.usage });
  return out;
}

export function startMockOpenAI({ port = 0 } = {}) {
  const seen = [];
  const limited = new Set();
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      const json = (code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
      if (req.method !== "POST" || !req.url.endsWith("/chat/completions")) return json(404, { error: { message: "not found" } });
      const body = JSON.parse(raw);
      seen.push({ model: body.model, stream: !!body.stream, reasoning_effort: body.reasoning_effort, max_completion_tokens: body.max_completion_tokens, response_format: !!body.response_format, images: images(body).length, auth: req.headers.authorization ? "bearer" : null, token: (req.headers.authorization || "").replace(/^Bearer /, ""), xh: Object.fromEntries(Object.entries(req.headers).filter(([k]) => k.startsWith("x-"))) });
      if (body.model === "mock.rate-limit-once" && !limited.has(body.model)) { limited.add(body.model); return json(429, { error: { message: "Too many requests" } }); }
      if (body.model === "mock.forbidden") return json(403, { error: { message: "mock.forbidden is not available for this account on Acme Cloud" } });
      if (body.model === "mock.leaky") return json(400, { error: { message: `Model mock.leaky not found in us-east-9 for account 123456789012 at ${req.headers.host}` } });
      const r = reply(body);
      if (!body.stream) {
        return json(200, { id: "chatcmpl-mock", object: "chat.completion", model: body.model, choices: [{ index: 0, message: { role: "assistant", content: r.content, ...(r.reasoning ? { reasoning_content: r.reasoning } : {}) }, finish_reason: r.finish }], usage: r.usage });
      }
      res.writeHead(200, { "content-type": "text/event-stream" });
      let chunks = chunksOf(r, body.model);
      if (body.model === "mock.no-usage") chunks = chunks.filter((c) => !c.usage); // host that never sends usage
      if (body.model === "mock.dropped") chunks = chunks.filter((c) => !c.usage && !c.choices?.[0]?.finish_reason).slice(0, 3); // connection lost mid-stream
      const events = chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).concat(body.model === "mock.dropped" ? [] : ["data: [DONE]\n\n"]);
      if (body.model === "mock.split") {
        // Every event in two writes, split mid-line, with a pause so the reads arrive separately.
        for (const e of events) {
          const h = Math.floor(e.length / 2);
          res.write(e.slice(0, h)); await new Promise((ok) => setTimeout(ok, 3));
          res.write(e.slice(h)); await new Promise((ok) => setTimeout(ok, 3));
        }
      } else res.write(events.join("")); // several events in one write
      res.end();
    });
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => {
    const p = server.address().port;
    ok({ url: `http://127.0.0.1:${p}/v1`, port: p, seen, close: () => new Promise((done) => server.close(done)) });
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const m = await startMockOpenAI({ port: Number(process.argv[2] || 8788) });
  console.log(`mock openai-compatible api on ${m.url}`);
}

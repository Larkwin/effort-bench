// Any endpoint that speaks OpenAI Chat Completions with a bearer key. Which endpoints, and which keys, come
// from the local route table (src/routes.mjs). The client exposes the same surface the harness uses on the
// Anthropic SDK (messages.stream(...) with .finalMessage(), and messages.create(...)), translating requests
// and replies in openai-translate.mjs, so generation, judging and the report don't change.
import { toChatRequest, fromChatResponse, createStreamState, applyChunk, finishStream } from "./openai-translate.mjs";
import { execSync } from "node:child_process";
import { scrubber } from "../routes.mjs";

// Long timeout: a high-effort generation can stream for most of an hour.
const TIMEOUT_MS = 70 * 60 * 1000;

export class RouteError extends Error {
  constructor(message, { status = null, headers = null } = {}) {
    super(message);
    this.name = "RouteError";
    this.status = status;
    this.headers = headers;
  }
}

// A route can get its key from a command (key_command in the local route table), for endpoints whose
// tokens expire within the hour. The output is cached and fetched again after KEY_TTL_MS.
const KEY_TTL_MS = 45 * 60 * 1000;
const commandKeys = new Map();
function commandKey(cmd) {
  const hit = commandKeys.get(cmd);
  if (hit && Date.now() - hit.at < KEY_TTL_MS) return hit.key;
  let key;
  try { key = execSync(cmd, { encoding: "utf8", timeout: 30000, stdio: ["ignore", "pipe", "pipe"] }).trim(); }
  catch (err) { throw new RouteError(`key_command failed (${err.status ?? err.code ?? "error"}); run it yourself to see why.`, { status: 401 }); }
  if (!key) throw new RouteError("key_command printed nothing.", { status: 401 });
  // Anything but one printable token (e.g. a warning line before the key) is refused, and never echoed:
  // an invalid header value would otherwise carry the key into error text.
  if (!/^[\x21-\x7e]+$/.test(key)) throw new RouteError("key_command printed more than a single-line key; make it print only the key.", { status: 401 });
  commandKeys.set(cmd, { key, at: Date.now() });
  return key;
}

// Server-sent events: yields each `data:` payload, however the bytes were split across reads.
async function* sseData(body) {
  const dec = new TextDecoder();
  let buf = "";
  for await (const part of body) {
    buf += dec.decode(part, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, "");
      buf = buf.slice(i + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
  if (buf.startsWith("data:")) yield buf.slice(5).trim();
}

function makeClient(model) {
  const route = model.route;
  const base = scrubber({ routes: { r: { base_url: route.baseUrl } }, scrub: route.scrub || [] });
  // The route's own model ID can name the host; error text uses the canonical name instead.
  const scrub = (text) => base(route.id && route.id !== model.id ? String(text ?? "").split(route.id).join(model.id) : text);
  const url = `${route.baseUrl}/chat/completions`;
  const keep = (msg, raw) => Object.defineProperty(msg, "raw", { value: raw, enumerable: false });

  async function post(body) {
    let res;
    // Outside the try: a failing key_command is its own error (401), not a connection error.
    const key = route.keyCommand ? commandKey(route.keyCommand) : process.env[route.keyEnv] ?? "";
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { ...(route.headers || {}), "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      throw new RouteError(scrub(`Connection error: ${[err.cause?.code, err.cause?.message || err.message].filter(Boolean).join(" ")}`));
    }
    if (!res.ok) {
      const text = await res.text();
      let detail = text;
      try { const j = JSON.parse(text); detail = j.error?.message || j.message || j.Message || text; } catch {}
      throw new RouteError(scrub(`${res.status} ${detail}`).slice(0, 500), { status: res.status, headers: res.headers });
    }
    return res;
  }

  return {
    messages: {
      async create(params) {
        const res = await post(toChatRequest(params, model, { stream: false }));
        let json;
        try { json = await res.json(); } catch (err) { throw new RouteError(scrub(`unreadable reply: ${err.message}`)); }
        return keep(fromChatResponse(json, model), json);
      },
      stream(params) {
        const state = createStreamState();
        const first = [], last = [];
        let count = 0, finished = false;
        async function* run() {
          const res = await post(toChatRequest(params, model, { stream: true }));
          try {
            for await (const data of sseData(res.body)) {
              if (!data || data === "[DONE]") continue;
              let chunk;
              try { chunk = JSON.parse(data); } catch { continue; }
              if (chunk.error) throw new RouteError(scrub(`stream error: ${chunk.error.message || JSON.stringify(chunk.error)}`).slice(0, 500), { status: Number(chunk.error.code) || null });
              count++;
              if (first.length < 3) first.push(chunk);
              last.push(chunk); if (last.length > 3) last.shift();
              yield* applyChunk(state, chunk);
            }
          } catch (err) {
            throw err instanceof RouteError ? err : new RouteError(scrub(`stream failed: ${err.message}`));
          }
          // No finish reason means the connection dropped mid-reply: a host fault to retry, not a result.
          if (!state.finish) throw new RouteError(scrub("stream ended before the reply finished"));
          finished = true;
        }
        const gen = run();
        return {
          [Symbol.asyncIterator]: () => gen,
          async finalMessage() {
            while (!finished) { if ((await gen.next()).done) break; }
            return keep(finishStream(state, model), { chunks: count, first, last });
          },
        };
      },
    },
  };
}

export default {
  name: "openai-compatible",
  envKey: null, // per route: route.keyEnv
  // Effort names most of these endpoints accept; a model's config entry maps or removes levels.
  efforts: ["low", "medium", "high", "xhigh", "max"],
  supports: { streaming: true, batch: false, images: true, jsonSchema: true, thinkingSummary: false, thinkingTokens: true },
  client: (model) => makeClient(model),
};

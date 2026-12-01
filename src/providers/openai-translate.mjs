// Translation between the harness's internal format (Anthropic Messages requests and replies) and OpenAI
// Chat Completions, so generation, judging and the report don't need to know which kind of endpoint served
// a model. Pure functions; the HTTP client is in openai-compatible.mjs.

// ---- requests ------------------------------------------------------------------------------------------

function partOf(block) {
  if (block.type === "text") return { type: "text", text: block.text };
  if (block.type === "image" && block.source?.type === "base64") return { type: "image_url", image_url: { url: `data:${block.source.media_type};base64,${block.source.data}` } };
  if (block.type === "image" && block.source?.type === "url") return { type: "image_url", image_url: { url: block.source.url } };
  throw new Error(`Content block "${block.type}" can't be sent to an openai-compatible endpoint.`);
}

const contentOf = (content) => (typeof content === "string" ? content : content.map(partOf));
const systemText = (system) => (typeof system === "string" ? system : system.map((b) => b.text).join("\n\n"));

export function toChatRequest(params, model, { stream = false } = {}) {
  const route = model.route || {};
  const body = { ...(route.extra || {}), model: route.id || params.model };
  body.messages = [
    ...(params.system ? [{ role: "system", content: systemText(params.system) }] : []),
    ...params.messages.map((m) => ({ role: m.role, content: contentOf(m.content) })),
  ];
  body.max_completion_tokens = params.max_tokens;
  const effort = params.output_config?.effort;
  if (effort) body.reasoning_effort = effort;
  const format = params.output_config?.format;
  if (format?.type === "json_schema") body.response_format = { type: "json_schema", json_schema: { name: "output", strict: true, schema: format.schema } };
  if (stream) { body.stream = true; body.stream_options = { include_usage: true }; }
  return body;
}

// ---- replies -------------------------------------------------------------------------------------------

const FINISH = { stop: "end_turn", length: "max_tokens", content_filter: "refusal" };
export const mapFinish = (reason) => (reason == null ? null : FINISH[reason] ?? reason);

// A host that doesn't report a count gets null, never 0. Hosts differ on whether completion_tokens includes
// reasoning: when the reported total shows it was counted separately (total = prompt + completion +
// reasoning), it's added back, so output_tokens always means everything the model generated (and was billed for).
export function mapUsage(u) {
  if (!u) return null;
  const input = u.prompt_tokens ?? u.input_tokens ?? null;
  const completion = u.completion_tokens ?? u.output_tokens ?? null;
  const reasoning = u.completion_tokens_details?.reasoning_tokens ?? u.output_tokens_details?.reasoning_tokens ?? null;
  const separate = reasoning > 0 && input != null && completion != null && u.total_tokens === input + completion + reasoning;
  return {
    input_tokens: input,
    output_tokens: separate ? completion + reasoning : completion,
    output_tokens_details: { thinking_tokens: reasoning },
  };
}

// Some hosts return a model's reasoning inline, as <reasoning>…</reasoning> before the answer.
export function splitInlineReasoning(text) {
  const parts = [];
  const rest = String(text ?? "").replace(/<reasoning>([\s\S]*?)<\/reasoning>\s*/gi, (_, r) => { parts.push(r.trim()); return ""; });
  return { reasoning: parts.join("\n\n"), text: rest };
}

const reasoningOf = (o) => (typeof o?.reasoning_content === "string" ? o.reasoning_content : typeof o?.reasoning === "string" ? o.reasoning : "");

function buildMessage({ id, text, reasoning, finish, usage }, model) {
  const inline = splitInlineReasoning(text);
  const thinking = [reasoning, inline.reasoning].filter(Boolean).join("\n\n");
  const content = [];
  if (thinking) content.push({ type: "thinking", thinking });
  if (inline.text) content.push({ type: "text", text: inline.text });
  // The host's response id is left out: its format can identify the host.
  return { id: null, type: "message", role: "assistant", model: model.id, content, stop_reason: mapFinish(finish), stop_sequence: null, usage: mapUsage(usage) };
}

export function fromChatResponse(json, model) {
  const choice = json.choices?.[0] || {};
  const msg = choice.message || {};
  return buildMessage({ id: json.id, text: msg.content ?? "", reasoning: reasoningOf(msg), finish: choice.finish_reason, usage: json.usage }, model);
}

// ---- streams -------------------------------------------------------------------------------------------
// Events mirror the Anthropic stream closely enough for the harness's timing code: content_block_start when
// the first reasoning or text arrives, a text_delta per text chunk, and message_delta once usage is known.

export const createStreamState = () => ({ id: null, text: "", reasoning: "", started: false, finish: null, usage: null });

export function applyChunk(state, chunk) {
  const events = [];
  if (chunk.id && !state.id) state.id = chunk.id;
  const choice = chunk.choices?.[0];
  const delta = choice?.delta || {};
  const r = reasoningOf(delta);
  const start = () => { if (!state.started) { state.started = true; events.push({ type: "content_block_start", index: 0 }); } };
  if (r) { start(); state.reasoning += r; }
  if (typeof delta.content === "string" && delta.content) {
    start();
    state.text += delta.content;
    events.push({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: delta.content } });
  }
  if (choice?.finish_reason) state.finish = choice.finish_reason;
  if (chunk.usage) {
    state.usage = chunk.usage;
    events.push({ type: "message_delta", delta: { stop_reason: mapFinish(state.finish) }, usage: mapUsage(chunk.usage) });
  }
  return events;
}

export const finishStream = (state, model) => buildMessage(state, model);

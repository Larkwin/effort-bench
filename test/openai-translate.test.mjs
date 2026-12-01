import { test } from "node:test";
import assert from "node:assert/strict";
import { toChatRequest, fromChatResponse, createStreamState, applyChunk, finishStream, splitInlineReasoning, mapFinish, mapUsage } from "../src/providers/openai-translate.mjs";

const model = { id: "gpt-x", route: { kind: "openai-compatible", id: "vendor.gpt-x", extra: { foo: 1 } } };
const X = { type: "object", properties: { a: { type: "string" } }, required: ["a"], additionalProperties: false };
const usage = { prompt_tokens: 10, completion_tokens: 50, completion_tokens_details: { reasoning_tokens: 30 } };

test("request translation", () => {
  const body = toChatRequest({
    model: "gpt-x", max_tokens: 1000, system: "S",
    messages: [{ role: "user", content: [{ type: "text", text: "hi" }, { type: "image", source: { type: "base64", media_type: "image/jpeg", data: "AAA" } }] }],
    output_config: { effort: "high", format: { type: "json_schema", schema: X } },
    thinking: { type: "adaptive" },
  }, model, { stream: false });
  assert.equal(body.model, "vendor.gpt-x");
  assert.equal(body.max_completion_tokens, 1000);
  assert.ok(!("max_tokens" in body));
  assert.ok(!("thinking" in body));
  assert.deepEqual(body.messages[0], { role: "system", content: "S" });
  assert.deepEqual(body.messages[1], { role: "user", content: [{ type: "text", text: "hi" }, { type: "image_url", image_url: { url: "data:image/jpeg;base64,AAA" } }] });
  assert.equal(body.reasoning_effort, "high");
  assert.deepEqual(body.response_format, { type: "json_schema", json_schema: { name: "output", strict: true, schema: X } });
  assert.equal(body.foo, 1);
  assert.ok(!("stream" in body));
});

test("effort omitted", () => {
  const body = toChatRequest({ model: "gpt-x", max_tokens: 10, messages: [{ role: "user", content: "hi" }] }, model, { stream: false });
  assert.ok(!("reasoning_effort" in body));
  assert.deepEqual(body.messages, [{ role: "user", content: "hi" }]);
});

test("stream options", () => {
  const body = toChatRequest({ model: "gpt-x", max_tokens: 10, messages: [{ role: "user", content: "hi" }] }, model, { stream: true });
  assert.equal(body.stream, true);
  assert.deepEqual(body.stream_options, { include_usage: true });
});

test("reply translation", () => {
  const msg = fromChatResponse({ choices: [{ message: { content: "<html>…</html>", reasoning_content: "R" }, finish_reason: "stop" }], usage }, model);
  assert.deepEqual(msg.content, [{ type: "thinking", thinking: "R" }, { type: "text", text: "<html>…</html>" }]);
  assert.equal(msg.stop_reason, "end_turn");
  assert.deepEqual(msg.usage, { input_tokens: 10, output_tokens: 50, output_tokens_details: { thinking_tokens: 30 } });
  assert.equal(msg.model, "gpt-x");
  assert.equal(msg.type, "message");
  assert.equal(msg.role, "assistant");
});

test("reasoning field variants", () => {
  const a = fromChatResponse({ choices: [{ message: { content: "x", reasoning: "R" }, finish_reason: "stop" }], usage }, model);
  assert.deepEqual(a.content[0], { type: "thinking", thinking: "R" });
  const b = fromChatResponse({ choices: [{ message: { content: "<reasoning>R</reasoning>\n<!doctype html><html></html>" }, finish_reason: "stop" }], usage }, model);
  assert.deepEqual(b.content[0], { type: "thinking", thinking: "R" });
  assert.ok(b.content[1].text.startsWith("<!doctype"));
  assert.deepEqual(splitInlineReasoning("plain"), { reasoning: "", text: "plain" });
});

test("no reasoning count", () => {
  assert.deepEqual(mapUsage({ prompt_tokens: 1, completion_tokens: 2 }), { input_tokens: 1, output_tokens: 2, output_tokens_details: { thinking_tokens: null } });
  assert.equal(mapUsage(undefined), null);
});

test("finish mapping", () => {
  assert.equal(mapFinish("stop"), "end_turn");
  assert.equal(mapFinish("length"), "max_tokens");
  assert.equal(mapFinish("content_filter"), "refusal");
  assert.equal(mapFinish("tool_calls"), "tool_calls");
});

const chunks = [
  { choices: [{ delta: { role: "assistant" } }] },
  { choices: [{ delta: { reasoning_content: "R" } }] },
  { choices: [{ delta: { content: "<ht" } }] },
  { choices: [{ delta: { content: "ml>" }, finish_reason: "stop" }] },
  { choices: [], usage },
];

test("stream: usage only in last chunk", () => {
  const st = createStreamState();
  const events = chunks.flatMap((c) => applyChunk(st, c));
  assert.deepEqual(events.map((e) => e.type), ["content_block_start", "content_block_delta", "content_block_delta", "message_delta"]);
  assert.deepEqual(events.filter((e) => e.type === "content_block_delta").map((e) => e.delta), [{ type: "text_delta", text: "<ht" }, { type: "text_delta", text: "ml>" }]);
  assert.deepEqual(events.at(-1).usage, { input_tokens: 10, output_tokens: 50, output_tokens_details: { thinking_tokens: 30 } });
  const msg = finishStream(st, model);
  assert.deepEqual(msg.content, [{ type: "thinking", thinking: "R" }, { type: "text", text: "<html>" }]);
  assert.equal(msg.stop_reason, "end_turn");
  assert.equal(msg.usage.output_tokens, 50);
  assert.equal(msg.model, "gpt-x");
});

test("stream without usage", () => {
  const st = createStreamState();
  chunks.slice(0, -1).forEach((c) => applyChunk(st, c));
  assert.equal(finishStream(st, model).usage, null);
});

test("reasoning-only reply", () => {
  const msg = fromChatResponse({ choices: [{ message: { content: "", reasoning_content: "long thoughts" }, finish_reason: "length" }], usage }, model);
  assert.equal(msg.stop_reason, "max_tokens");
  assert.ok(!msg.content.some((b) => b.type === "text" && /<html/i.test(b.text)));
});

test("reasoning reported outside completion_tokens is added back to output", () => {
  // Some hosts count reasoning separately: total = prompt + completion + reasoning.
  assert.deepEqual(mapUsage({ prompt_tokens: 47, completion_tokens: 7, completion_tokens_details: { reasoning_tokens: 191 }, total_tokens: 245 }),
    { input_tokens: 47, output_tokens: 198, output_tokens_details: { thinking_tokens: 191 } });
  // Others include it: total = prompt + completion.
  assert.deepEqual(mapUsage({ prompt_tokens: 10, completion_tokens: 50, completion_tokens_details: { reasoning_tokens: 30 }, total_tokens: 60 }),
    { input_tokens: 10, output_tokens: 50, output_tokens_details: { thinking_tokens: 30 } });
});

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startMockOpenAI } from "./mock-openai.mjs";
import { providerFor, providerName, routeProblem } from "../src/providers/index.mjs";

let mock;
before(async () => { mock = await startMockOpenAI(); process.env.MOCK_ROUTE_KEY = "test"; });
after(() => mock.close());

const model = (id, extra = {}) => ({ id: `canon-${id}`, route: { kind: "openai-compatible", name: "mock", baseUrl: mock.url, keyEnv: "MOCK_ROUTE_KEY", id, extra: {}, scrub: ["Acme Cloud"], ...extra } });
const params = { max_tokens: 2000, messages: [{ role: "user", content: "Build the app." }], output_config: { effort: "low" } };
const api = (m) => providerFor(m).client(m);

async function drain(stream) {
  const events = [];
  for await (const e of stream) events.push(e);
  return { events, msg: await stream.finalMessage() };
}

test("stream end to end", async () => {
  const m = model("mock.gpt");
  assert.equal(providerName(m), "openai-compatible");
  const { events, msg } = await drain(api(m).messages.stream(params));
  assert.equal(events[0].type, "content_block_start");
  assert.ok(events.some((e) => e.type === "content_block_delta" && e.delta.type === "text_delta"));
  const text = msg.content.find((b) => b.type === "text").text;
  assert.match(text, /<\/html>/);
  assert.ok(msg.usage.input_tokens > 0);
  assert.equal(msg.usage.output_tokens_details.thinking_tokens, 9000);
  assert.equal(msg.model, "canon-mock.gpt");
  assert.ok(!("raw" in JSON.parse(JSON.stringify(msg))));
  assert.ok(msg.raw);
  assert.equal(mock.seen.at(-1).reasoning_effort, "low");
  assert.equal(mock.seen.at(-1).auth, "bearer");
});

test("split SSE", async () => {
  const whole = await drain(api(model("mock.gpt")).messages.stream(params));
  const split = await drain(api(model("mock.split")).messages.stream(params));
  const t = (r) => r.msg.content.find((b) => b.type === "text").text;
  assert.equal(t(split), t(whole));
  assert.equal(split.events.filter((e) => e.type === "content_block_delta").length, whole.events.filter((e) => e.type === "content_block_delta").length);
  assert.equal(split.events.filter((e) => e.type === "message_delta").length, 1);
});

test("finalMessage without iterating", async () => {
  const msg = await api(model("mock.gpt")).messages.stream(params).finalMessage();
  assert.match(msg.content.find((b) => b.type === "text").text, /<\/html>/);
});

test("create", async () => {
  const msg = await api(model("mock.gpt")).messages.create(params);
  assert.equal(msg.stop_reason, "end_turn");
  assert.equal(msg.content[0].type, "thinking");
  assert.match(msg.content[1].text, /<\/html>/);
  assert.equal(mock.seen.at(-1).stream, false);
  assert.ok(msg.raw.choices);
});

test("errors carry status", async () => {
  const m = model("mock.rate-limit-once");
  await assert.rejects(api(m).messages.create(params), (err) => err.status === 429);
  const msg = await api(m).messages.create(params);
  assert.equal(msg.stop_reason, "end_turn");
});

test("scrubbed error", async () => {
  await assert.rejects(api(model("mock.forbidden")).messages.stream(params).finalMessage(), (err) => {
    assert.equal(err.status, 403);
    assert.match(err.message, /\[host\]/);
    assert.doesNotMatch(err.message, /Acme/);
    return true;
  });
});

test("error text loses route ids, regions, account numbers and the host", async () => {
  const m = { id: "leaky", route: { kind: "openai-compatible", name: "mock", baseUrl: mock.url, keyEnv: "MOCK_ROUTE_KEY", id: "mock.leaky", extra: {}, scrub: [] } };
  await assert.rejects(api(m).messages.create(params), (err) => {
    assert.equal(err.status, 400);
    for (const leak of [/mock\.leaky/, /us-east-9/, /123456789012/, /127\.0\.0\.1/]) assert.doesNotMatch(err.message, leak);
    assert.match(err.message, /leaky/);
    return true;
  });
});

test("a stream that ends without a finish reason is an error, not a result", async () => {
  await assert.rejects(api(model("mock.dropped")).messages.stream(params).finalMessage(), (err) => err.status === null && /ended/i.test(err.message));
});

test("replies don't carry the host's response id", async () => {
  assert.equal((await api(model("mock.gpt")).messages.create(params)).id, null);
  assert.equal((await api(model("mock.gpt")).messages.stream(params).finalMessage()).id, null);
});

test("a key_command route sends the command's output as the key", async () => {
  const m = model("mock.gpt", { keyEnv: undefined, keyCommand: "echo cmd-token" });
  assert.equal(routeProblem(m), null);
  await api(m).messages.create(params);
  assert.equal(mock.seen.at(-1).token, "cmd-token");
});

test("a route's extra headers are sent with every request", async () => {
  await api(model("mock.gpt", { headers: { "X-Test-Tier": "flex" } })).messages.stream(params).finalMessage();
  assert.equal(mock.seen.at(-1).xh["x-test-tier"], "flex");
});

test("a key_command printing more than a key is refused without echoing it", async () => {
  const before = mock.seen.length;
  const m = model("mock.gpt", { keyEnv: undefined, keyCommand: "printf 'warning: something\\nSECRET-TOKEN-123'" });
  await assert.rejects(api(m).messages.create(params), (err) => {
    assert.equal(err.status, 401);
    assert.doesNotMatch(err.message, /SECRET|warning/);
    return true;
  });
  assert.equal(mock.seen.length, before);
});

test("routeProblem", () => {
  delete process.env.UNSET_ROUTE_KEY;
  assert.match(routeProblem(model("mock.gpt", { keyEnv: "UNSET_ROUTE_KEY" })), /UNSET_ROUTE_KEY/);
  assert.equal(routeProblem(model("mock.gpt")), null);
  assert.match(routeProblem({ id: "x", route: { kind: "unknown", problem: 'Unknown route "nope" for x' } }), /Unknown route/);
});

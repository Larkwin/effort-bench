import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadRoutes, routeFor, scrubber } from "../src/routes.mjs";
import { withRoute } from "../src/config.mjs";

const FIXTURE = fileURLToPath(new URL("./fixtures/routes.test.yaml", import.meta.url));
const table = loadRoutes(FIXTURE);

test("a model with no entry uses the built-in anthropic route", () => {
  const r = routeFor("claude-opus-5-5", loadRoutes("/nonexistent/routes.yaml"));
  assert.equal(r.kind, "anthropic");
  assert.equal(r.name, "anthropic");
  assert.equal(r.keyEnv, "ANTHROPIC_API_KEY");
  assert.equal(r.id, "claude-opus-5-5");
  assert.equal(r.baseUrl, null);
});

test("a mapped model resolves to its route, id and overrides", () => {
  const r = routeFor("gpt-x", table);
  assert.equal(r.kind, "openai-compatible");
  assert.equal(r.name, "host-a");
  assert.equal(r.baseUrl, "http://127.0.0.1:8788/v1");
  assert.equal(r.keyEnv, "TEST_ROUTE_KEY");
  assert.equal(r.id, "vendor.gpt-x");
  assert.equal(r.maxTokens, 9000);
  assert.deepEqual(r.extra, { foo: 1 });
  assert.deepEqual(r.price, { input: 1, output: 2 });
});

test("a model naming an unknown route is an error", () => {
  assert.throws(() => routeFor("gpt-y", table), /Unknown route "nope" for gpt-y/);
});

test("the scrubber replaces route hosts and listed terms", () => {
  assert.equal(scrubber(table)("failed on 127.0.0.1:8788 via Acme Cloud"), "failed on [host] via [host]");
});

test("a non-Claude model with no route entry is a problem, not an Anthropic call", () => {
  const empty = loadRoutes("/nonexistent/routes.yaml");
  assert.match(withRoute({ id: "gpt-z" }, empty).route.problem, /No route for gpt-z/);
  assert.equal(withRoute({ id: "claude-x" }, empty).route.problem, undefined);
  assert.equal(withRoute({ id: "claude-x" }, empty).route.kind, "anthropic");
});

test("BENCH_ROUTES naming a missing file is an error", () => {
  const before = process.env.BENCH_ROUTES;
  process.env.BENCH_ROUTES = "/nonexistent/routes.yaml";
  try { assert.throws(() => loadRoutes(), /BENCH_ROUTES/); }
  finally { if (before === undefined) delete process.env.BENCH_ROUTES; else process.env.BENCH_ROUTES = before; }
});

test("a route can get its key from a command, and carry a spending cap", () => {
  const t = { ...table, models: { ...table.models, "gpt-b": { route: "host-b", id: "vendor.gpt-b" } } };
  const r = routeFor("gpt-b", t);
  assert.equal(r.keyCommand, "echo from-command");
  assert.equal(r.budgetUsd, 2.5);
  assert.equal(routeFor("gpt-x", t).budgetUsd, null);
  assert.deepEqual(r.headers, { "X-Test-Tier": "flex" });
  assert.deepEqual(routeFor("gpt-x", t).headers, {});
});

test("an openai-compatible route with no key setting is a problem, never the Anthropic key", () => {
  const t = { routes: { bare: { kind: "openai-compatible", base_url: "http://127.0.0.1:1/v1" } }, models: { "x-model": { route: "bare", id: "x" } }, scrub: [] };
  const m = withRoute({ id: "x-model" }, t);
  assert.notEqual(m.route.keyEnv, "ANTHROPIC_API_KEY");
  assert.match(m.route.problem, /key_env or key_command/);
});

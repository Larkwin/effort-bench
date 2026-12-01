import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spendByRoute } from "../src/spend.mjs";

let dir;
const write = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); };
before(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "spend-"));
  write(path.join(dir, "runs/v-a__low__r01/meta.json"), { model: "v-a", cost_usd: 1.5 });
  write(path.join(dir, "runs/v-a__low__r01/judge.json"), { judge_model: "claude-j", passes: [{ cost_usd: 0.25 }] });
  write(path.join(dir, "runs/a__low__r01/meta.json"), { model: "claude-a", cost_usd: 2 });
  write(path.join(dir, "runs/g-a__low__r01/meta.json"), { model: "g-a", cost_usd: null }); // host didn't report usage
  write(path.join(dir, "pairwise/v-a-medium.json"), { judge_model: "v-a", judgments: [{ cost_usd: 0.1 }, { cost_usd: 0.2 }, { mode: "forfeit", cost_usd: 0 }] });
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

test("spend is grouped by the route that served each call", () => {
  const route = (name) => ({ name });
  const cfg = {
    _dir: dir, _runsDir: path.join(dir, "runs"),
    models: [{ id: "v-a", route: route("host-v") }, { id: "claude-a", route: route("anthropic") }, { id: "g-a", route: route("host-g") }, { id: "claude-j", route: route("anthropic") }],
    judge: { model: "claude-j" },
  };
  const s = spendByRoute(cfg);
  assert.deepEqual(s.get("host-v"), { generation: 1.5, scoring: 0, pairwise: 0.3, unknown: 0, total: 1.8 });
  assert.deepEqual(s.get("anthropic"), { generation: 2, scoring: 0.25, pairwise: 0, unknown: 0, total: 2.25 });
  assert.deepEqual(s.get("host-g"), { generation: 0, scoring: 0, pairwise: 0, unknown: 1, total: 0 });
});

test("a judge named only in judge.model is attributed to its route", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "spend-j-"));
  write(path.join(d, "runs/a__low__r01/meta.json"), { model: "claude-a", cost_usd: 1 });
  write(path.join(d, "runs/a__low__r01/judge.json"), { judge_model: "j-only", passes: [{ cost_usd: 0.5 }] });
  const cfg = { _dir: d, _runsDir: path.join(d, "runs"), models: [{ id: "claude-a", route: { name: "anthropic" } }], judge: { model: "j-only" },
    _routes: { routes: { "host-j": { kind: "openai-compatible", base_url: "http://127.0.0.1:1/v1", key_env: "K" } }, models: { "j-only": { route: "host-j", id: "vendor.j" } }, scrub: [] } };
  assert.equal(spendByRoute(cfg).get("host-j")?.scoring, 0.5);
  fs.rmSync(d, { recursive: true, force: true });
});

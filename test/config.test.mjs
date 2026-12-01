import { test } from "node:test";
import assert from "node:assert/strict";
import { plannedRuns, effortLevels } from "../src/config.mjs";
import { genParams } from "../src/generate.mjs";

const cfg = (models, efforts, runs = 1) => ({ models, efforts, runs_per_cell: runs, _runsDir: "/tmp/runs", promptText: "Brief", systemText: null, generation: { max_tokens: 1000, thinking_display: "summarized" } });

test("a model without an effort setting runs at a single default level", () => {
  const c = cfg([{ id: "q", efforts: "none" }], ["low", "high"], 2);
  assert.deepEqual(plannedRuns(c).map((r) => r.id), ["q__default__r01", "q__default__r02"]);
  assert.deepEqual(effortLevels({ id: "q", efforts: "none" }, ["low", "high"]), ["default"]);
});

test("--efforts that leaves out default skips default-only models", () => {
  const c = cfg([{ id: "q", efforts: "none" }, { id: "claude-a" }], ["low", "high"]);
  assert.deepEqual(plannedRuns(c, { efforts: ["low"] }).map((r) => r.id), ["a__low__r01"]);
  assert.deepEqual(plannedRuns(c, { efforts: ["default"] }).map((r) => r.id), ["q__default__r01"]);
});

test("a default run sends no effort", () => {
  const [run] = plannedRuns(cfg([{ id: "q", efforts: "none" }], ["low"]));
  const p = genParams(cfg([], []), run);
  assert.ok(!("output_config" in p));
});

test("an effort-mapped model still skips levels it doesn't offer", () => {
  const c = cfg([{ id: "claude-a", efforts: { xhigh: null } }], ["low", "xhigh"]);
  assert.deepEqual(plannedRuns(c).map((r) => r.id), ["a__low__r01"]);
  assert.equal(genParams(c, plannedRuns(c)[0]).output_config.effort, "low");
});

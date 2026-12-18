// The cross-vendor round's planned pairwise schedule, as the pair keys "lo|hi" on stdout (JSON).
// vendor_lib.py runs this, so SCHEDULE holds the pairs the schedule drew and nothing judged for another
// reason (Ian's votes, the ballot). Uses the harness's own seeded scopedSchedule, with the pool `pairwise`
// uses: runs with both filled screenshots, plus runs that delivered nothing.
//
// How many app pairs each part was drawn with:
//   every pair of cells (3d)                                   2   (pairwise.per_cell_pair)
//   within-model, the models step 3f ran with --pairs 5        5
//   within-model, Gemini 4 Carbon (3 levels; rule 2 needs 30) 10   (Ian, 2026-12-12)
//   within-model, the four original Claude models               5   (follow-up A, decided 2026-12-16 before its data)
// Each pair of cells has its own seed, so a larger k only adds pairs after the first ones.
import path from "node:path";
import { loadConfig, existingRuns, shortModel } from "../src/config.mjs";
import { scopedSchedule } from "../src/pairwise.mjs";
import { deliveryOf } from "../src/extract.mjs";
import { readJson } from "../src/util.mjs";

const WITHIN_K = {
  "claude-fable-5-2": 5, "gpt-6.2-sol": 5, "gpt-6-luna": 5, "gpt-6.2-astra": 5, "gpt-6.3-astra": 5, "grok-4.7": 5,
  "kimi-k3.1": 5, "glm-5": 5, "gpt-oss-120b": 5, "gemini-4-neon": 5, "gemini-4-carbon": 10,
  "claude-fable-5-1": 5, "claude-opus-5-5": 5, "claude-sonnet-5-5": 5, "claude-haiku-5-5": 5,
};

const cfg = loadConfig(path.join(import.meta.dirname, "..", "bench.vendors.yaml"));
const pool = (model) => {
  const m = new Map();
  for (const r of existingRuns(cfg)) {
    if (model && r.id.split("__")[0] !== shortModel(model)) continue;
    const shots = readJson(path.join(r.dir, "checks.json"))?.screenshots || {};
    if ((shots["filled-desktop"] && shots["filled-mobile"]) || deliveryOf(r.meta) === "none") m.set(r.id, null);
  }
  return m;
};
const key = ([x, y]) => (x < y ? `${x}|${y}` : `${y}|${x}`);
const keys = new Set(scopedSchedule(cfg, pool(), cfg.pairwise.per_cell_pair, cfg.pairwise.scope).map(key));
const base = keys.size;
for (const [m, k] of Object.entries(WITHIN_K)) for (const p of scopedSchedule(cfg, pool(m), k, { within_model: true })) keys.add(key(p));
console.log(JSON.stringify({ base, keys: [...keys].sort() }));

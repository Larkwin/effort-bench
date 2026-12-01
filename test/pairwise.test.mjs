import { test } from "node:test";
import assert from "node:assert/strict";
import { deliveryOf } from "../src/extract.mjs";
import { forfeitVerdict } from "../src/pairwise.mjs";

test("deliveryOf", () => {
  assert.equal(deliveryOf({ model: "m", extraction: { method: "raw", complete: true } }), "complete");
  assert.equal(deliveryOf({ model: "m", extraction: { method: "raw", complete: false } }), "partial");
  assert.equal(deliveryOf({ model: "m", extraction: { method: "none", complete: false } }), "none");
  assert.equal(deliveryOf({ model: "m", error: { status: 500 } }), null);
  assert.equal(deliveryOf(null), null);
});

test("forfeitVerdict", () => {
  const d = new Map([["a", "complete"], ["b", "none"], ["c", "none"], ["p", "partial"]]);
  assert.deepEqual(forfeitVerdict("a", "b", d), { winner: "a" });
  assert.deepEqual(forfeitVerdict("b", "a", d), { winner: "a" });
  assert.deepEqual(forfeitVerdict("b", "c", d), { winner: "tie" });
  assert.equal(forfeitVerdict("a", "p", d), null); // a partial app is judged on what it delivered
});

import { scopedSchedule } from "../src/pairwise.mjs";

test("scoped schedule: within-model efforts plus cross-model at one effort", () => {
  const ids = ["a__low__r01", "a__low__r02", "a__high__r01", "a__high__r02", "b__low__r01", "b__high__r01", "q__default__r01"];
  const runs = new Map(ids.map((id) => [id, null]));
  const scope = { within_model: true, cross_model_effort: "high" };
  const cellPairs = (pairs) => pairs.map(([x, y]) => [x, y].map((id) => id.replace(/__r\d+$/, "")).sort().join("|")).sort();
  const pairs = scopedSchedule({ experiment: "t" }, runs, 1, scope);
  assert.deepEqual(cellPairs(pairs), [
    "a__high|a__low",
    "a__high|b__high",
    "a__high|q__default",
    "b__high|b__low",
    "b__high|q__default",
  ]);
  assert.deepEqual(scopedSchedule({ experiment: "t" }, runs, 1, scope), pairs);
});

test("scoped schedule keeps a pair of cells' run pairs when other models are added", () => {
  const scope = { within_model: true, cross_model_effort: "high" };
  const runs = (cell) => [1, 2, 3, 4, 5].map((n) => `${cell}__r0${n}`);
  const base = [...runs("a__low"), ...runs("a__high"), ...runs("b__low"), ...runs("b__high")];
  const more = [...runs("0__low"), ...runs("0__high"), ...base, ...runs("c__low"), ...runs("c__high"), ...runs("d__high")];
  const ab = (pairs) => pairs.filter(([x, y]) => [x, y].every((id) => /^(a|b)__/.test(id))).map((p) => p.join("|")).sort();
  const k = 1;
  assert.deepEqual(ab(scopedSchedule({ experiment: "t" }, new Map(more.map((id) => [id, null])), k, scope)), ab(scopedSchedule({ experiment: "t" }, new Map(base.map((id) => [id, null])), k, scope)));
});

import { customId, parseCustomId, pairMapOf } from "../src/pairwise.mjs";

test("pairwise batch ids fit the 64-character limit and map back to their pair", () => {
  const lo = "gemini-4-carbon__medium__r01", hi = "qwen3-coder-next__default__r01";
  const cid = customId(lo, hi, "ba");
  assert.ok(cid.length <= 64, cid);
  assert.deepEqual(parseCustomId(cid, pairMapOf([{ lo, hi }])), { lo, hi, order: "ba" });
  assert.equal(parseCustomId(cid, {}), null);
  // short ids keep the old readable form, so batches already submitted still parse
  assert.equal(customId("a__low__r01", "b__low__r01", "ab"), "pw__a__low__r01__vs__b__low__r01__ab");
  assert.deepEqual(parseCustomId("pw__a__low__r01__vs__b__low__r01__ab"), { lo: "a__low__r01", hi: "b__low__r01", order: "ab" });
});

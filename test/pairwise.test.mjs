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

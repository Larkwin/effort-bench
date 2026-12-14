import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { ballotPairs, pickPairs, rankModels, buildBallot } from "../src/ballot.mjs";
import { loadConfig, existingRuns } from "../src/config.mjs";
import { exists, readJson } from "../src/util.mjs";

const keyOf = (p) => [p.a ?? p[0], p.b ?? p[1]].sort().join("|");
const cell = (id) => id.replace(/__r\d+$/, "");

// Five models: x stands in for a Claude model (left out of block E), g is the focus model, q has no effort setting.
const MODELS = [
  { id: "claude-x", short: "x", levels: ["low", "medium", "high", "xhigh"] },
  { id: "a", short: "a", levels: ["low", "medium", "high", "xhigh"] },
  { id: "b", short: "b", levels: ["low", "medium", "high"] },
  { id: "g", short: "g", levels: ["low", "high"] },
  { id: "q", short: "q", levels: ["default"] },
];
const RUNS = MODELS.flatMap((m) => m.levels.flatMap((e) => [1, 2, 3].map((n) => `${m.short}__${e}__r0${n}`)));
const v = (winner, loser) => (winner < loser ? { lo: winner, hi: loser, winner } : { lo: loser, hi: winner, winner });
const SCHEDULED = [v("x__high__r01", "a__high__r01"), v("a__high__r02", "b__high__r01"), v("b__high__r02", "q__default__r01"), v("x__high__r01", "g__high__r01"), v("x__high__r02", "g__high__r02")];
const JUDGES = {
  j1: [...SCHEDULED, v("b__high__r03", "x__high__r03")], // the last pair was judged to check a vote (below): not ranked
  j2: SCHEDULED,
};
const day = "2026-12-01T00:00:00.000Z";
const VOTES = [
  { a: "a__low__r01", b: "b__low__r01", winner: "a", pool: "any", at: day },          // kept
  { a: "a__low__r02", b: "b__low__r02", winner: "tie", pool: "any", at: day },        // a tie: not decisive
  { a: "a__low__r03", b: "b__low__r03", winner: "b", pool: "any", at: "2026-10-22T00:00:00.000Z" }, // before `since`
  { a: "a__high__r03", b: "b__high__r03", winner: "a", pool: "ballot", at: day },     // a ballot vote
  { a: "b__low__r01", b: "a__low__r01", winner: "b", pool: "model", at: day },        // the first pair again
  { a: "a__low__r09", b: "b__low__r01", winner: "a", pool: "any", at: day },          // no app to show
  { a: "x__high__r02", b: "q__default__r01", winner: "b", pool: "any", at: day },     // kept
  { a: "x__high__r01", b: "g__high__r01", winner: "a", pool: "judged", at: day },     // kept; so never drawn for G
  { a: "x__high__r03", b: "b__high__r03", winner: "b", pool: "any", at: "2026-10-26T00:00:00.000Z" }, // a vote check
];
const SETTINGS = { focus: ["g"], top_n: 2, per_pair: 2, rank_judges: ["j1", "j2"], medium_too: ["a"], repeats: { n: 5, since: "2026-11-30" } };
const build = () => ballotPairs({ experiment: "t", models: MODELS, runIds: RUNS, judgeVerdicts: JUDGES, votes: VOTES, settings: SETTINGS });

test("rankModels: mean win rate across judges, vote checks left out", () => {
  const r = rankModels(JUDGES, new Set(["b__high__r03|x__high__r03"]));
  assert.deepEqual(r.map((x) => x.model), ["x", "a", "b", "g", "q"]);
  assert.equal(r[0].by_judge.j1, 1); // b's win over x on a vote-check pair doesn't count
  assert.equal(rankModels(JUDGES).find((x) => x.model === "x").by_judge.j1, 0.75);
});

test("pickPairs: judged pairs first, never a taken pair, at most k, seeded", () => {
  const A = ["m__low__r01", "m__low__r02"], B = ["m__high__r01", "m__high__r02"];
  const preferred = new Set(["m__high__r02|m__low__r02"]);
  const taken = new Set(["m__high__r01|m__low__r01"]);
  const got = pickPairs(A, B, 2, "s", preferred, taken);
  assert.equal(got.length, 2);
  assert.equal(keyOf(got[0]), "m__high__r02|m__low__r02");
  assert.ok(got.every((p) => !taken.has(keyOf(p))));
  assert.deepEqual(pickPairs(A, B, 2, "s", preferred, taken), got);
  assert.equal(pickPairs(A, B, 9, "s").length, 4);
});

test("ballotPairs: blocks G, E and C as configured, each pair once", () => {
  const out = build();
  const by = (b) => out.pairs.filter((p) => p.block === b);
  assert.deepEqual(out.top.map((t) => t.model), ["x", "a"]);
  // G: the focus model against the top two, at high, 2 app pairs each. A pair both judges compared is reused,
  // unless someone has already voted on it.
  assert.equal(by("G").length, 4);
  assert.deepEqual([...new Set(by("G").map((p) => [cell(p.a), cell(p.b)].sort().join(" vs ")))].sort(), ["a__high vs g__high", "g__high vs x__high"]);
  assert.ok(by("G").some((p) => keyOf(p) === "g__high__r02|x__high__r02"));
  const voted = new Set(VOTES.map(keyOf));
  assert.ok([...by("G"), ...by("E")].every((p) => !voted.has(keyOf(p))), "G and E must not re-serve a voted pair");
  // E: lowest vs highest for a, b and g (not the Claude stand-in, not q), plus medium vs highest for a.
  assert.deepEqual(by("E").map((p) => [cell(p.a), cell(p.b)].sort().join(" vs ")).sort(), [
    "a__low vs a__xhigh", "a__low vs a__xhigh", "a__medium vs a__xhigh", "a__medium vs a__xhigh",
    "b__high vs b__low", "b__high vs b__low", "g__high vs g__low", "g__high vs g__low",
  ]);
  // C: decisive, recent, showable, not a ballot vote, each pair once.
  assert.deepEqual(by("C").map(keyOf).sort(), ["a__low__r01|b__low__r01", "g__high__r01|x__high__r01", "q__default__r01|x__high__r02"]);
  assert.ok(out.short.includes("C: 3 of 5 repeats available"));
  const keys = out.pairs.map(keyOf);
  assert.equal(new Set(keys).size, keys.length, "a pair appears twice");
  assert.ok(out.pairs.every((p) => p.a < p.b && RUNS.includes(p.a) && RUNS.includes(p.b)));
  assert.deepEqual(build(), out, "the same data must give the same ballot");
});

test("ballotPairs: a level with too few apps is reported, not padded", () => {
  const out = ballotPairs({ experiment: "t", models: MODELS, runIds: RUNS.filter((id) => !/^b__high__r0[23]$/.test(id)), judgeVerdicts: JUDGES, votes: [], settings: { ...SETTINGS, per_pair: 4 } });
  assert.ok(out.short.some((s) => s.startsWith("E: b__low vs b__high has 3 of 4")));
});

test("ballotPairs: block H, head to head at high, added to a ballot without changing it", () => {
  const H = { ...SETTINGS, head_to_head: [["a", "b"], ["g", "q"]], head_to_head_n: 3 };
  const fresh = ballotPairs({ experiment: "t", models: MODELS, runIds: RUNS, judgeVerdicts: JUDGES, votes: VOTES, settings: H });
  const h = fresh.pairs.filter((p) => p.block === "H");
  // H comes after the other blocks, so they are the same with or without it.
  assert.deepEqual(fresh.pairs.filter((p) => p.block !== "H"), build().pairs);
  // 3 app pairs per matchup; a model with no effort setting meets the other at default. A pair both judges
  // compared comes first; none is already on the ballot or voted on.
  assert.deepEqual(h.map((p) => [cell(p.a), cell(p.b)].sort().join(" vs ")), ["a__high vs b__high", "a__high vs b__high", "a__high vs b__high", "g__high vs q__default", "g__high vs q__default", "g__high vs q__default"]);
  assert.equal(keyOf(h[0]), "a__high__r02|b__high__r01");
  const elsewhere = new Set([...build().pairs, ...VOTES].map(keyOf));
  assert.ok(h.every((p) => !elsewhere.has(keyOf(p))));
  // Extending a built ballot keeps its pairs as they are and adds only the blocks it lacks.
  const old = build().pairs.map((p) => ({ ...p }));
  const ext = ballotPairs({ experiment: "t", models: MODELS, runIds: RUNS, judgeVerdicts: JUDGES, votes: VOTES, settings: H, existing: old });
  assert.deepEqual(ext.pairs.slice(0, old.length), old);
  assert.deepEqual(ext.pairs.slice(old.length), h);
  assert.deepEqual(ext.added, ["H"]);
  // Even when the data has moved on since the ballot was built: its pairs stay, whatever a rebuild would pick.
  const moved = old.map((p) => (p.block === "E" ? { ...p, b: p.b.replace(/r0\d$/, "r03") } : p));
  assert.deepEqual(ballotPairs({ experiment: "t", models: MODELS, runIds: RUNS, judgeVerdicts: JUDGES, votes: VOTES, settings: H, existing: moved }).pairs.slice(0, moved.length), moved);
});

// The real round, read-only: whatever data is committed, the ballot keeps its shape.
test("the cross-vendor round's ballot, from the committed data", () => {
  const cfg = loadConfig("bench.vendors.yaml");
  const out = buildBallot(cfg, { dryRun: true });
  const st = out.settings;
  const html = new Set(existingRuns(cfg).filter((r) => exists(path.join(r.dir, "output.html"))).map((r) => r.id));
  const keys = out.pairs.map(keyOf);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(out.pairs.every((p) => html.has(p.a) && html.has(p.b)), "every pair has two apps to show");
  assert.equal(out.short.length, 0, out.short.join("; "));
  assert.equal(out.pairs.filter((p) => p.block === "G").length, st.focus.length * st.top_n * st.per_pair);
  assert.equal(out.pairs.filter((p) => p.block === "C").length, st.repeats.n);
  const votes = readJson(path.join(cfg._dir, "ab-votes.json"), {})?.votes || [];
  // Votes cast on the ballot itself don't count: the builder ignores them too (ballotPairs' `earlier`).
  const earlier = votes.filter((x) => x.pool !== "ballot");
  const recent = new Set(earlier.filter((x) => x.at >= st.repeats.since).map(keyOf)), voted = new Set(earlier.map(keyOf));
  assert.ok(out.pairs.filter((p) => p.block === "C").every((p) => recent.has(keyOf(p))));
  assert.ok(out.pairs.filter((p) => p.block !== "C").every((p) => !voted.has(keyOf(p))), "G and E must not re-serve a voted pair");
  assert.deepEqual(buildBallot(cfg, { dryRun: true }).pairs, out.pairs);
});

// The committed ballot is what voters see: extending it must keep every pair it has, and it must hold together.
test("the cross-vendor round's committed ballot", () => {
  const cfg = loadConfig("bench.vendors.yaml");
  const file = path.join(cfg._dir, "ballot.json");
  if (!exists(file)) return;
  const built = readJson(file);
  const keys = built.pairs.map(keyOf);
  assert.equal(new Set(keys).size, keys.length, "a pair appears twice");
  const html = new Set(existingRuns(cfg).filter((r) => exists(path.join(r.dir, "output.html"))).map((r) => r.id));
  assert.ok(built.pairs.every((p) => html.has(p.a) && html.has(p.b)), "every pair has two apps to show");
  const ext = buildBallot(cfg, { dryRun: true, extend: true });
  assert.deepEqual(ext.pairs.slice(0, built.pairs.length), built.pairs);
});

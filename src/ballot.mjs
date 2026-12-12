// The ballot: one fixed list of pairs that every voter is shown, blind, so voters can be compared with each
// other and with the judges pair by pair. `ballot` builds it once (seeded, so the same data gives the same
// ballot) into results/<experiment>/ballot.json; the report embeds the pairs, and the viewer's "ballot" pool
// serves each pair once, in random order with random sides. Settings live in the config's `ballot:` section.
//
// Blocks, each pair in exactly one:
//   G  each `focus` model against the judges' top `top_n` other models, all at `effort`
//   E  each model with effort levels (ids starting with `exclude_prefix` left out): lowest level against
//      highest; the `medium_too` models also medium against highest
//   C  `repeats.n` pairs voted on since `repeats.since`, shown again to measure how consistent a voter is
// G and E draw `per_pair` app pairs per pair of settings, reusing pairs the ranking judges have already
// compared first, and never a pair anyone has voted on before: a re-vote isn't an independent judgment (that
// is C's job). Only apps with HTML to show are used.
import path from "node:path";
import { existingRuns, effortLevels, shortModel } from "./config.mjs";
import { rng, listJudges, verdicts, winRates } from "./pairwise.mjs";
import { readJson, writeJson, exists, log, table } from "./util.mjs";

export const DEFAULTS = { effort: "high", per_pair: 4, focus: [], top_n: 5, rank_judges: [], exclude_prefix: "claude-", medium_too: [], repeats: { n: 10, since: null } };

const pairKey = (x, y) => (x < y ? `${x}|${y}` : `${y}|${x}`);
const cellOf = (id) => id.replace(/__r\d+$/, "");
const modelOf = (id) => id.split("__")[0];
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

function shuffled(items, seed) {
  const out = [...items], rand = rng(seed);
  for (let n = out.length - 1; n > 0; n--) { const m = Math.floor(rand() * (n + 1)); [out[n], out[m]] = [out[m], out[n]]; }
  return out;
}

// Up to k app pairs between two lists of runs: pairs in `preferred` first, then seeded draws; none in `taken`.
export function pickPairs(A, B, k, seed, preferred = new Set(), taken = new Set()) {
  const all = shuffled(A.flatMap((a) => B.map((b) => [a, b])).filter(([a, b]) => a !== b && !taken.has(pairKey(a, b))), seed);
  return [...all.filter(([a, b]) => preferred.has(pairKey(a, b))), ...all.filter(([a, b]) => !preferred.has(pairKey(a, b)))].slice(0, k);
}

// Each model's mean win rate across the ranking judges, from their verdicts on pairs between different
// models. Pairs in `voted` (judged to check a voter's picks, not drawn by the schedule) are left out.
// Highest first.
export function rankModels(judgeVerdicts, voted = new Set()) {
  const per = {};
  for (const [judge, vs] of Object.entries(judgeVerdicts)) {
    for (const [m, x] of Object.entries(winRates(vs.filter((v) => !voted.has(pairKey(v.lo, v.hi))), modelOf))) (per[m] ||= {})[judge] = x.rate;
  }
  return Object.entries(per).map(([model, by]) => ({ model, mean: mean(Object.values(by)), by_judge: by }))
    .sort((a, b) => b.mean - a.mean || a.model.localeCompare(b.model));
}

// The ballot from plain data, so it can be tested without files.
//   models: [{ id, short, levels }]  levels in the experiment's order; short = the run-id prefix
//   runIds: runs with HTML to show; judgeVerdicts: { judgeKey: verdicts } for the ranking judges
//   votes: earlier A/B votes ({ a, b, winner, pool, at })
export function ballotPairs({ experiment, models, runIds, judgeVerdicts, votes = [], settings }) {
  const st = { ...DEFAULTS, ...settings, repeats: { ...DEFAULTS.repeats, ...(settings?.repeats || {}) } };
  const byCell = new Map();
  for (const id of [...runIds].sort()) { const c = cellOf(id); if (!byCell.has(c)) byCell.set(c, []); byCell.get(c).push(id); }
  const sets = Object.values(judgeVerdicts).map((vs) => new Set(vs.map((v) => pairKey(v.lo, v.hi))));
  const judged = new Set(sets.length ? [...sets[0]].filter((k) => sets.every((s) => s.has(k))) : []);
  const earlier = votes.filter((v) => v.pool !== "ballot");
  const voted = new Set(earlier.map((v) => pairKey(v.a, v.b)));
  const taken = new Set(), pairs = [], short = [];
  const unavailable = { has: (k) => taken.has(k) || voted.has(k) };
  const add = (block, cellA, cellB) => {
    const got = pickPairs(byCell.get(cellA) || [], byCell.get(cellB) || [], st.per_pair, `${experiment}|ballot|${cellA}|${cellB}`, judged, unavailable);
    if (got.length < st.per_pair) short.push(`${block}: ${cellA} vs ${cellB} has ${got.length} of ${st.per_pair} pairs`);
    for (const [a, b] of got) { taken.add(pairKey(a, b)); pairs.push({ ...(a < b ? { a, b } : { a: b, b: a }), block }); }
  };

  // G. A model with no effort setting meets the others at "default", as in the judges' schedule.
  const focus = st.focus.map(shortModel);
  const cellAt = (m) => (byCell.has(`${m}__${st.effort}`) ? `${m}__${st.effort}` : byCell.has(`${m}__default`) ? `${m}__default` : null);
  const ranked = rankModels(judgeVerdicts, voted);
  const top = ranked.filter((r) => !focus.includes(r.model) && cellAt(r.model)).slice(0, st.top_n);
  for (const f of focus) for (const t of top) {
    if (!cellAt(f)) { short.push(`G: ${f} has no runs at ${st.effort}`); break; }
    add("G", cellAt(f), cellAt(t.model));
  }

  // E. Lowest against highest level the model is configured for.
  const medium = st.medium_too.map(shortModel);
  for (const m of models) {
    if (st.exclude_prefix && m.id.startsWith(st.exclude_prefix)) continue;
    const lv = m.levels.filter((e) => e !== "default");
    if (lv.length < 2) continue;
    add("E", `${m.short}__${lv[0]}`, `${m.short}__${lv.at(-1)}`);
    // Medium against highest, unless medium is itself the lowest or highest (that pair is already above).
    if (medium.includes(m.short) && lv.includes("medium") && lv[0] !== "medium" && lv.at(-1) !== "medium") add("E", `${m.short}__medium`, `${m.short}__${lv.at(-1)}`);
  }

  // C. Decisive votes from before this ballot, on apps that can still be shown, each pair once.
  const shown = new Set(runIds);
  const seen = new Set();
  const candidates = earlier.filter((v) => (v.winner === "a" || v.winner === "b") && (!st.repeats.since || String(v.at) >= st.repeats.since)
    && shown.has(v.a) && shown.has(v.b) && !taken.has(pairKey(v.a, v.b)) && !seen.has(pairKey(v.a, v.b)) && seen.add(pairKey(v.a, v.b)));
  const repeats = shuffled(candidates, `${experiment}|ballot|C`).slice(0, st.repeats.n);
  if (repeats.length < st.repeats.n) short.push(`C: ${repeats.length} of ${st.repeats.n} repeats available`);
  for (const v of repeats) { taken.add(pairKey(v.a, v.b)); pairs.push({ ...(v.a < v.b ? { a: v.a, b: v.b } : { a: v.b, b: v.a }), block: "C" }); }

  return { settings: st, ranked, top, pairs, short };
}

export function buildBallot(cfg, opts = {}) {
  const file = path.join(cfg._dir, "ballot.json");
  const rel = path.relative(process.cwd(), file);
  if (exists(file) && !opts.force && !opts.dryRun) {
    log(`${rel} already exists. A ballot stays fixed once people vote on it; --force rebuilds it, --dry-run shows what a rebuild would give.`);
    return null;
  }
  const settings = cfg.ballot || {};
  const judges = listJudges(cfg);
  const missing = (settings.rank_judges || []).filter((k) => !judges.some((j) => j.key === k));
  if (settings.focus?.length && !settings.rank_judges?.length) { log("ballot.focus needs ballot.rank_judges: the judges whose verdicts pick the top models."); return null; }
  if (missing.length) { log(`No pairwise results for ranking judge(s) ${missing.join(", ")} (have: ${judges.map((j) => j.key).join(", ") || "none"}).`); return null; }
  const out = ballotPairs({
    experiment: cfg.experiment,
    models: cfg.models.map((m) => ({ id: m.id, short: shortModel(m.id), levels: effortLevels(m, cfg.efforts) })),
    runIds: existingRuns(cfg).filter((r) => exists(path.join(r.dir, "output.html"))).map((r) => r.id),
    judgeVerdicts: Object.fromEntries(judges.filter((j) => settings.rank_judges?.includes(j.key)).map((j) => [j.key, verdicts(j)])),
    votes: readJson(path.join(cfg._dir, "ab-votes.json"), {})?.votes || [],
    settings,
  });
  const pct = (x) => `${Math.round(100 * x)}%`;
  if (out.top.length) {
    console.log(`\nTop ${out.top.length} by mean win rate across ${Object.keys(out.top[0].by_judge).length} judges (pairs between different models, vote checks left out):`);
    console.log(table(out.top.map((t) => [t.model, pct(t.mean), ...(settings.rank_judges || []).map((k) => (t.by_judge[k] != null ? pct(t.by_judge[k]) : "–"))]), ["model", "mean", ...(settings.rank_judges || [])]));
  }
  const count = (b) => out.pairs.filter((p) => p.block === b).length;
  console.log(`\nBallot: ${out.pairs.length} pairs (G ${count("G")}, E ${count("E")}, C ${count("C")}).`);
  for (const s of out.short) log(`Short: ${s}`);
  if (opts.dryRun) return out;
  writeJson(file, { experiment: cfg.experiment, built_at: new Date().toISOString(), settings: out.settings, top: out.top, pairs: out.pairs });
  log(`Ballot → ${rel}. Rebuild the report to serve it in the viewer's A/B tab.`);
  return out;
}

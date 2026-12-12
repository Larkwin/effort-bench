// Pairwise judge: shows a model two outputs side by side and asks which one it would ship.
// Absolute 1–10 scores rated nearly half of the decided blind pairs as equal; picking between two is
// far more sensitive. Each pair is judged in both orders to cancel position bias.
//
// More than one judge can be run over the same pairs (`--judge fable-5-1`). Each judge model and effort
// keeps its own file, results/<experiment>/pairwise/<model>-<effort>.json, so judges can be compared.
import fs from "node:fs";
import path from "node:path";
import { existingRuns, shortModel } from "./config.mjs";
import { client, clientFor } from "./generate.mjs";
import { providerName, routeProblem, keyRefused, refusedMessage } from "./providers/index.mjs";
import { resolveModel } from "./models.mjs";
import { deliveryOf } from "./extract.mjs";
import { routeCaps, spendByRoute, pendingByRoute } from "./spend.mjs";
import { submitBatch, submitRouteBatch, pendingIds } from "./batch.mjs";
import { ROOT, readJson, writeJson, exists, pool, costUsd, log, usd, sha, sleep, table, errorDetail } from "./util.mjs";

const SCHEMA = {
  type: "object",
  properties: {
    winner: { type: "string", enum: ["1", "2", "tie"] },
    strength: { type: "string", enum: ["slight", "clear", "strong"] },
    deciding_factor: { type: "string", enum: ["brand", "visual", "copy", "usability", "correctness"] },
    evidence: { type: "string" },
  },
  required: ["winner", "strength", "deciding_factor", "evidence"],
  additionalProperties: false,
};

export const judgeKey = (model, effort) => `${shortModel(model)}-${effort}`;

// Settings for one judge: the config's pairwise block, then --judge / --effort from the command line.
export function settings(cfg, { judge, effort } = {}) {
  const base = { model: cfg.judge.model, effort: "medium", per_cell_pair: 2, budget_usd: 40, concurrency: 4, prompt: "judge/pairwise.md", ...(cfg.pairwise || {}) };
  const m = resolveModel(cfg, judge || base.model);
  const s = { ...base, model: m.id, label: m.label, provider: providerName(m), effort: effort || base.effort, modelObj: m };
  s.price = (m.id === base.model && cfg.pairwise?.price) || m.price;
  s.key = judgeKey(s.model, s.effort);
  return s;
}
// The judge a batch was submitted for. Batches from before per-judge files carry no judge: they were the default.
const batchJudge = (cfg, b) => b.judge || (() => { const d = settings(cfg); return { model: d.model, effort: d.effort, key: d.key }; })();

// One results file per judge. A pairwise.json from before that change is moved into place on first use.
const judgesDir = (cfg) => path.join(cfg._dir, "pairwise");
function migrateLegacy(cfg) {
  const old = path.join(cfg._dir, "pairwise.json");
  if (!exists(old)) return;
  const st = readJson(old, {});
  const key = judgeKey(st.judge_model || cfg.judge.model, st.judge_effort || "medium");
  const dest = path.join(judgesDir(cfg), `${key}.json`);
  if (exists(dest)) return;
  fs.mkdirSync(judgesDir(cfg), { recursive: true });
  try { fs.renameSync(old, dest); } catch { fs.copyFileSync(old, dest); }
  log(`Moved pairwise.json to pairwise/${key}.json (one results file per judge now).`);
}
const storeFile = (cfg, s) => path.join(judgesDir(cfg), `${s.key}.json`);
const loadStore = (cfg, s) => { migrateLegacy(cfg); return readJson(storeFile(cfg, s), { judgments: [] }); };
const judgeLabel = (cfg, j) => { try { return resolveModel(cfg, j.judge_model).label; } catch { return j.judge_label || j.judge_model || j.key; } };
// Every judge that has results, as { key, judge_model, judge_effort, judgments }.
export function listJudges(cfg) {
  migrateLegacy(cfg);
  if (!exists(judgesDir(cfg))) return [];
  return fs.readdirSync(judgesDir(cfg)).filter((f) => f.endsWith(".json")).sort()
    .map((f) => ({ key: f.replace(/\.json$/, ""), ...readJson(path.join(judgesDir(cfg), f), { judgments: [] }) }));
}
const cell = (id) => id.replace(/__r\d+$/, "");
// Pairs are stored with the two run ids sorted, so a pair is the same whichever way it was asked.
// order "ab": the first sorted id was shown as submission 1; "ba": the second was.
const norm = (x, y) => (x < y ? [x, y] : [y, x]);
const keyOf = (lo, hi, order) => `${lo}|${hi}|${order}`;
// Batch custom ids may be at most 64 characters. A pair of long run ids doesn't fit, so those pairs get a
// short hash instead, and the batch record keeps the hash → pair map (pairMapOf) to match results back.
export const customId = (lo, hi, order) => {
  const plain = `pw__${lo}__vs__${hi}__${order}`;
  return plain.length <= 64 ? plain : `pwh__${sha(`${lo}|${hi}`)}__${order}`;
};
export const pairMapOf = (jobs) => Object.fromEntries(jobs.filter((j) => customId(j.lo, j.hi, "ab").startsWith("pwh__")).map((j) => [sha(`${j.lo}|${j.hi}`), [j.lo, j.hi]]));
export function parseCustomId(cid, pairs = {}) {
  const m = /^pw__(.+)__vs__(.+)__(ab|ba)$/.exec(cid);
  if (m) return { lo: m[1], hi: m[2], order: m[3] };
  const h = /^pwh__([0-9a-f]+)__(ab|ba)$/.exec(cid);
  return h && pairs[h[1]] ? { lo: pairs[h[1]][0], hi: pairs[h[1]][1], order: h[2] } : null;
}

// Runs that can be judged (both screenshots exist), optionally limited with --models / --efforts.
function usable(cfg, { models, efforts } = {}) {
  const ok = new Map();
  for (const r of existingRuns(cfg)) {
    const [m, e] = r.id.split("__");
    if (models && !models.some((x) => x === m || shortModel(x) === m)) continue;
    if (efforts && !efforts.includes(e)) continue;
    const c = readJson(path.join(r.dir, "checks.json"));
    const shots = c?.screenshots || {};
    if (shots["filled-desktop"] && shots["filled-mobile"]) ok.set(r.id, { dir: r.dir, shots });
  }
  return ok;
}

export function pairParams(cfg, s, runs, lo, hi, order) {
  const [first, second] = order === "ab" ? [lo, hi] : [hi, lo];
  const promptText = fs.readFileSync(path.resolve(ROOT, s.prompt), "utf8").replace("{{BRIEF}}", cfg.promptText.trim());
  const img = (id, key) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: fs.readFileSync(path.join(runs.get(id).dir, runs.get(id).shots[key])).toString("base64") } });
  const content = [{ type: "text", text: promptText }];
  for (const [label, id] of [["1", first], ["2", second]]) {
    content.push({ type: "text", text: `Submission ${label}, desktop (1280px wide):` }, img(id, "filled-desktop"));
    content.push({ type: "text", text: `Submission ${label}, mobile (390px wide):` }, img(id, "filled-mobile"));
  }
  content.push({ type: "text", text: "Which submission would you put in front of the client? Return JSON that matches the schema." });
  return { model: s.model, max_tokens: 16000, messages: [{ role: "user", content }], output_config: { effort: s.effort, format: { type: "json_schema", schema: SCHEMA } } };
}

// Store one judgment for a judge, replacing any earlier one for the same pair and order.
function storeJudgment(cfg, s, j) {
  const store = loadStore(cfg, s);
  store.judge_model = s.model; store.judge_effort = s.effort; store.judge_label = s.label;
  store.prompt_sha = sha(fs.readFileSync(path.resolve(ROOT, s.prompt), "utf8"));
  store.judgments = store.judgments.filter((x) => keyOf(x.lo, x.hi, x.order) !== keyOf(j.lo, j.hi, j.order));
  store.judgments.push(j);
  writeJson(storeFile(cfg, s), store);
  return j;
}

function saveForfeit(cfg, s, lo, hi, order, winner) {
  return storeJudgment(cfg, s, {
    lo, hi, order, at: new Date().toISOString(), mode: "forfeit", winner, strength: null, factor: "no-delivery",
    evidence: winner === "tie" ? "Neither side delivered an app." : "The other side delivered no app.",
    stop_reason: null, usage: null, cost_usd: 0, error: null,
  });
}

function saveJudgment(cfg, s, lo, hi, order, message, mode) {
  const text = message.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  let v = null;
  try { v = JSON.parse(text); } catch { const m = text.match(/\{[\s\S]*\}/); try { v = m ? JSON.parse(m[0]) : null; } catch {} }
  const [first, second] = order === "ab" ? [lo, hi] : [hi, lo];
  return storeJudgment(cfg, s, {
    lo, hi, order, at: new Date().toISOString(), mode,
    winner: v ? (v.winner === "1" ? first : v.winner === "2" ? second : "tie") : null,
    strength: v?.strength ?? null, factor: v?.deciding_factor ?? null, evidence: v?.evidence ?? null,
    stop_reason: message.stop_reason, usage: message.usage,
    cost_usd: costUsd(message.usage, s.price, { batch: mode === "batch" }),
    error: v ? null : "reply was not valid JSON",
  });
}

// Seeded shuffle so the schedule is the same every time it's built.
export function rng(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }

function cellsOf(runs) {
  const byCell = new Map();
  for (const id of [...runs.keys()].sort()) { const c = cell(id); if (!byCell.has(c)) byCell.set(c, []); byCell.get(c).push(id); }
  return byCell;
}

// `k` run pairs between two cells, drawn with the seeded generator.
function pick(A, B, k, rand) {
  const all = A.flatMap((a) => B.map((b) => [a, b]));
  for (let n = all.length - 1; n > 0; n--) { const m = Math.floor(rand() * (n + 1)); [all[n], all[m]] = [all[m], all[n]]; }
  return all.slice(0, k);
}

// Round-robin: every pair of different settings (cells), `k` run pairs each.
function schedule(cfg, runs, k) {
  const byCell = cellsOf(runs);
  const cells = [...byCell.keys()].sort();
  const rand = rng(cfg.experiment);
  const pairs = [];
  for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) pairs.push(...pick(byCell.get(cells[i]), byCell.get(cells[j]), k, rand));
  return pairs;
}

// A cheaper schedule for many models (pairwise.scope in the config): each model's effort levels against
// each other, plus every pair of models at one shared effort level. A model whose only level is "default"
// (no effort setting) takes part in the cross-model pairs at that level. Same seed, so every judge gets the
// same pairs.
export function scopedSchedule(cfg, runs, k, scope) {
  const byCell = cellsOf(runs);
  // Each pair of cells gets its own seed, so adding models later doesn't reshuffle pairs already judged.
  const seeded = (a, b) => pick(byCell.get(a), byCell.get(b), k, rng(`${cfg.experiment}|${a}|${b}`));
  const byModel = new Map();
  for (const c of [...byCell.keys()].sort()) { const m = c.split("__")[0]; if (!byModel.has(m)) byModel.set(m, []); byModel.get(m).push(c); }
  const pairs = [];
  if (scope.within_model) for (const cells of byModel.values()) {
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) pairs.push(...seeded(cells[i], cells[j]));
  }
  if (scope.cross_model_effort) {
    const cross = [...byModel.entries()].map(([m, cells]) => cells.find((c) => c === `${m}__${scope.cross_model_effort}`) || (cells.length === 1 && cells[0] === `${m}__default` ? cells[0] : null)).filter(Boolean);
    for (let i = 0; i < cross.length; i++) for (let j = i + 1; j < cross.length; j++) pairs.push(...seeded(cross[i], cross[j]));
  }
  return pairs;
}

// Combine both orders: a win scores 1, a tie 0.5; whoever scores more over the two orders wins the pair.
export function verdicts(store) {
  const by = new Map();
  for (const j of store.judgments.filter((x) => x.winner)) {
    const k = `${j.lo}|${j.hi}`;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(j);
  }
  return [...by.entries()].map(([k, js]) => {
    const [lo, hi] = k.split("|");
    const loScore = js.reduce((s, j) => s + (j.winner === lo ? 1 : j.winner === "tie" ? 0.5 : 0), 0);
    const n = js.length;
    const winner = loScore > n / 2 ? lo : loScore < n / 2 ? hi : "tie";
    const consistent = n === 2 ? js[0].winner === js[1].winner : null;
    return { lo, hi, winner, orders: n, consistent, factors: js.map((j) => j.factor), strengths: js.map((j) => j.strength), evidence: js.map((j) => j.evidence) };
  });
}

function agreementWith(votes, vs) {
  const map = new Map(vs.map((v) => [`${v.lo}|${v.hi}`, v]));
  let agree = 0, disagree = 0, judgeTie = 0, n = 0;
  const misses = [];
  for (const x of votes) {
    if (x.winner === "tie") continue;
    const [lo, hi] = norm(x.a, x.b);
    const v = map.get(`${lo}|${hi}`);
    if (!v || v.orders < 2) continue;
    n++;
    const human = x.winner === "a" ? x.a : x.b;
    if (v.winner === "tie") judgeTie++;
    else if (v.winner === human) agree++;
    else { disagree++; misses.push(`${human} over ${human === lo ? hi : lo}`); }
  }
  return { n, agree, disagree, judgeTie, misses };
}

// A pair where one side delivered no app at all is decided without a judge: the side that delivered wins
// (both orders), and two non-deliveries tie. Returns null when both sides have an app to judge.
export function forfeitVerdict(lo, hi, delivery) {
  const ok = (id) => ["complete", "partial"].includes(delivery.get(id));
  if (ok(lo) && ok(hi)) return null;
  if (!ok(lo) && !ok(hi)) return { winner: "tie" };
  return { winner: ok(lo) ? lo : hi };
}

// Finished runs that produced no HTML, as run ids, optionally limited with --models / --efforts.
function nonDeliveries(cfg, { models, efforts } = {}) {
  return existingRuns(cfg).filter((r) => {
    const [m, e] = r.id.split("__");
    if (models && !models.some((x) => x === m || shortModel(x) === m)) return false;
    if (efforts && !efforts.includes(e)) return false;
    return deliveryOf(r.meta) === "none";
  }).map((r) => r.id);
}

export async function runPairwise(cfg, opts = {}) {
  const s = settings(cfg, opts);
  const runs = usable(cfg, opts);
  const delivery = new Map(existingRuns(cfg).map((r) => [r.id, deliveryOf(r.meta)]));
  let votes = null, pairs;
  if (opts.votes) {
    const file = path.resolve(process.cwd(), opts.votes);
    votes = (readJson(file, {})?.votes || []).filter((v) => runs.has(v.a) && runs.has(v.b));
    pairs = votes.map((v) => [v.a, v.b]);
    log(`Validating against ${votes.length} of your blind votes (${file}).`);
  } else {
    // Runs that delivered nothing take part too, so a model that often fails to deliver isn't flattered.
    const pool = new Map([...runs, ...nonDeliveries(cfg, opts).map((id) => [id, null])]);
    const scope = cfg.pairwise?.scope;
    pairs = scope ? scopedSchedule(cfg, pool, opts.pairs ?? s.per_cell_pair, scope) : schedule(cfg, pool, opts.pairs ?? s.per_cell_pair);
    log(scope
      ? `Scoped schedule (${scope.within_model ? "each model's efforts against each other" : ""}${scope.within_model && scope.cross_model_effort ? ", plus " : ""}${scope.cross_model_effort ? `every pair of models at ${scope.cross_model_effort}` : ""}): ${pairs.length} pairs.`
      : `Round-robin across ${new Set([...pool.keys()].map(cell)).size} settings: ${pairs.length} pairs.`);
  }

  const done = new Set(loadStore(cfg, s).judgments.filter((j) => j.winner).map((j) => keyOf(j.lo, j.hi, j.order)));
  const inBatch = pendingIds(cfg, "pairwise", (b) => batchJudge(cfg, b).key === s.key);
  const seen = new Set();
  let jobs = [], forfeits = 0;
  for (const [x, y] of pairs) {
    const [lo, hi] = norm(x, y);
    const forfeit = forfeitVerdict(lo, hi, delivery);
    for (const order of ["ab", "ba"]) {
      const k = keyOf(lo, hi, order);
      if (seen.has(k) || (done.has(k) && !opts.force) || inBatch.has(customId(lo, hi, order))) continue;
      seen.add(k);
      if (forfeit) { if (!opts.dryRun) saveForfeit(cfg, s, lo, hi, order, forfeit.winner); forfeits++; continue; }
      jobs.push({ lo, hi, order });
    }
  }
  if (forfeits) log(`${forfeits} judgments decided without a judge: one side delivered no app.`);
  // --limit n: judge only the first n (e.g. a two-judgment smoke test before a big batch with a new judge).
  if (opts.limit) jobs = jobs.slice(0, opts.limit);
  // Cost per judgment: this judge's own average once it has a few (how a host counts image tokens varies a
  // lot), otherwise a rough figure for four screenshots, the prompt and a short reply.
  const paid = loadStore(cfg, s).judgments.filter((j) => j.mode !== "forfeit" && j.cost_usd != null).map((j) => (j.mode === "batch" ? 2 : 1) * j.cost_usd);
  const perCall = paid.length >= 3 ? paid.reduce((a, b) => a + b, 0) / paid.length : ((4 * 1550 + 3200) * s.price.input + 1800 * s.price.output) / 1e6;
  log(`${jobs.length} judgments to make (both orders per pair), about ${usd(perCall * jobs.length)} synchronous or ${usd((perCall * jobs.length) / 2)} with --batch${paid.length >= 3 ? ` (from this judge's ${paid.length} earlier judgments)` : ""}. Judge ${s.label} at ${s.effort} effort → pairwise/${s.key}.json`);
  if (opts.dryRun) return;

  if (jobs.length) {
    const problem = routeProblem(s.modelObj);
    if (problem) return log(`Can't judge with ${s.model}: ${problem}`);
    if (opts.batch) {
      // Anthropic judges batch through the Messages Batches API; other routes only if they name a batch module.
      const viaModule = s.provider !== "anthropic";
      if (viaModule && !s.modelObj.route?.batch) return log(`--batch works for judges on the Anthropic API and on routes with a batch module; ${s.model}'s route has none. Run it without --batch.`);
      // A batch can't be stopped part-way, so a capped route is checked against the whole estimate first.
      // (No --force way past it: in pairwise, --force also re-judges every pair already judged.)
      const est = (perCall * jobs.length) / 2, route = s.modelObj.route;
      if (route?.budgetUsd != null) {
        const routeSpent = (spendByRoute(cfg).get(route.name)?.total || 0) + (pendingByRoute(cfg).get(route.name) || 0);
        if (routeSpent + est > route.budgetUsd) return log(`This batch is estimated at ${usd(est)}; with ${usd(routeSpent)} already spent or in open batches on route ${route.name}, that passes its cap of ${usd(route.budgetUsd)}. Raise budget_usd in the route table, or judge fewer pairs (--limit).`);
      }
      const requests = jobs.map((j) => ({ custom_id: customId(j.lo, j.hi, j.order), params: pairParams(cfg, s, runs, j.lo, j.hi, j.order) }));
      const meta = { judge: { model: s.model, effort: s.effort, key: s.key }, pairs: pairMapOf(jobs) };
      if (viaModule) await submitRouteBatch(cfg, "pairwise", s.modelObj, requests, { estimate: est, meta });
      else await submitBatch(client(), cfg, "pairwise", requests, { meta });
      return;
    }
    const api = clientFor(s.modelObj);
    let spent = 0, n = 0, stopped = false;
    const caps = routeCaps(cfg);
    await pool(jobs, s.concurrency, async (job) => {
      if (caps.over(s.modelObj)) { stopped = true; return; }
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const message = await api.messages.stream(pairParams(cfg, s, runs, job.lo, job.hi, job.order)).finalMessage();
          const j = saveJudgment(cfg, s, job.lo, job.hi, job.order, message, "sync");
          spent += j.cost_usd || 0; n++;
          caps.add(s.modelObj, j.cost_usd);
          log(`✓ ${job.lo} vs ${job.hi} (${job.order}) → ${j.winner === "tie" ? "tie" : cell(j.winner)} ${j.strength ?? ""} [${j.factor ?? "?"}]  ${usd(j.cost_usd)}  [${n}/${jobs.length}] spent ${usd(spent)}`);
          return;
        } catch (err) {
          if (keyRefused(s.modelObj, err)) { n++; if (!stopped) log(refusedMessage(s.modelObj, err)); stopped = true; return; }
          if (attempt < 3 && (!err.status || err.status === 429 || err.status >= 500)) { await sleep(15000 * attempt); continue; }
          n++; log(`✗ ${job.lo} vs ${job.hi} (${job.order}): ${errorDetail(err).slice(0, 300)}`); return;
        }
      }
    }, () => { if (spent >= s.budget_usd && !stopped) { stopped = true; log(`Pairwise budget ${usd(s.budget_usd)} reached; stopping.`); } return stopped; });
  }
  summarize(cfg, votes, opts);
}

export function summarize(cfg, votes = null, opts = {}) {
  const s = settings(cfg, opts);
  const store = loadStore(cfg, s);
  const vs = verdicts(store);
  if (!vs.length) { log(`No pairwise judgments yet from ${s.label} at ${s.effort} effort.`); return; }
  const both = vs.filter((v) => v.orders === 2);
  const consistent = both.filter((v) => v.consistent).length;
  const ties = vs.filter((v) => v.winner === "tie").length;
  console.log(`\nJudge: ${s.label} at ${s.effort} effort.`);
  console.log(`${vs.length} pairs judged; ${both.length} in both orders, ${Math.round((100 * consistent) / Math.max(1, both.length))}% picked the same winner in both orders; ${Math.round((100 * ties) / vs.length)}% ended as ties.`);
  if (votes) {
    const a = agreementWith(votes, vs);
    console.log(`Against your ${a.n} decisive votes: agreed ${a.agree}, disagreed ${a.disagree}, called ${a.judgeTie} a tie.`);
    console.log(`Agreement where the judge picked a side: ${a.agree + a.disagree ? Math.round((100 * a.agree) / (a.agree + a.disagree)) : 0}%.`);
    // The same comparison for the absolute-score judge, from each run's overall score.
    const overall = new Map(existingRuns(cfg).map((r) => [r.id, readJson(path.join(r.dir, "judge.json"))?.mean?.overall ?? null]));
    let ag = 0, dg = 0, tg = 0;
    for (const x of votes) {
      if (x.winner === "tie") continue;
      const sa = overall.get(x.a), sb = overall.get(x.b);
      if (sa == null || sb == null) continue;
      if (sa === sb) tg++; else if ((sa > sb) === (x.winner === "a")) ag++; else dg++;
    }
    if (ag + dg + tg) console.log(`For comparison, the absolute-score judge on the same votes: agreed ${ag}, disagreed ${dg}, called ${tg} even.`);
    if (a.misses.length) console.log(`Disagreements: ${a.misses.join("; ")}`);
  }
  console.log("\n" + table(rateRows(winRates(vs, byModel)), ["model", "won", "pairs"]));
  console.log("\n" + table(rateRows(winRates(vs, byEffort)), ["effort", "won", "pairs"]));
  console.log("\nWin rates count only pairs across different models (or efforts); ties count half. A run that delivered no app loses its pairs without a judge.");
  const del = {};
  for (const r of existingRuns(cfg)) {
    const d = deliveryOf(r.meta);
    if (!d) continue;
    const t = (del[byModel(r.id)] ||= { complete: 0, partial: 0, none: 0 });
    t[d]++;
  }
  console.log("\n" + table(Object.entries(del).map(([m, t]) => [m, t.complete, t.partial, t.none]), ["delivered", "complete", "cut off", "nothing"]));
}

const byModel = (id) => id.split("__")[0];
const byEffort = (id) => id.split("__")[1];
const pct = (x) => `${Math.round(100 * x)}%`;
// Win rate per group, from pairs whose two sides fall in different groups (a same-model pair says
// nothing about that model against the others). Ties count half.
export function winRates(vs, key) {
  const t = {};
  for (const v of vs) {
    if (key(v.lo) === key(v.hi)) continue;
    for (const id of [v.lo, v.hi]) {
      const k = key(id); (t[k] ||= { w: 0, n: 0 }); t[k].n++;
      t[k].w += v.winner === "tie" ? 0.5 : v.winner === id ? 1 : 0;
    }
  }
  for (const x of Object.values(t)) x.rate = x.w / x.n;
  return t;
}
const rateRows = (t) => Object.entries(t).sort((x, y) => y[1].rate - x[1].rate).map(([k, x]) => [k, pct(x.rate), x.n]);
// Blind A/B votes in the same shape as verdicts.
const voteVerdicts = (votes) => votes.map((x) => ({ lo: x.a, hi: x.b, winner: x.winner === "a" ? x.a : x.winner === "b" ? x.b : "tie" }));

// Every judge side by side: win rates by model and effort (with your votes when given), how often the
// judges agree with each other on the same pairs, and how often each agrees with you.
export function compareJudges(cfg, votes = null) {
  const primary = settings(cfg).key;
  const judges = listJudges(cfg).map((j) => ({ ...j, name: `${judgeLabel(cfg, j)} · ${j.judge_effort || "?"}`, vs: verdicts(j) }))
    .filter((j) => j.vs.length).sort((a, b) => (b.key === primary) - (a.key === primary));
  if (!judges.length) return log("No pairwise judgments yet.");
  const cols = [...judges.map((j) => j.name), ...(votes ? [`you (${votes.length} votes)`] : [])];
  for (const [label, key] of [["model", byModel], ["effort", byEffort]]) {
    const rates = [...judges.map((j) => winRates(j.vs, key)), ...(votes ? [winRates(voteVerdicts(votes), key)] : [])];
    const groups = [...new Set(rates.flatMap((r) => Object.keys(r)))].sort((a, b) => (rates[0][b]?.rate ?? 0) - (rates[0][a]?.rate ?? 0));
    console.log("\n" + table(groups.map((g) => [g, ...rates.map((r) => (r[g] ? `${pct(r[g].rate)} (${r[g].n})` : "–"))]), [label, ...cols]));
  }
  console.log("\nWin rates count only pairs across different models (or efforts); ties count half; (n) = comparisons.");
  for (const j of judges) {
    const both = j.vs.filter((v) => v.orders === 2);
    console.log(`${j.name}: ${j.vs.length} pairs, ${pct(both.filter((v) => v.consistent).length / Math.max(1, both.length))} same winner in both orders, ${pct(j.vs.filter((v) => v.winner === "tie").length / j.vs.length)} ties, ${usd(j.judgments.reduce((s, x) => s + (x.cost_usd || 0), 0))} spent.`);
  }
  // Judge vs judge, on pairs both judged in both orders.
  for (let a = 0; a < judges.length; a++) for (let b = a + 1; b < judges.length; b++) {
    const B = new Map(judges[b].vs.filter((v) => v.orders === 2).map((v) => [`${v.lo}|${v.hi}`, v]));
    let agree = 0, disagree = 0, tie = 0;
    for (const v of judges[a].vs.filter((x) => x.orders === 2)) {
      const w = B.get(`${v.lo}|${v.hi}`); if (!w) continue;
      if (v.winner === "tie" || w.winner === "tie") tie++; else if (v.winner === w.winner) agree++; else disagree++;
    }
    if (agree + disagree + tie) console.log(`${judges[a].name} vs ${judges[b].name}: same winner on ${agree} of ${agree + disagree} shared pairs where both picked a side (${pct(agree / Math.max(1, agree + disagree))}); ${tie} with a tie.`);
  }
  if (votes) for (const j of judges) {
    const x = agreementWith(votes, j.vs);
    if (x.n) console.log(`${j.name} vs you: agreed ${x.agree}, disagreed ${x.disagree}, tie ${x.judgeTie} on ${x.n} of your decisive votes it also judged (${pct(x.agree / Math.max(1, x.agree + x.disagree))} where it picked a side).`);
  }
}

// Batch results go to the judge the batch was submitted for, not whichever judge the config names now.
export function pairwiseBatchHandler(cfg) {
  const cache = new Map();
  return async (entry, timing, batch) => {
    const jd = batchJudge(cfg, batch || {});
    if (!cache.has(jd.key)) cache.set(jd.key, settings(cfg, { judge: jd.model, effort: jd.effort }));
    const s = cache.get(jd.key);
    const p = parseCustomId(entry.custom_id, batch?.pairs);
    if (!p) return log(`? unknown pairwise result ${entry.custom_id}`);
    if (entry.result.type !== "succeeded") return log(`✗ ${entry.custom_id} ${entry.result.type}`);
    const j = saveJudgment(cfg, s, p.lo, p.hi, p.order, entry.result.message, "batch");
    log(`✓ ${p.lo} vs ${p.hi} (${p.order}) → ${j.winner === "tie" ? "tie" : cell(j.winner || "?")} (${jd.key}, batch)`);
  };
}

// For the report: every judge with its verdicts; `primary` is the judge the config names.
export function pairwiseJudges(cfg) {
  const primary = settings(cfg).key;
  return listJudges(cfg).map((j) => ({ key: j.key, primary: j.key === primary, model: judgeLabel(cfg, j), effort: j.judge_effort, judgments: j.judgments.length, verdicts: verdicts(j) }))
    .filter((j) => j.verdicts.length);
}

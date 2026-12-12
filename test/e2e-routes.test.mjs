// The CLI end to end against the local openai-compatible mock: generation, scoring and pairwise through a
// route, and the failure paths (refused key, batch requested). Uses results/mock-routes and
// results/mock-forbidden, which it deletes before and after.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startMockOpenAI } from "./mock-openai.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "results/mock-routes");
const OUT_FORBIDDEN = path.join(ROOT, "results/mock-forbidden");
const OUT_EDGE = path.join(ROOT, "results/mock-edge");
const OUT_MIXED = path.join(ROOT, "results/mock-mixed");
const OUT_BUDGET = path.join(ROOT, "results/mock-budget");
const OUT_SCOPED = path.join(ROOT, "results/mock-scoped");
const OUT_BATCH = path.join(ROOT, "results/mock-batch");
const OUT_MULTI = path.join(ROOT, "results/mock-batch-multi");
const OUT_QUIET = path.join(ROOT, "results/mock-nousage-capped");
const runDir = (id) => path.join(OUT, "runs", id);
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
let mock;

function cli(args, env = {}) {
  return new Promise((ok) => {
    const p = spawn(process.execPath, ["src/cli.mjs", ...args], { cwd: ROOT, env: { ...process.env, BENCH_ROUTES: "test/routes.mock.yaml", MOCK_ROUTE_KEY: "test", ...env } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => ok({ code, out }));
  });
}

const clean = () => { for (const d of [OUT, OUT_FORBIDDEN, OUT_EDGE, OUT_MIXED, OUT_BUDGET, OUT_SCOPED, OUT_BATCH, OUT_MULTI, OUT_QUIET]) fs.rmSync(d, { recursive: true, force: true }); };
before(async () => { clean(); mock = await startMockOpenAI({ port: 8788 }); });
after(async () => { await mock.close(); clean(); });

test("generation through a route", async () => {
  const { code, out } = await cli(["run", "--config", "test/bench.mock-routes.yaml"]);
  assert.equal(code, 0, out);
  const meta = read(path.join(runDir("mock-gpt__low__r01"), "meta.json"));
  assert.equal(meta.provider, "openai-compatible");
  assert.equal(meta.model_returned, "mock-gpt");
  assert.equal(meta.max_tokens, 20000);
  assert.equal(meta.extraction.complete, true);
  assert.equal(meta.thinking_tokens, 9000);
  assert.ok(meta.cost_usd > 0);
  assert.ok(!("choices" in read(path.join(runDir("mock-gpt__low__r01"), "response.json"))));
  assert.ok(fs.existsSync(path.join(runDir("mock-gpt__low__r01"), "response.raw.json")));
  const sent = mock.seen.find((s) => s.model === "mock.gpt");
  assert.equal(sent.reasoning_effort, "low");
  assert.equal(sent.stream, true);
  assert.equal(sent.max_completion_tokens, 20000);
});

test("cut-off app", () => {
  const meta = read(path.join(runDir("mock-truncated__low__r01"), "meta.json"));
  assert.equal(meta.stop_reason, "end_turn");
  assert.equal(meta.extraction.complete, false);
});

test("a reply spent entirely on reasoning is saved as a non-delivery", () => {
  const meta = read(path.join(runDir("mock-reasoning-only__low__r01"), "meta.json"));
  assert.equal(meta.stop_reason, "max_tokens");
  assert.equal(meta.extraction.method, "none");
  assert.ok(!fs.existsSync(path.join(runDir("mock-reasoning-only__low__r01"), "output.html")));
});

test("batch refused", async () => {
  const before = mock.seen.length;
  const { out } = await cli(["run", "--config", "test/bench.mock-routes.yaml", "--batch", "--force"]);
  assert.match(out, /batch/i);
  assert.match(out, /mock-gpt/);
  assert.equal(mock.seen.length, before);
});

test("judge and pairwise through a route", async () => {
  // Stand-in checks with real screenshots, so this test doesn't need a browser.
  const shots = { "fixture-reference__fixed__r01": "mock-gpt__low__r01", "fixture-generic__fixed__r01": "mock-generic__low__r01" };
  for (const [fixture, id] of Object.entries(shots)) {
    for (const f of ["empty-desktop.jpg", "filled-desktop.jpg", "filled-mobile.jpg"]) fs.copyFileSync(path.join(ROOT, "results/calibration/runs", fixture, f), path.join(runDir(id), f));
    fs.writeFileSync(path.join(runDir(id), "checks.json"), JSON.stringify({ screenshots: { "empty-desktop": "empty-desktop.jpg", "filled-desktop": "filled-desktop.jpg", "filled-mobile": "filled-mobile.jpg" } }));
  }
  const j = await cli(["judge", "--config", "test/bench.mock-routes.yaml"]);
  assert.equal(j.code, 0, j.out);
  assert.equal(read(path.join(runDir("mock-gpt__low__r01"), "judge.json")).passes[0].review.overall, 7);
  const p = await cli(["pairwise", "--config", "test/bench.mock-routes.yaml", "--pairs", "1"]);
  assert.equal(p.code, 0, p.out);
  const store = read(path.join(OUT, "pairwise", "mock-gpt-medium.json"));
  const judged = store.judgments.filter((x) => x.mode !== "forfeit");
  assert.equal(judged.length, 2);
  assert.ok(judged.every((x) => x.winner));
  assert.equal(mock.seen.filter((s) => s.model === "mock.gpt" && s.images === 4 && s.response_format).length, 2);
});

test("no-HTML runs forfeit pairwise without a judge call", () => {
  const store = read(path.join(OUT, "pairwise", "mock-gpt-medium.json"));
  const forfeits = store.judgments.filter((x) => x.mode === "forfeit");
  // mock-reasoning-only against each delivered run (mock-gpt, mock-generic), both orders
  assert.equal(forfeits.length, 4);
  for (const f of forfeits) {
    assert.notEqual(f.winner, "mock-reasoning-only__low__r01");
    assert.equal(f.factor, "no-delivery");
    assert.equal(f.cost_usd, 0);
  }
});

test("key failure stops the run", async () => {
  const { out } = await cli(["run", "--config", "test/bench.mock-forbidden.yaml"]);
  const dirs = fs.readdirSync(path.join(OUT_FORBIDDEN, "runs"));
  assert.equal(dirs.length, 1, out);
  const meta = read(path.join(OUT_FORBIDDEN, "runs", dirs[0], "meta.json"));
  assert.equal(meta.error.status, 403);
  assert.match(meta.error.message, /\[host\]/);
  assert.doesNotMatch(meta.error.message, /Acme/);
  assert.match(out, /MOCK_ROUTE_KEY/);
  assert.match(out, /Stopping/);
  assert.equal(mock.seen.filter((s) => s.model === "mock.forbidden").length, 1);
});

test("pairwise calibration with a route judge", async () => {
  const committed = fs.statSync(path.join(ROOT, "results/calibration/runs/fixture-reference__fixed__r01/judge.json")).mtimeMs;
  // Another judge's calibration, made earlier: calibrating a new judge must leave it alone.
  const other = path.join(OUT, "calibration", "pairwise", "other-judge-medium.json");
  fs.mkdirSync(path.dirname(other), { recursive: true });
  fs.writeFileSync(other, JSON.stringify({ judge_model: "other-judge", judgments: [] }));
  const { code, out } = await cli(["calibrate", "--pairwise", "--judge", "mock-gpt", "--config", "test/bench.mock-routes.yaml"]);
  assert.equal(code, 0, out);
  assert.match(out, /PASS/);
  assert.ok(fs.existsSync(path.join(OUT, "calibration", "pairwise", "mock-gpt-medium.json")));
  assert.ok(fs.existsSync(other), "another judge's calibration file was deleted");
  assert.equal(fs.statSync(path.join(ROOT, "results/calibration/runs/fixture-reference__fixed__r01/judge.json")).mtimeMs, committed);
});

test("a host that sends no usage: saved once, with null tokens and cost", async () => {
  const { code, out } = await cli(["run", "--config", "test/bench.mock-edge.yaml"]);
  assert.equal(code, 0, out);
  const meta = read(path.join(OUT_EDGE, "runs", "mock-no-usage__low__r01", "meta.json"));
  assert.equal(meta.error, undefined, JSON.stringify(meta.error));
  assert.equal(meta.output_tokens, null);
  assert.equal(meta.thinking_tokens, null);
  assert.equal(meta.cost_usd, null);
  assert.equal(meta.extraction.complete, true);
  assert.equal(mock.seen.filter((s) => s.model === "mock.no-usage").length, 1);
});

test("a missing Anthropic key stops a mixed run before any request", async () => {
  const before = mock.seen.length;
  const { out } = await cli(["run", "--config", "test/bench.mock-mixed.yaml"], { ANTHROPIC_API_KEY: "" });
  assert.match(out, /ANTHROPIC_API_KEY/);
  assert.equal(mock.seen.length, before);
});

test("a route's spending cap stops new runs on that route", async () => {
  const { out } = await cli(["run", "--config", "test/bench.mock-budget.yaml"], { BENCH_ROUTES: "test/routes.mock-budget.yaml" });
  assert.equal(fs.readdirSync(path.join(OUT_BUDGET, "runs")).length, 1, out);
  assert.match(out, /capped/);
  assert.match(out, /cap/i);
  const plan = await cli(["plan", "--config", "test/bench.mock-budget.yaml"], { BENCH_ROUTES: "test/routes.mock-budget.yaml" });
  assert.match(plan.out, /capped/);
  assert.match(plan.out, /Spend by route/);
});

test("pairwise calibration ignores the experiment's pairwise scope", async () => {
  const { code, out } = await cli(["calibrate", "--pairwise", "--judge", "mock-gpt", "--config", "test/bench.mock-scoped.yaml"]);
  assert.equal(code, 0, out);
  assert.match(out, /PASS/);
});

test("a route's batch cap refuses a batch whose estimate passes it", async () => {
  const { out } = await cli(["run", "--config", "test/bench.mock-batch.yaml", "--batch"], { BENCH_ROUTES: "test/routes.mock-batch-capped.yaml", ANTHROPIC_API_KEY: "" });
  assert.match(out, /cap/i);
  assert.ok(!fs.existsSync(path.join(OUT_BATCH, "batches.json")) || JSON.parse(fs.readFileSync(path.join(OUT_BATCH, "batches.json"), "utf8")).length === 0, out);
});

test("a route with a batch module: submit, collect, half-price cost, cleanup", async () => {
  const env = { BENCH_ROUTES: "test/routes.mock-batch.yaml", ANTHROPIC_API_KEY: "" };
  const sub = await cli(["run", "--config", "test/bench.mock-batch.yaml", "--batch"], env);
  assert.equal(sub.code, 0, sub.out);
  const batches = read(path.join(OUT_BATCH, "batches.json"));
  assert.equal(batches.length, 1);
  // The committed record stays neutral: no route name, no module job details (those can name the host).
  assert.equal(batches[0].module, true);
  assert.equal(batches[0].route, undefined);
  assert.equal(batches[0].job, undefined);
  const local = read(path.join(OUT_BATCH, "batches.local.json"));
  assert.equal(local[batches[0].id].id, "fake-1");
  assert.deepEqual(batches[0].custom_ids.sort(), ["mock-batchy__high__r01", "mock-batchy__low__r01"]);
  // First collect: not ended yet, but the job's own state (changed by the module) must be kept.
  const first = await cli(["collect", "--config", "test/bench.mock-batch.yaml"], env);
  assert.equal(first.code, 0, first.out);
  assert.equal(read(path.join(OUT_BATCH, "batches.local.json"))[batches[0].id].polls, 1);
  assert.equal(read(path.join(OUT_BATCH, "batches.json"))[0].collected, false);
  const col = await cli(["collect", "--config", "test/bench.mock-batch.yaml"], env);
  assert.equal(col.code, 0, col.out);
  const meta = read(path.join(OUT_BATCH, "runs", "mock-batchy__low__r01", "meta.json"));
  assert.equal(meta.mode, "batch");
  assert.equal(meta.cost_usd, (2000 * 1 + 10000 * 4) / 1e6 / 2);
  assert.equal(meta.extraction.complete, true);
  const done = read(path.join(OUT_BATCH, "batches.json"))[0];
  assert.equal(done.collected, true);
  assert.deepEqual(done.request_counts, { succeeded: 2, errored: 0 });
  assert.equal(done.job, undefined);
  const state = read(path.join(OUT_BATCH, "fake-state.json"));
  assert.equal(state.jobs["fake-1"].cleaned, true);
  assert.deepEqual(state.jobs["fake-1"].efforts.sort(), ["high", "low"]);
});

test("a route's cap counts batches still open", async () => {
  fs.rmSync(OUT_BATCH, { recursive: true, force: true });
  const env = { BENCH_ROUTES: "test/routes.mock-batch-capped2.yaml", ANTHROPIC_API_KEY: "" };
  const one = await cli(["run", "--config", "test/bench.mock-batch.yaml", "--batch", "--efforts", "low"], env);
  assert.equal(read(path.join(OUT_BATCH, "batches.json")).length, 1, one.out);
  const two = await cli(["run", "--config", "test/bench.mock-batch.yaml", "--batch", "--efforts", "high"], env);
  assert.match(two.out, /cap/i);
  assert.equal(read(path.join(OUT_BATCH, "batches.json")).length, 1, two.out);
});

test("a capped route whose host reports no usage stops after the first unknown cost", async () => {
  const { out } = await cli(["run", "--config", "test/bench.mock-nousage-capped.yaml"], { BENCH_ROUTES: "test/routes.mock-nousage-capped.yaml" });
  assert.equal(fs.readdirSync(path.join(OUT_QUIET, "runs")).length, 1, out);
  assert.match(out, /unknown/i);
});

test("collect survives misbehaving batch modules, and nothing a module returns leaks into results", async () => {
  const env = { BENCH_ROUTES: "test/routes.mock-batch-multi.yaml", ANTHROPIC_API_KEY: "" };
  const sub = await cli(["run", "--config", "test/bench.mock-batch-multi.yaml", "--batch"], env);
  assert.equal(sub.code, 0, sub.out);
  const ids = read(path.join(OUT_MULTI, "batches.json")).map((b) => b.id);
  for (const id of ids) assert.doesNotMatch(id, /projects|locations|123456789012/);
  // A record whose local job details are gone is skipped, not fatal.
  const local = read(path.join(OUT_MULTI, "batches.local.json"));
  const recs = read(path.join(OUT_MULTI, "batches.json"));
  const goodId = recs.find((b) => b.model === "mock-good").id;
  fs.writeFileSync(path.join(OUT_MULTI, "batches.local.json"), JSON.stringify(Object.fromEntries(Object.entries(local).filter(([k]) => k !== goodId))));
  await cli(["collect", "--config", "test/bench.mock-batch-multi.yaml"], env); // first poll: not ended
  const col = await cli(["collect", "--config", "test/bench.mock-batch-multi.yaml"], env);
  assert.equal(col.code, 0, col.out);
  const after = read(path.join(OUT_MULTI, "batches.json"));
  const by = (m) => after.find((b) => b.model === m);
  assert.equal(by("mock-bad").collected, false);      // status throws every time: stays open
  assert.equal(by("mock-good").collected, false);     // local job missing: skipped
  assert.equal(by("mock-cleanfail").collected, true); // cleanup threw after results were saved
  assert.equal(by("mock-leaky").collected, true);
  assert.match(col.out, /status failed/);
  const ok = read(path.join(OUT_MULTI, "runs", "mock-leaky__low__r01", "meta.json"));
  assert.equal(ok.model_returned, "mock-leaky");
  const bad = read(path.join(OUT_MULTI, "runs", "mock-leaky__high__r01", "meta.json"));
  for (const leak of [/127\.0\.0\.1/, /vendor\.raw-model/, /us-east-9/, /123456789012/]) assert.doesNotMatch(bad.error.message, leak);
  assert.doesNotMatch(JSON.stringify(after), /projects\/|123456789012/);
});

test("pairwise --batch through a route's batch module: cap, submit, no resubmit, collect", async () => {
  fs.rmSync(OUT_BATCH, { recursive: true, force: true });
  const env = { BENCH_ROUTES: "test/routes.mock-batch.yaml", ANTHROPIC_API_KEY: "" };
  const cfg = ["--config", "test/bench.mock-batch.yaml"];
  assert.equal((await cli(["run", ...cfg, "--batch"], env)).code, 0);
  await cli(["collect", ...cfg], env); // first poll: not ended
  await cli(["collect", ...cfg], env);
  // Stand-in checks with real screenshots, so this test doesn't need a browser.
  const shots = { "fixture-reference__fixed__r01": "mock-batchy__low__r01", "fixture-generic__fixed__r01": "mock-batchy__high__r01" };
  for (const [fixture, id] of Object.entries(shots)) {
    for (const f of ["filled-desktop.jpg", "filled-mobile.jpg"]) fs.copyFileSync(path.join(ROOT, "results/calibration/runs", fixture, f), path.join(OUT_BATCH, "runs", id, f));
    fs.writeFileSync(path.join(OUT_BATCH, "runs", id, "checks.json"), JSON.stringify({ screenshots: { "filled-desktop": "filled-desktop.jpg", "filled-mobile": "filled-mobile.jpg" } }));
  }
  const pairwiseBatches = () => read(path.join(OUT_BATCH, "batches.json")).filter((b) => b.kind === "pairwise");

  // A capped route refuses a batch whose estimate passes the cap (generation already spent more than it).
  const capped = await cli(["pairwise", ...cfg, "--batch"], { ...env, BENCH_ROUTES: "test/routes.mock-batch-capped.yaml" });
  assert.match(capped.out, /cap/i);
  assert.equal(pairwiseBatches().length, 0, capped.out);

  const sub = await cli(["pairwise", ...cfg, "--batch"], env);
  assert.equal(sub.code, 0, sub.out);
  assert.equal(pairwiseBatches().length, 1, sub.out);
  const rec = pairwiseBatches()[0];
  assert.equal(rec.module, true);
  assert.equal(rec.model, "mock-batchy");
  assert.deepEqual(rec.judge, { model: "mock-batchy", effort: "medium", key: "mock-batchy-medium" });
  assert.equal(rec.custom_ids.length, 2);
  assert.ok(rec.estimate_usd > 0);
  assert.equal(rec.job, undefined);
  // Each request carried both submissions' screenshots (four images) and the verdict schema.
  const job = read(path.join(OUT_BATCH, "fake-state.json")).jobs[read(path.join(OUT_BATCH, "batches.local.json"))[rec.id].id];
  assert.deepEqual(job.images, [4, 4]);
  assert.deepEqual(job.formats, ["json_schema", "json_schema"]);
  assert.deepEqual(job.efforts, ["medium", "medium"]);

  // Judgments still in an open batch aren't submitted again.
  const again = await cli(["pairwise", ...cfg, "--batch"], env);
  assert.match(again.out, /0 judgments to make/);
  assert.equal(pairwiseBatches().length, 1, again.out);

  await cli(["collect", ...cfg], env); // first poll: not ended
  const col = await cli(["collect", ...cfg], env);
  assert.equal(col.code, 0, col.out);
  assert.equal(pairwiseBatches()[0].collected, true);
  const store = read(path.join(OUT_BATCH, "pairwise", "mock-batchy-medium.json"));
  assert.equal(store.judgments.length, 2);
  for (const j of store.judgments) {
    assert.equal(j.mode, "batch");
    assert.ok(j.winner && j.winner !== "tie");
    assert.equal(j.cost_usd, (9000 * 1 + 1000 * 4) / 1e6 / 2);
  }
  const jobId = read(path.join(OUT_BATCH, "batches.local.json"))[rec.id].id;
  assert.equal(read(path.join(OUT_BATCH, "fake-state.json")).jobs[jobId].cleaned, true);

  // Past the route's max_mb, a submission is split into several batches, each with its share of the estimate.
  const split = await cli(["pairwise", ...cfg, "--batch", "--force"], { ...env, BENCH_ROUTES: "test/routes.mock-batch-split.yaml" });
  assert.equal(split.code, 0, split.out);
  const parts = pairwiseBatches().slice(1);
  assert.equal(parts.length, 2, split.out);
  assert.deepEqual(parts.map((b) => b.custom_ids.length), [1, 1]);
  assert.equal(parts[0].estimate_usd, parts[1].estimate_usd);
  assert.ok(parts.every((b) => b.judge.key === "mock-batchy-medium"));
  await cli(["collect", ...cfg], env);
  await cli(["collect", ...cfg], env);
  assert.ok(pairwiseBatches().every((b) => b.collected));
  assert.equal(read(path.join(OUT_BATCH, "pairwise", "mock-batchy-medium.json")).judgments.length, 2);
});

test("plan reports a missing route key", async () => {
  const { out } = await cli(["plan", "--config", "test/bench.mock-routes.yaml"], { MOCK_ROUTE_KEY: "" });
  assert.match(out, /MOCK_ROUTE_KEY/);
});

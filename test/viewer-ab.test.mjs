// The viewer's blind A/B tab can serve the pairs every pairwise judge compared, so your votes line up with theirs.
// Runs the current src/viewer.html against the data embedded in a committed report.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const REPORT = path.join(ROOT, "results", "even-keel-vendors", "report.html");

function benchData() {
  const s = fs.readFileSync(REPORT, "utf8");
  const i = s.indexOf("const BENCH = ") + "const BENCH = ".length;
  return s.slice(i, s.indexOf(";\n", i));
}

async function openViewer(votes = []) {
  const tpl = fs.readFileSync(path.join(ROOT, "src", "viewer.html"), "utf8");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eb-viewer-"));
  const file = path.join(dir, "report.html");
  fs.writeFileSync(file, tpl.replace("/*__BENCH_DATA__*/null", () => benchData()));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  // Stub storage so the test controls which pairs count as already voted.
  await page.addInitScript((v) => {
    const store = new Map([["effort-bench:ab:even-keel-vendors", JSON.stringify(v)], ["effort-bench:ab-blind", "on"]]);
    Object.defineProperty(window, "localStorage", { value: {
      getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, x) => store.set(k, String(x)), removeItem: (k) => store.delete(k),
    } });
  }, votes);
  await page.goto(`file://${file}`);
  await page.click('[data-tab="ab"]');
  return { page, close: async () => { await browser.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
}

// Pairs every judge compared, where both apps have HTML to show.
function judgedPairs() {
  const B = JSON.parse(benchData());
  const html = new Set(B.runs.filter((r) => r.html).map((r) => r.id));
  const sets = B.pairwise_judges.map((j) => new Set(j.verdicts.map((v) => `${v.lo}|${v.hi}`)));
  return [...sets[0]].filter((k) => sets.every((s) => s.has(k)) && k.split("|").every((id) => html.has(id)));
}
const keyOf = (pair) => [...pair].sort().join("|");

test("the judged-pairs pool shows only pairs every judge compared", async () => {
  const judged = new Set(judgedPairs());
  const { page, close } = await openViewer();
  try {
    await page.selectOption("#ab-pool", "judged");
    for (let i = 0; i < 25; i++) {
      const pair = await page.evaluate(() => abState.pair);
      assert.ok(judged.has(keyOf(pair)), `${pair.join(" vs ")} was not compared by every judge`);
      await page.keyboard.press("s"); // skip draws the next pair
    }
  } finally { await close(); }
});

test("the judged-pairs pool skips pairs you already voted on", async () => {
  const judged = judgedPairs();
  const left = new Set(judged.slice(0, 2));
  const votes = judged.slice(2).map((k, n) => { const [a, b] = k.split("|"); return { a, b, winner: "a", pool: "judged", at: new Date(n * 1000).toISOString() }; });
  const { page, close } = await openViewer(votes);
  try {
    await page.selectOption("#ab-pool", "judged");
    for (let i = 0; i < 10; i++) {
      const pair = await page.evaluate(() => abState.pair);
      assert.ok(left.has(keyOf(pair)), `${pair.join(" vs ")} was already voted on`);
      await page.keyboard.press("s");
    }
  } finally { await close(); }
});

test("the judged-pairs pool says so when every judged pair has your vote", async () => {
  const votes = judgedPairs().map((k, n) => { const [a, b] = k.split("|"); return { a, b, winner: "b", pool: "judged", at: new Date(n * 1000).toISOString() }; });
  const { page, close } = await openViewer(votes);
  try {
    await page.selectOption("#ab-pool", "judged");
    assert.match(await page.textContent("#ab-pair"), /voted on every pair the judges compared/);
  } finally { await close(); }
});

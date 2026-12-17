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

// The committed report's data; a ballot given replaces its own, and null leaves it with none.
function withBallot(ballot) {
  if (ballot === undefined) return benchData();
  const B = JSON.parse(benchData());
  if (ballot) B.ballot = ballot; else delete B.ballot;
  return JSON.stringify(B).replace(/</g, "\\u003c").split("\u2028").join("\\u2028").split("\u2029").join("\\u2029");
}

async function openViewer(votes = [], ballot = undefined) {
  const tpl = fs.readFileSync(path.join(ROOT, "src", "viewer.html"), "utf8");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eb-viewer-"));
  const file = path.join(dir, "report.html");
  fs.writeFileSync(file, tpl.replace("/*__BENCH_DATA__*/null", () => withBallot(ballot)));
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
      await page.keyboard.press("x"); // skip draws the next pair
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
      await page.keyboard.press("x");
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

// Six ballot pairs with apps on both sides. The first was already voted on in another pool, as a block C
// repeat is: the ballot must still serve it.
function sampleBallot() {
  const ids = JSON.parse(benchData()).runs.filter((r) => r.html).map((r) => r.id).sort();
  return [0, 2, 4, 6, 8, 10].map((i) => [ids[i], ids[i + 1]]);
}

test("the ballot pool is the default and serves each ballot pair exactly once", async () => {
  const ballot = sampleBallot();
  const earlier = [{ a: ballot[0][1], b: ballot[0][0], winner: "a", pool: "any", at: "2026-11-30T00:00:00.000Z" }];
  const { page, close } = await openViewer(earlier, ballot);
  try {
    assert.equal(await page.inputValue("#ab-pool"), "ballot");
    const served = [];
    for (let i = 0; i < ballot.length; i++) {
      served.push(keyOf(await page.evaluate(() => abState.pair)));
      await page.keyboard.press("a");
      await page.keyboard.press("Space");
    }
    assert.deepEqual([...served].sort(), ballot.map(keyOf).sort());
    assert.match(await page.textContent("#ab-pair"), /voted on every pair in the ballot/);
    const votes = await page.evaluate(() => loadVotes());
    assert.equal(votes.filter((v) => v.pool === "ballot").length, ballot.length);
    assert.match(await page.textContent("#ab-count"), new RegExp(`${ballot.length} of ${ballot.length} ballot pairs done`));
  } finally { await close(); }
});

test("a ballot resumes where you left off", async () => {
  const ballot = sampleBallot();
  const done = ballot.slice(0, 4).map(([a, b], n) => ({ a, b, winner: "b", pool: "ballot", at: new Date(n * 1000).toISOString() }));
  const { page, close } = await openViewer(done, ballot);
  try {
    const left = new Set(ballot.slice(4).map(keyOf));
    for (let i = 0; i < 10; i++) {
      assert.ok(left.has(keyOf(await page.evaluate(() => abState.pair))));
      await page.keyboard.press("x");
    }
  } finally { await close(); }
});

test("a report without a ballot offers no ballot pool", async () => {
  const { page, close } = await openViewer([], null);
  try {
    // A count, not the element handle: a failing assert would try to print the handle's whole object graph.
    assert.equal(await page.locator('#ab-pool option[value="ballot"]').count(), 0);
  } finally { await close(); }
});

test("the vote keys: A left, S tie, D right, X skip, Space next", async () => {
  const { page, close } = await openViewer([], sampleBallot());
  try {
    // Plain values only: a failing assert would otherwise print whole page objects.
    const state = () => page.evaluate(() => ({ pair: abState.pair.join("|"), voted: abState.voted, winners: loadVotes().map((v) => v.winner) }));
    const first = await state();
    await page.keyboard.press("Space"); // nothing to move on from before a vote
    assert.equal((await state()).pair, first.pair);
    await page.keyboard.press("x"); // skip: a new pair, no vote
    const second = await state();
    assert.notEqual(second.pair, first.pair);
    assert.deepEqual(second.winners, []);
    for (const [key, winner] of [["a", "a"], ["s", "tie"], ["d", "b"]]) {
      await page.keyboard.press(key);
      await page.keyboard.press("b"); // the old keys do nothing
      await page.keyboard.press("t");
      const s = await state();
      assert.equal(s.voted, true);
      assert.equal(s.winners.at(-1), winner);
      await page.keyboard.press("Space");
      assert.equal((await state()).voted, false);
    }
    assert.deepEqual((await state()).winners, ["a", "tie", "b"]);
    // A clicked vote leaves focus on its button: Space must move on without also pressing it again.
    await page.click('[data-vote="a"]');
    await page.keyboard.press("Space");
    const after = await state();
    assert.equal(after.voted, false);
    assert.deepEqual(after.winners, ["a", "tie", "b", "a"]);
  } finally { await close(); }
});

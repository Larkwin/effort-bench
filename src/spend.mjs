// Spend per route (which endpoint served each call), read back from an experiment's files: generations
// (meta.json), scores (judge.json) and pairwise judgments. Routes can be paid in different ways, so `plan`
// shows them apart, and a route can carry its own spending cap (budget_usd in routes.local.yaml).
import fs from "node:fs";
import path from "node:path";
import { readJson, log, usd } from "./util.mjs";
import { routeFor } from "./routes.mjs";

const round = (x) => Math.round(x * 1e6) / 1e6;

export function routeNameOf(cfg, modelId) {
  const m = [...(cfg.models || []), ...(cfg.judges || [])].find((x) => x.id === modelId);
  if (m?.route?.name) return m.route.name;
  // A judge named only in judge.model (or pairwise.model) isn't in either list: ask the route table.
  if (cfg._routes?.models?.[modelId]) { try { return routeFor(modelId, cfg._routes).name; } catch {} }
  return /^claude-/.test(modelId || "") ? "anthropic" : "unknown";
}

// Estimated cost of batches submitted through a route's batch module and not collected yet, by route.
export function pendingByRoute(cfg) {
  const out = new Map();
  for (const b of readJson(path.join(cfg._dir || "", "batches.json"), []) || []) {
    if (b.collected || !b.module || !b.estimate_usd) continue;
    const name = routeNameOf(cfg, b.model);
    out.set(name, round((out.get(name) || 0) + b.estimate_usd));
  }
  return out;
}

export function spendByRoute(cfg) {
  const out = new Map();
  const add = (modelId, part, cost) => {
    const name = routeNameOf(cfg, modelId);
    const t = out.get(name) || { generation: 0, scoring: 0, pairwise: 0, unknown: 0, total: 0 };
    if (cost == null) t.unknown++;
    else { t[part] = round(t[part] + cost); t.total = round(t.total + cost); }
    out.set(name, t);
  };
  const runsDir = cfg._runsDir;
  if (runsDir && fs.existsSync(runsDir)) for (const id of fs.readdirSync(runsDir).filter((d) => d.includes("__"))) {
    const meta = readJson(path.join(runsDir, id, "meta.json"));
    if (meta?.model && !meta.error) add(meta.model, "generation", meta.cost_usd ?? null);
    const judge = readJson(path.join(runsDir, id, "judge.json"));
    for (const p of judge?.passes || []) add(judge.judge_model || cfg.judge?.model, "scoring", p.cost_usd ?? null);
  }
  const pwDir = path.join(cfg._dir || "", "pairwise");
  if (cfg._dir && fs.existsSync(pwDir)) for (const f of fs.readdirSync(pwDir).filter((x) => x.endsWith(".json"))) {
    const store = readJson(path.join(pwDir, f), { judgments: [] });
    for (const j of store.judgments || []) if (j.mode !== "forfeit") add(store.judge_model, "pairwise", j.cost_usd ?? null);
  }
  return out;
}

// Per-route caps for one command: `over(model)` says whether to start another call on its route, `add`
// counts what a finished call cost. A cap is checked before each call starts, so calls already in flight
// can take a route slightly past it.
export function routeCaps(cfg) {
  // Spent so far, plus what open batches on the route are estimated to cost.
  const pending = pendingByRoute(cfg);
  const spent = new Map([...spendByRoute(cfg)].map(([k, v]) => [k, v.total + (pending.get(k) || 0)]));
  for (const [k, v] of pending) if (!spent.has(k)) spent.set(k, v);
  const told = new Set(), blind = new Set();
  return {
    over(model) {
      const r = model?.route;
      if (r?.budgetUsd == null) return false;
      if (blind.has(r.name)) return true;
      if ((spent.get(r.name) || 0) < r.budgetUsd) return false;
      if (!told.has(r.name)) { told.add(r.name); log(`Route ${r.name} reached its spending cap of ${usd(r.budgetUsd)} (spent ${usd(spent.get(r.name))}); not starting more calls on it.`); }
      return true;
    },
    add(model, cost) {
      const r = model?.route;
      if (!r?.name) return;
      // A capped route whose host doesn't report usage can't be held to its cap, so it stops.
      if (cost == null && r.budgetUsd != null) {
        if (!blind.has(r.name)) { blind.add(r.name); log(`Route ${r.name} returned a call with unknown cost, so its cap can't be enforced; not starting more calls on it.`); }
        return;
      }
      if (cost) spent.set(r.name, (spent.get(r.name) || 0) + cost);
    },
  };
}

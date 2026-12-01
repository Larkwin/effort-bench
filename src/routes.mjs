// Where each model is served. Claude models go to the Anthropic API by default. Any other model needs an
// entry in a local route table, routes.local.yaml (gitignored; see routes.example.yaml), or the file named
// by BENCH_ROUTES. The table says which endpoint serves the model, which environment variable holds its
// key, and the ID that endpoint expects. Endpoints, accounts and keys stay out of the repository: committed
// configs and results only ever use a model's canonical name.
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { ROOT } from "./util.mjs";

export const KINDS = ["anthropic", "openai-compatible"];
const ANTHROPIC = { kind: "anthropic", base_url: null, key_env: "ANTHROPIC_API_KEY" };

export function loadRoutes(file) {
  const fromEnv = file === undefined && process.env.BENCH_ROUTES;
  file ??= process.env.BENCH_ROUTES || path.join(ROOT, "routes.local.yaml");
  if (!fs.existsSync(file)) {
    if (fromEnv) throw new Error(`BENCH_ROUTES points to ${file}, which doesn't exist.`);
    return { routes: {}, models: {}, scrub: [], file: null };
  }
  const t = YAML.parse(fs.readFileSync(file, "utf8")) || {};
  return { routes: t.routes || {}, models: t.models || {}, scrub: t.scrub || [], file };
}

export function routeFor(modelId, table) {
  const m = table.models?.[modelId];
  const name = m?.route || "anthropic";
  const r = name === "anthropic" ? { ...ANTHROPIC, ...(table.routes?.anthropic || {}) } : table.routes?.[name];
  if (!r) throw new Error(`Unknown route "${name}" for ${modelId}. Add it under routes: in ${table.file || "routes.local.yaml"}.`);
  return {
    kind: r.kind || "anthropic",
    name,
    baseUrl: r.base_url || null,
    keyEnv: r.key_env || ((r.kind || "anthropic") === "anthropic" ? ANTHROPIC.key_env : null),
    id: m?.id || modelId,
    extra: r.extra || {},
    price: m?.price || null,
    maxTokens: m?.max_tokens ?? null,
    scrub: table.scrub || [],
    keyCommand: r.key_command || null,
    headers: r.headers || {},
    batch: r.batch || null,
    budgetUsd: r.budget_usd ?? null,
  };
}

// Replaces every route's host and every `scrub:` term with "[host]", for text that may be written to results.
export function scrubber(table) {
  const terms = new Set(table.scrub || []);
  for (const r of Object.values(table.routes || {})) {
    if (!r.base_url) continue;
    try {
      const u = new URL(r.base_url);
      terms.add(u.host); terms.add(u.hostname);
      // Distinctive parts of the host name too (a service or company name can appear on its own).
      for (const part of u.hostname.split(/[.-]/)) if (part.length >= 5 && !/^\d+$/.test(part)) terms.add(part);
    } catch {}
  }
  const list = [...terms].filter(Boolean).sort((a, b) => b.length - a.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = list.length ? new RegExp(list.map(esc).join("|"), "gi") : null;
  return (text) => {
    let t = String(text ?? "");
    if (re) t = t.replace(re, "[host]");
    // Cloud region codes (e.g. xx-east-1, xx-gov-west-2) and 12-digit account numbers.
    return t.replace(/\b[a-z]{2}(?:-gov)?-[a-z]+-\d\b/g, "[region]").replace(/\b\d{12}\b/g, "[account]");
  };
}

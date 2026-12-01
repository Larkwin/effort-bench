// Routes each model to the provider that serves it. A model's route (src/routes.mjs) says which kind of
// endpoint serves it: "anthropic" (the default, for Claude) or "openai-compatible" (anything that speaks
// Chat Completions, configured in the local route table). See docs/providers.md.
import anthropic from "./anthropic.mjs";
import openaiCompatible from "./openai-compatible.mjs";

const PROVIDERS = { anthropic, "openai-compatible": openaiCompatible };

export const providerName = (model) => model?.route?.kind || model?.provider || "anthropic";
export const isImplemented = (model) => providerName(model) in PROVIDERS;

export function providerFor(model) {
  const name = providerName(model);
  const p = PROVIDERS[name];
  if (!p) throw new Error(`Provider "${name}" (for ${model?.id ?? "this model"}) isn't implemented yet. See docs/providers.md.`);
  return p;
}

// Why this model can't be called right now, or null. The Anthropic client checks its own key when it starts,
// as it always has; other routes need their key variable set (in .env or the shell).
export function routeProblem(model) {
  if (model?.route?.problem) return model.route.problem;
  if (!isImplemented(model)) return `Provider "${providerName(model)}" (for ${model?.id}) isn't implemented. See docs/providers.md.`;
  const env = model?.route?.keyEnv;
  if (providerName(model) !== "anthropic" && !model.route?.keyCommand && !env) return `Route ${model.route?.name} has no key_env or key_command, so ${model.id} has no key.`;
  if (providerName(model) !== "anthropic" && !model.route?.keyCommand && env && !process.env[env]) return `Set ${env} (in .env or the shell) to use ${model.id}.`;
  return null;
}

// A 401/403 from a route means its key is wrong, expired or used in the wrong region: every later request
// would fail the same way, so runs stop instead of recording an error for each one.
export const keyRefused = (model, err) => (err?.status === 401 || err?.status === 403) && providerName(model) !== "anthropic";
export const refusedMessage = (model, err) => `Key for ${model.id} was refused (${err.status}); check ${model.route?.keyEnv}. Stopping.`;

// The provider's own effort setting for one of the bench's levels (low … max), or null when the model
// doesn't offer that level, in which case the cell is left out of the plan rather than faked.
// A config entry can map levels explicitly: efforts: { low: <native>, medium: <native>, xhigh: null }.
export function nativeEffort(model, level) {
  if (model?.efforts && typeof model.efforts === "object" && Object.hasOwn(model.efforts, level)) return model.efforts[level];
  const p = PROVIDERS[providerName(model)];
  return !p || p.efforts.includes(level) ? level : null;
}

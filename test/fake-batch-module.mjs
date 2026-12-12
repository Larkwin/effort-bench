// A stand-in batch module for the tests: the interface a route's `batch.module` implements. It keeps its
// state in a JSON file (options.state), since submit and collect run in separate processes. Options can
// make it misbehave, to test the harness's guards: fail_status, fail_cleanup, leaky.
import fs from "node:fs";
import path from "node:path";

const load = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : { jobs: {} });
const save = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(s, null, 2)); };

export async function submit({ requests, options }) {
  const s = load(options.state);
  const n = Object.keys(s.jobs).length + 1;
  // A leaky module returns a host resource path as its job id; the harness must not publish it.
  const id = options.leaky ? `projects/123456789012/locations/x/jobs/${n}` : `fake-${n}`;
  const images = (r) => (Array.isArray(r.params.messages[0].content) ? r.params.messages[0].content.filter((b) => b.type === "image").length : 0);
  s.jobs[id] = { ids: requests.map((r) => r.custom_id), efforts: requests.map((r) => r.params.output_config?.effort ?? null), images: requests.map(images), formats: requests.map((r) => r.params.output_config?.format?.type ?? null), cleaned: false };
  save(options.state, s);
  return { id, created_at: new Date().toISOString() };
}

export async function status({ job, options }) {
  if (options.fail_status) throw new Error("status failed: the host refused");
  // The first poll starts a "second round" (as a module following continuations would) and isn't done yet.
  job.polls = (job.polls || 0) + 1;
  if (job.polls === 1) return { ended: false, state: "RUNNING (round 2)", counts: {} };
  return { ended: true, state: "SUCCEEDED", counts: { succeeded: 2, errored: 0 }, ended_at: new Date().toISOString(), created_at: job.created_at };
}

export async function* results({ job, model, options }) {
  const html = fs.readFileSync(new URL("../fixtures/reference.html", import.meta.url), "utf8");
  for (const id of load(options.state).jobs[job.id].ids) {
    // A pairwise request (custom id pw__… or pwh__…) gets a verdict: submission 1 wins.
    if (/^pwh?__/.test(id)) {
      const verdict = { winner: "1", strength: "clear", deciding_factor: "brand", evidence: "Submission 1 follows the brand." };
      yield { custom_id: id, result: { type: "succeeded", message: { id: null, type: "message", role: "assistant", model: model.id, content: [{ type: "text", text: JSON.stringify(verdict) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 9000, output_tokens: 1000 } } } };
      continue;
    }
    if (options.leaky && id.includes("__high__")) {
      yield { custom_id: id, result: { type: "errored", error: { error: { message: "vendor.raw-model failed at 127.0.0.1:8788 in us-east-9 for account 123456789012" } } } };
      continue;
    }
    yield { custom_id: id, result: { type: "succeeded", message: { id: null, type: "message", role: "assistant", model: options.leaky ? "vendor.raw-model" : model.id, content: [{ type: "thinking", thinking: "Planned." }, { type: "text", text: html }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 2000, output_tokens: 10000, output_tokens_details: { thinking_tokens: 6000 } } } } };
  }
}

export async function cleanup({ job, options }) {
  if (options.fail_cleanup) throw new Error("cleanup failed");
  const s = load(options.state);
  s.jobs[job.id].cleaned = true;
  save(options.state, s);
}

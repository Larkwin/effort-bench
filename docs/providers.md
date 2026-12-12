# Other providers

The goal is to put other vendors' models through the same brief, checks, judges and blind votes, as contestants, judges, or both. Claude models use the Anthropic API. Any model served behind an OpenAI-compatible Chat Completions endpoint can join through the local route table. This note covers how that works, what the adapter guarantees, and the decisions behind it.

## How it works

- **Two kinds of endpoint.** `src/providers/anthropic.mjs` (the Anthropic SDK, unchanged) and `src/providers/openai-compatible.mjs` (Chat Completions with a bearer key). `src/providers/index.mjs` picks one per model.
- **The route table is local.** `routes.local.yaml` (gitignored; copy `routes.example.yaml`, or point `BENCH_ROUTES` at another file) lists each endpoint (`kind`, `base_url`, `key_env`, optional `extra` request fields) and maps each model's canonical name to a route and the ID that route expects, with optional `price` and `max_tokens` overrides. Keys go in `.env` (gitignored). A model with no entry uses the Anthropic API under its own name, so existing configs need nothing.
- **Committed configs and results use canonical names only.** `meta.json` records the endpoint kind (`anthropic` or `openai-compatible`), never which endpoint. `response.json` holds the reply translated to the Anthropic shape; the endpoint's raw reply is kept beside it as `response.raw.json`, which is gitignored. Error text written to results has each route's host, and any `scrub:` terms, replaced with `[host]`.
- **Effort levels can be mapped per model.** The bench's levels are `low` … `max`. A model can map them to its own values, with `null` for a level it doesn't offer (the cell is left out, not faked), or set `efforts: none` if it has no effort setting: it then runs once per repeat at the level `default`, with no effort sent.
  ```yaml
  - id: <canonical model name>
    label: <label>
    price: { input: 1.00, output: 4.00 }       # USD per million tokens
    efforts: { low: <native>, medium: <native>, high: <native>, xhigh: null }
  ```
- **Judges are interchangeable.** Any model with a route can score (`judge.model`) or judge pairs (`pairwise --judge`). Each judge keeps its own results file, and `pairwise --compare` puts them side by side. `calibrate --pairwise --judge <name>` checks a new judge on the three fixtures first.
- **Request headers.** A route's `headers` are sent with every request, e.g. to pick a discounted service tier where an endpoint offers one; set that model's `price` override in the route table to match.
- **Keys that expire.** Instead of `key_env`, a route can name a `key_command` that prints a short-lived key; it is run when needed and its output cached for 45 minutes.
- **Spend per route.** Routes can be paid differently, so `plan` shows spend so far (generation, scoring, pairwise) and generation still to do for each route, on the console only. A route's `budget_usd` caps it: once the route has cost that much in the experiment, no new calls start on it (calls already running finish).
- **`doctor`** sends one tiny request per route; **`plan`** lists any model it can't run yet and why (unknown route, key not set).

## What the openai-compatible adapter guarantees

The harness's internal format is the Anthropic Messages format, so checks, judging, the report and the viewer don't change. The adapter (`src/providers/openai-translate.mjs`) translates both ways:

| Internal | Chat Completions |
|---|---|
| `max_tokens` | `max_completion_tokens` |
| `output_config.effort` | `reasoning_effort` (left out for `default`) |
| `output_config.format` (JSON schema) | `response_format` json_schema, `strict: true` |
| base64 image blocks | `image_url` data URLs |
| `thinking` | dropped |

Replies come back with any reasoning text (`reasoning_content`, `reasoning`, or inline `<reasoning>` tags) as a `thinking` block, `finish_reason` mapped to `end_turn` / `max_tokens` / `refusal`, and usage as `input_tokens`, `output_tokens` and `output_tokens_details.thinking_tokens`. Hosts differ on whether `completion_tokens` includes reasoning; when the reported total shows it was counted separately, it is added back, so `output_tokens` is always everything the model generated. A host that doesn't report thinking tokens gives `null`, shown as "not reported", never 0. Streams carry timing events like the Anthropic stream, so latency and time to first text are recorded.

Things that differ by endpoint and are handled in the harness rather than assumed:

- **Stop reasons can't be trusted to flag a cut-off app.** Completeness comes from the extracted HTML (`</html>` present). Cut-off apps are judged on what they delivered; a run with no HTML at all loses its pairwise comparisons without a judge call.
- **Some models default to their highest effort**, so effort is always sent unless the model runs at `default`.
- **A 401 or 403 stops the run** (an expired or wrong-region key would fail every request) instead of recording an error per run.
- **Batches:** `--batch` uses the Messages Batches API for Anthropic models. A route can name a batch module (`batch: { module: <path>, ... }` in the route table) for an endpoint with its own batch service; the module turns the harness's requests into that service's jobs and its results back into messages (the interface is documented in `src/batch.mjs`). Modules for specific endpoints can live in the gitignored `local/` folder. This covers generation and pairwise judging (`pairwise --batch` with a route judge; its requests carry the four screenshots and the verdict schema). Submissions larger than the batch block's `max_mb` (default 100) go up as several jobs. A route's `budget_usd` is checked against the batch's estimate before anything is submitted. Other models are refused with a list.

## Decisions for any cross-vendor experiment

1. **Which models, through which endpoints,** and a key for each. Most need only a route entry; an endpoint that doesn't speak Chat Completions needs its own adapter, tested against a local mock as `test/mock-openai.mjs` does for this one.
2. **What "effort" means across vendors.** The levels have the same names but aren't equivalent. Options:
   - Map them by name and report each vendor's own label.
   - Compare settings by thinking tokens actually spent, which the bench already records.

   The question was about effort, so this choice shapes the findings.
3. **Who judges.** With other vendors in the field, a Claude-only judge panel has an obvious bias question. Use at least one non-Claude judge, and keep the same judges for every contestant.
4. **What the judges see.** Today they get screenshots only, or screenshots plus source. Both work for any vendor, but each judge model needs image input and reliable JSON output.
5. **Output caps and timeouts.** The bench gives every model the same output allowance (`generation.max_tokens`). A model whose endpoint caps output lower gets a `max_tokens` override in the route table, recorded per run in `meta.json`; the write-up should note it.
6. **Run names.** Short model names must be unique across providers, and the longest run id must fit the 64-character batch id limit.

"""Follow-up B, the drift check (docs/round-two-rules.md, decided 2026-12-16 before its data).

Did Opus 5.5 and Sonnet 5.5 change between October, when this round's Claude apps were made, and December? Every
October app (r01-r05, copied from even-keel-vendors) is judged against every December app (r06-r10) made with the
same brief, prompt and settings: 25 pairs a model, both orders, five judges.

Reported, per the rule: for each model, the share of pairs the December apps win (both orders combined into one
verdict per pair, ties half, as in the main analysis), the mean of the five judges, with a 95% interval from
resampling each side's five apps. If the interval leaves out 50%, the model's apps changed; otherwise no change was
detected with five apps a side.

Run: python3 analysis/drift_numbers.py
"""
import collections, random, statistics as st
from lib import load_judgments, verdicts, score, model

EXP = "even-keel-drift"
JUDGES = ["opus-5-5-medium", "gpt-6-2-sol-medium", "grok-4-7-medium", "kimi-k3-1-medium", "gemini-4-neon-medium"]
LABEL = {"opus-5-5-medium": "Opus 5.5", "gpt-6-2-sol-medium": "GPT-6.2 Sol", "grok-4-7-medium": "Grok 4.7",
         "kimi-k3-1-medium": "Kimi K3.1", "gemini-4-neon-medium": "Gemini 4 Neon"}
MODELS = {"opus-5-5": "Opus 5.5", "sonnet-5-5": "Sonnet 5.5"}
B, rng = 1000, random.Random(20261216)
pct = lambda x: f"{100 * x:.0f}%"
q = lambda xs, p: sorted(xs)[min(len(xs) - 1, int(p * len(xs)))]
december = lambda run_id: int(run_id.rsplit("__r", 1)[1]) >= 6
apps = lambda m, dec: [f"{m}__high__r{i:02d}" for i in (range(6, 11) if dec else range(1, 6))]

# One verdict per pair, December side first. Only October-December pairs count.
VS = {}
for j in JUDGES:
    VS[j] = collections.defaultdict(list)
    for v in verdicts(load_judgments(EXP, j)):
        if december(v["lo"]) != december(v["hi"]) and model(v["lo"]) == model(v["hi"]):
            new, old = (v["lo"], v["hi"]) if december(v["lo"]) else (v["hi"], v["lo"])
            VS[j][model(new)].append((new, old, score(v, new), v["orders"]))


def share(vs, w):
    """December apps' share won, each pair weighted by the product of its two apps' draw counts."""
    s = n = 0
    for new, old, sc, _ in vs:
        x = w.get(new, 1) * w.get(old, 1)
        s += x * sc; n += x
    return s / n if n else None


print("Follow-up B: share of pairs the December apps win against October's (ties half)\n")
for m, label in MODELS.items():
    counts = {j: len(VS[j][m]) for j in JUDGES}
    one_order = {j: sum(1 for *_, o in VS[j][m] if o != 2) for j in JUDGES}
    complete = all(c == 25 for c in counts.values()) and not any(one_order.values())
    points = {j: share(VS[j][m], {}) for j in JUDGES if counts[j]}
    print(f"{label}:")
    for j in JUDGES:
        flag = "" if counts[j] == 25 and not one_order[j] else f"  (incomplete: {counts[j]} of 25 pairs, {one_order[j]} with one order)"
        print(f"  {LABEL[j]:<14} {pct(points[j]) if j in points else '-':>4}  ({counts[j]} pairs){flag}")
    if not complete:
        print("  Not all five judges have all 25 pairs in both orders: no verdict yet.\n")
        continue
    mean = st.mean(points.values())
    boot = []
    for _ in range(B):
        w = {}
        for side in (apps(m, False), apps(m, True)):
            c = collections.Counter(rng.choice(side) for _ in side)
            w.update({a: c.get(a, 0) for a in side})
        boot.append(st.mean(share(VS[j][m], w) for j in JUDGES))
    lo, hi = q(boot, 0.025), q(boot, 0.975)
    print(f"  Mean of the five judges: {pct(mean)}, 95% interval {pct(lo)}-{pct(hi)} ({B} resamples of each side's apps)")
    if lo > 0.5 or hi < 0.5:
        better = "better" if lo > 0.5 else "worse"
        print(f"  Verdict: {label}'s apps changed since October; the judges rate December's {better}. "
              f"The round's {label} results use October's apps.\n")
    else:
        print(f"  Verdict: no change detected with five apps a side (the interval includes 50%); "
              f"this does not show there was none.\n")

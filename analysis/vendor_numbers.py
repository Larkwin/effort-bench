"""Recompute every number in the cross-vendor write-up from the raw results.

    python3 analysis/vendor_numbers.py

Reads results/even-keel-vendors: the apps of both cross-vendor rounds (the round-one Claude apps were copied in with
the same prompt), the side-by-side judges in vendor_lib.JUDGES, and Ian's blind votes, ballot included. No API key needed.
See vendor_lib.py for the three sets of comparisons (SCHEDULE, NEW, VOTED).
"""
import collections, itertools, re, statistics as st
from vendor_lib import *
import vendor_lib as _VL
from vendor_lib import _dec_keys as _VL_dec_keys

pct = lambda x: f"{100 * x:.0f}%"
med = lambda xs: st.median(xs) if xs else None
def head(t): print(f"\n== {t}")

head("Setup")
print(f"apps {len(runs)} from {len(VMODELS)} models, {len(set(VENDOR.values()))} vendor groups; apps from vendors other than Anthropic {sum(VENDOR[model(i)] != 'Anthropic' for i in runs)}")
print("delivery:", dict(collections.Counter(delivery(r["meta"]) for r in runs.values())),
      "| not complete:", [r["id"] for r in runs.values() if delivery(r["meta"]) != "complete"])
print(f"votes {len(votes)}: round one {len(OLD)}, this round {len(NEW)} on {len({pair_key(v) for v in NEW})} pairs, "
      f"ties {sum(v['winner'] == 'tie' for v in NEW)}, cross-model {len(cross(NEW))}")
n = len(SCHEDULE[JUDGES[0]])
print(f"schedule: {n} pairs per judge, {len(cross(SCHEDULE[JUDGES[0]]))} cross-model, {len(within(SCHEDULE[JUDGES[0]]))} within a model")
print("cross-model effort levels in the schedule:", dict(collections.Counter(tuple(sorted((effort(v['lo']), effort(v['hi'])))) for v in cross(SCHEDULE[JUDGES[0]]))))
gen = sum(r["cost_paid"] for r in runs.values() if VENDOR[model(r["id"])] != "Anthropic")
sc = sum(r["judge_cost"] for r in runs.values() if VENDOR[model(r["id"])] != "Anthropic")
pw = {j: sum(x.get("cost_usd") or 0 for x in load_judgments(EXP, j)) for j in JUDGES}
print(f"spend this round (USD): generation ${gen:.2f}, scoring ${sc:.2f}, side-by-side ${sum(pw.values()):.2f} "
      f"{ {JUDGE_LABEL[j]: round(v, 2) for j, v in pw.items()} } = ${gen + sc + sum(pw.values()):.2f} (includes validating the new judges on round one's votes; fixture calibration not included)")

head("Models: share of cross-model comparisons won (schedule: high effort, ties half), and Ian's new votes")
rates = {j: model_rates(SCHEDULE[j]) for j in JUDGES}
ian = model_rates(NEW)
order = sorted(VMODELS, key=lambda m: -judge_mean(m))
print(f"{'model':18}" + "".join(f"{JUDGE_LABEL[j]:>15}" for j in JUDGES) + f"{'mean':>7}{'range':>9}   Ian (votes)")
for m in order:
    xs = [rates[j][m][0] for j in JUDGES]
    print(f"{VLABEL[m]:18}" + "".join(f"{pct(x):>15}" for x in xs) + f"{pct(st.mean(xs)):>7}{pct(min(xs)) + '-' + pct(max(xs)):>9}   "
          + (f"{pct(ian[m][0])} ({ian[m][1]}), won {ian[m][0] * ian[m][1]:g}" if m in ian else "no votes yet"))
print("comparisons per model per judge:", sorted({rates[j][m][1] for j in JUDGES for m in VMODELS}))
print("rank of each model by judge:", {VLABEL[m]: [sorted(VMODELS, key=lambda k: -rates[j][k][0]).index(m) + 1 for j in JUDGES] for m in order})
for a, b in itertools.combinations(JUDGES, 2):
    print(f"  Spearman of model rankings, {JUDGE_LABEL[a]} vs {JUDGE_LABEL[b]}: {spearman([rates[a][m][0] for m in VMODELS], [rates[b][m][0] for m in VMODELS]):.2f}")
voted_ms = [m for m in VMODELS if m in ian]
print(f"  Spearman, mean of judges vs Ian ({len(voted_ms)} models Ian has votes on): {spearman([judge_mean(m) for m in voted_ms], [ian[m][0] for m in voted_ms]):.2f}")
vend = lambda vs: win_rates(cross(vs), lambda r: VENDOR[model(r)])
print("by vendor group, mean of judges:", {k: pct(st.mean(vend(SCHEDULE[j])[k][0] for j in JUDGES)) for k in sorted(set(VENDOR.values()))})
print("by vendor group, Ian:", {k: f"{pct(r)} ({c})" for k, (r, c) in sorted(vend(NEW).items(), key=lambda x: -x[1][0])})

head("Judges: consistency, ties, cost (all pairs each judged)")
for j in JUDGES:
    vs = JV[j]; cons = [v["consistent"] for v in vs if v["consistent"] is not None]
    print(f"{JUDGE_LABEL[j]:12} pairs {len(vs)}, same answer in both orders {pct(sum(cons) / len(cons))}, ties {pct(sum(v['winner'] == 'tie' for v in vs) / len(vs))}, "
          f"${pw[j]:.2f} for {len(load_judgments(EXP, j))} judgments")
for a, b in itertools.combinations(JUDGES, 2):
    da, db = ({pair_key(v): v["winner"] for v in SCHEDULE[k]} for k in (a, b))
    sh = [k for k in da if "tie" not in (da[k], db[k])]
    print(f"  {JUDGE_LABEL[a]} and {JUDGE_LABEL[b]} picked the same app in {sum(da[k] == db[k] for k in sh)}/{len(sh)} = {pct(sum(da[k] == db[k] for k in sh) / len(sh))} of schedule pairs where both picked a side")

head("Does a judge favour its own model? (schedule, cross-model; own-model lines on the round's apps, as rule 3 uses; groups current)")
rates_oct = {j: model_rates(SCHEDULE_OCTOBER[j]) for j in JUDGES}
for j in JUDGES:
    m = JUDGE_MODEL[j]; own = rates_oct[j][m][0]; others = [rates_oct[k][m][0] for k in JUDGES if k != j]
    print(f"{VLABEL[m]:12} own judge {pct(own)}, the others {', '.join(pct(x) for x in others)} (mean {pct(st.mean(others))}), difference {100 * (own - st.mean(others)):+.0f} points")
print("Anthropic models as a group:", {JUDGE_LABEL[j]: pct(vend(SCHEDULE[j])["Anthropic"][0]) for j in JUDGES})
print("OpenAI models as a group:  ", {JUDGE_LABEL[j]: pct(vend(SCHEDULE[j])["OpenAI"][0]) for j in JUDGES})
print("Google models as a group:  ", {JUDGE_LABEL[j]: pct(vend(SCHEDULE[j])["Google"][0]) for j in JUDGES})

head("Agreement with Ian's new votes (pairs where the judge picked a side)")
for j in JUDGES:
    a, b, t = agreement(VOTED[j], NEW); print(f"{JUDGE_LABEL[j]:12} agreed {a}, disagreed {b}, tied {t}: {pct(a / (a + b))}")
maj = [0, 0]
for v in NEW:
    c = collections.Counter(w for w in ({pair_key(x): x["winner"] for x in VOTED[j]}.get(pair_key(v)) for j in JUDGES) if w and w != "tie").most_common(2)
    if c and (len(c) == 1 or c[0][1] != c[1][1]): maj[c[0][0] != v["winner"]] += 1
print(f"majority of the {len(JUDGES)} judges: agreed {maj[0]}, disagreed {maj[1]}: {pct(maj[0] / sum(maj))}")
unan = [v for v in NEW if len({ {pair_key(x): x['winner'] for x in VOTED[j]}.get(pair_key(v)) for j in JUDGES}) == 1 and {pair_key(x): x['winner'] for x in VOTED[JUDGES[0]]}.get(pair_key(v)) != "tie"]
print(f"pairs where all {len(JUDGES)} judges picked the same app: {len(unan)}; Ian agreed on {sum(v['winner'] == {pair_key(x): x['winner'] for x in VOTED[JUDGES[0]]}[pair_key(v)] for v in unan)}")
print("round-one votes, the judges added since round one:", {JUDGE_LABEL[j]: "%d/%d" % (lambda r: (r[0], r[0] + r[1]))(agreement(JV[j], OLD)) for j in JUDGES[1:]})
gem = [v for v in NEW if "gemini" in v["lo"] or "gemini" in v["hi"]]
gem = [v for v in gem if ("gemini" in v["lo"]) != ("gemini" in v["hi"])]
gw = lambda vs: sum(score(v, v["lo"] if "gemini" in v["lo"] else v["hi"]) for v in vs)
print(f"Gemini against other vendors, Ian's votes: Gemini won {gw(gem):g}/{len(gem)}; same pairs by judge:",
      {JUDGE_LABEL[j]: f"{gw([x for x in VOTED[j] if pair_key(x) in {pair_key(v) for v in gem}]):g}" for j in JUDGES})

head("Effort within a model: share of pairs the higher effort level won (schedule)")
print(f"{'model':18}{'pairs':>6}" + "".join(f"{JUDGE_LABEL[j]:>15}" for j in JUDGES) + f"{'mean':>7}   thinking tokens low -> top (median), cost low -> top")
for m in VMODELS:
    ef = [e for e in efforts_of(m) if e != "default"]
    if len(ef) < 2: continue
    xs = [effort_share(SCHEDULE[j], m) for j in JUDGES]
    tk = lambda e: med([r["thinking_tokens"] for r in of_setting(f"{m}__{e}") if r["thinking_tokens"] is not None])
    cost = lambda e: med([r["cost_std"] for r in of_setting(f"{m}__{e}")])
    t0, t1 = tk(ef[0]), tk(ef[-1])
    print(f"{VLABEL[m]:18}{xs[0][1]:>6}" + "".join(f"{pct(x[0]):>15}" for x in xs) + f"{pct(st.mean(x[0] for x in xs)):>7}   "
          f"{'not reported' if t0 is None else f'{t0:,.0f} -> {t1:,.0f}'} ({ef[0]} -> {ef[-1]}), ${cost(ef[0]):.3f} -> ${cost(ef[-1]):.3f}")
print("lowest against highest level only (wins for the higher level / pairs, per judge):")
for m in VMODELS:
    ef = [e for e in efforts_of(m) if e != "default"]
    if len(ef) < 2: continue
    out = []
    for j in JUDGES:
        sel = [v for v in within(SCHEDULE[j], m) if {effort(v["lo"]), effort(v["hi"])} == {ef[0], ef[-1]}]
        out.append(f"{sum(score(v, v['lo'] if effort(v['lo']) == ef[-1] else v['hi']) for v in sel):g}/{len(sel)}")
    print(f"  {VLABEL[m]:18}{ef[0]} vs {ef[-1]}: {out}")
pool = lambda ms, g: [higher_effort_share([v for v in within(SCHEDULE[j]) if model(v["lo"]) in ms], g) for j in JUDGES]
for name, ms in (("Claude models", [m for m in VMODELS if VENDOR[m] == "Anthropic"]), ("other vendors' models", [m for m in VMODELS if VENDOR[m] != "Anthropic"])):
    for g in (1, 2, 3):
        r = pool(ms, g); print(f"  {name}, {g} level(s) apart: {[pct(x[0]) for x in r]} of {r[0][1]} pairs; mean {pct(st.mean(x[0] for x in r))}")

head("Follow-up C: Opus 5.5 on its December apps (same 30 schedule pairs, same opponents)")
if OPUS_DEC_COMPLETE:
    dec = {j: model_rates([v for v in JV_DEC[j] if pair_key(v) in _VL_dec_keys])["opus-5-5"] for j in JUDGES}
    octo = {j: model_rates([v for v in SCHEDULE_OCTOBER[j] if pair_key(v) in _VL_dec_keys])["opus-5-5"] for j in JUDGES}
    print("December apps:", {JUDGE_LABEL[j]: f"{pct(dec[j][0])} of {dec[j][1]}" for j in JUDGES}, "mean", pct(st.mean(x[0] for x in dec.values())))
    print("October apps: ", {JUDGE_LABEL[j]: f"{pct(octo[j][0])} of {octo[j][1]}" for j in JUDGES}, "mean", pct(st.mean(x[0] for x in octo.values())))
    print(f"this run's numbers use {'December' if OPUS_DECEMBER else 'October'}'s Opus 5.5 apps in the schedule (OPUS_APPS=october for the round's)")
    print("median cost per app at high, December apps: Opus 5.5 $%.3f, Sonnet 5.5 $%.3f" % tuple(
        st.median(r["cost_std"] for i, r in _VL._dec_runs.items() if i.startswith(f"{m}__high__") and int(i[-2:]) >= 6) for m in ("opus-5-5", "sonnet-5-5")))
else:
    print("not all five judges have all 30 pairs yet: the schedule uses October's Opus 5.5 apps")


head("Every setting: median cost at standard prices (USD), median time of timed runs, thinking tokens, tests, owing")
for m in order:
    for e in efforts_of(m):
        rs = of_setting(f"{m}__{e}")
        tk = [r["thinking_tokens"] for r in rs if r["thinking_tokens"] is not None]; lat = [r["latency_s"] for r in rs if r["latency_s"] is not None]
        print(f"{VLABEL[m] + ' ' + e:26} ${med([r['cost_std'] for r in rs]):.3f} {(f'{med(lat):.0f}s' if lat else 'batch'):>6}  think {(f'{med(tk):,.0f}' if tk else 'not reported'):>12}  "
              f"html {med([r['html_kb'] for r in rs]):.0f} kB  all 15 tests {sum(r['functional_pass'] == 15 for r in rs)}/{len(rs)}  owing {sum(owing_ok(r) for r in rs)}/{len(rs)}  score {med([r['overall'] for r in rs if r['overall'] is not None])}")

head("Functional tests and the owing colour, by model")
for m in order:
    rs = of_model(m); fp = [r["functional_pass"] for r in rs if r["functional_pass"] is not None]
    print(f"{VLABEL[m]:18} passed all 15: {sum(x == 15 for x in fp)}/{len(rs)} (worst {min(fp)}/15)   owing kept out of red: {sum(owing_ok(r) for r in rs)}/{len(rs)}   "
          f"cost of all {len(rs)} apps ${sum(r['cost_std'] for r in rs):.2f}")

head("Scores out of 10 (one app at a time)")
sc10 = collections.Counter(r["overall"] for r in runs.values() if r["overall"] is not None)
print("distribution:", sorted(sc10.items()))
same = sum(1 for v in NEW if runs[v["lo"]]["overall"] == runs[v["hi"]]["overall"])
print(f"Ian's new votes where both apps had the same score: {same}/{len(NEW)}")

head("House style, by vendor group (observed in the page)")
for g in sorted(set(VENDOR.values())):
    rs = [r for r in runs.values() if VENDOR[model(r["id"])] == g and r["brand"].get("S01")]
    fr = sum("Fraunces" in r["brand"]["S01"]["detail"].split("; UI: ")[0] for r in rs)
    pill = sum("999" in r["brand"]["S05"]["detail"] or any(int(x) >= 50 for x in re.findall(r"up to (\d+)px", r["brand"]["S05"]["detail"])) for r in rs)
    flag = lambda sid: sum(r["brand"][sid]["detail"] != "none" for r in rs)
    heads = collections.Counter(r["brand"]["S01"]["detail"].split("; UI: ")[0].replace("headings: ", "") for r in rs).most_common(3)
    print(f"{g:22} apps {len(rs):3}  Fraunces headings {fr:3}  pill shapes {pill:3}  shadows {flag('S04'):3}  gradients {flag('S03'):3}  emoji {flag('S06'):3}  exclamation marks {flag('S07'):3}  top headings {heads}")

head("Against a public leaderboard (Arena WebDev; not like for like, see vendor_lib.py)")
shared = [m for m in order if m in ARENA]
print(f"{ARENA_SOURCE}. Shared models: {len(shared)} of {len(VMODELS)}; listed but after Ian's Nov 30 votes (judges only, below): "
      f"{[VLABEL[m] for m in VMODELS if m in ARENA_NEW]}; not listed: {[VLABEL[m] for m in VMODELS if m not in ARENA and m not in ARENA_NEW]}")
print(f"{'model':18}{'judges':>8}{'Ian':>6}{'overall':>9}{'html':>7}{'frontend':>10}   listed at")
for m in shared:
    print(f"{VLABEL[m]:18}{pct(judge_mean(m)):>8}{pct(ian[m][0]):>6}{ARENA[m][1]:>9}{ARENA[m][2]:>7}{ARENA[m][3]:>10}   {ARENA[m][0]}")
jm = [judge_mean(m) for m in shared]; im = [ian[m][0] for m in shared]
for k, name in ((1, "overall"), (2, "html"), (3, "frontend")):
    a = [ARENA[m][k] for m in shared]
    line = f"Spearman with Arena {name:9}: mean of judges {spearman(jm, a):.2f}, Ian {spearman(im, a):.2f}; each judge " + ", ".join(f"{JUDGE_LABEL[j]} {spearman([rates[j][m][0] for m in shared], a):.2f}" for j in JUDGES)
    a2 = [ARENA_SONNET_XHIGH[k - 1] if m == "sonnet-5-5" else ARENA[m][k] for m in shared]
    print(line + f" | with Sonnet at xHigh: judges {spearman(jm, a2):.2f}, Ian {spearman(im, a2):.2f}")
rk = lambda xs: [sorted(xs, reverse=True).index(x) + 1 for x in xs]
for k, name in ((1, "overall"), (2, "html"), (3, "frontend")):
    a, a0 = [ARENA[m][k] for m in shared], [ARENA_NOV23[m][k] for m in shared]
    print(f"  same, on the earlier snapshot ({ARENA_NOV23_SOURCE}) {name:9}: mean of judges {spearman(jm, a0):.2f}, Ian {spearman(im, a0):.2f}")
listed = [m for m in order if m in ARENA or m in ARENA_NEW]
AL = {**ARENA, **ARENA_NEW}
print(f"All {len(listed)} listed models, judges only (adds {', '.join(VLABEL[m] for m in listed if m in ARENA_NEW)}):")
for k, name in ((1, "overall"), (2, "html"), (3, "frontend")):
    a = [AL[m][k] for m in listed]
    print(f"  Spearman with Arena {name:9}: mean of judges {spearman([judge_mean(m) for m in listed], a):.2f}; each judge "
          + ", ".join(f"{JUDGE_LABEL[j]} {spearman([rates[j][m][0] for m in listed], a):.2f}" for j in JUDGES))
print("  ranks (judges, Arena overall): " + ", ".join(f"{VLABEL[m]} {r1}/{r2}" for m, r1, r2 in zip(listed, rk([judge_mean(m) for m in listed]), rk([AL[m][1] for m in listed]))))
print("ranks among shared models (judges, Ian, Arena overall, html, frontend):")
cols = [rk(jm), rk(im)] + [rk([ARENA[m][k] for m in shared]) for k in (1, 2, 3)]
for i, m in enumerate(shared): print(f"  {VLABEL[m]:18}" + "".join(f"{c[i]:>5}" for c in cols))

head("Cost and preference (median cost per app at high effort, standard prices; mean of judges)")
hi = lambda m: "high" if of_setting(f"{m}__high") else "default"
cst = {m: cost_high(m) for m in VMODELS}
print({VLABEL[m]: f"${cst[m]:.3f}, {pct(judge_mean(m))}" for m in order})
print(f"Spearman, cost vs preference, all {len(VMODELS)}: {spearman([cst[m] for m in VMODELS], [judge_mean(m) for m in VMODELS]):.2f}")
ten = [m for m in VMODELS if cst[m] >= 0.10]
print(f"Spearman, the {len(ten)} models at 10 cents an app or more: {spearman([cst[m] for m in ten], [judge_mean(m) for m in ten]):.2f}")


head("Round two's ballot and the decision rules (fixed 2026-12-01, before the data)")
print(f"ballot: {len(BALLOT_BLOCK)} pairs {dict(collections.Counter(BALLOT_BLOCK.values()))}; top five at build: {[t.get('model', t) if isinstance(t, dict) else t for t in BALLOT_TOP]}")
print(f"Ian's ballot votes: {len(BALLOT)} {dict(collections.Counter(BALLOT_BLOCK.get(pair_key(v), '?') for v in BALLOT))}; "
      f"ties {sum(v['winner'] == 'tie' for v in BALLOT)} (before the ballot: {sum(v['winner'] == 'tie' for v in OLD + NEW)} of {len(OLD + NEW)})")
if not BALLOT:
    print("no ballot votes yet: rules 1, 2 (Ian's side) and 4 wait for them")
gemini = lambda r: model(r).startswith("gemini")
G = ballot_block("G")
gw_ = sum(1 for v in G if v["winner"] != "tie" and gemini(v["winner"]))
gt_ = sum(1 for v in G if v["winner"] == "tie")
if G:
    verdict = "stands" if gw_ >= 26 else "reported as a lean; figures 1 and 5 lose their Gemini titles" if gw_ >= 21 else "dropped"
    print(f"Rule 1 (Gemini, block G): Ian picked Gemini in {gw_} of {len(G)} (ties {gt_}) -> {verdict}")
    # Context only, not the rule: the rule counts picks, so ties do not count for Gemini.
    gshare = lambda vs: sum(score(v, v["lo"] if gemini(v["lo"]) else v["hi"]) for v in vs) / len(vs)
    gk = {pair_key(v) for v in G}
    print(f"  context: with ties as half, Ian gave Gemini {gw_ + gt_ / 2:g} of {len(G)} ({pct(gshare(G))}); the judges on the same pairs: "
          f"{ {JUDGE_LABEL[j]: pct(gshare([v for v in JV[j] if pair_key(v) in gk])) for j in JUDGES} }")
print("Rule 2 (effort outside Claude): share of within-model pairs the higher level won, per judge (pairs)")
for m in ("grok-4-7", "kimi-k3-1", "gemini-4-carbon"):
    xs = [effort_share(SCHEDULE[j], m) for j in JUDGES]
    hurt = sum(1 for r, n in xs if n >= 30 and r < 0.5)
    E = [v for v in ballot_block("E") if model(v["lo"]) == m]
    ian_r, ian_n = higher_effort_share(E)[:2] if E else (None, 0)
    hi_side = lambda v: v["lo"] if EFFORTS.index(effort(v["lo"])) > EFFORTS.index(effort(v["hi"])) else v["hi"]
    split = (sum(v["winner"] == hi_side(v) for v in E), sum(v["winner"] not in ("tie", hi_side(v)) for v in E), sum(v["winner"] == "tie" for v in E))
    ian_against = ian_r is not None and ian_r > 0.5
    keep = hurt >= 4 and not ian_against
    print(f"  {VLABEL[m]:16} {[f'{pct(r)} ({n})' for r, n in xs]}; judges with 30+ pairs and under half: {hurt}/{len(JUDGES)}; "
          f"Ian (block E): {'no votes yet' if ian_r is None else f'{pct(ian_r)} of {ian_n} (higher level won {split[0]}, lost {split[1]}, tied {split[2]})'} -> "
          f"{'more effort hurt ' + VLABEL[m] + ' stays' if keep else 'no clear benefit'}{'' if BALLOT else ' (provisional: no ballot votes yet)'}")
print("Rule 3 (home bias): own judge's cross-model rate minus the other judges' mean")
rates_ = {j: model_rates(SCHEDULE_OCTOBER[j]) for j in JUDGES}   # the rules use the round's apps
for j in JUDGES:
    m = JUDGE_MODEL[j]
    if m not in VMODELS: continue
    gap = 100 * (rates_[j][m][0] - st.mean(rates_[k][m][0] for k in JUDGES if k != j))
    rule = " -> stays" if gap >= 10 else " -> dropped" if m in ("kimi-k3-1", "grok-4-7") else " (reported either way)" if m.startswith("gemini") else ""
    print(f"  {VLABEL[m]:16} {gap:+.0f} points{rule}")
C = ballot_block("C")
if C:
    first = {}
    for v in NEW:
        if v["winner"] != "tie": first.setdefault(pair_key(v), v["winner"])
    same = sum(1 for v in C if first.get(pair_key(v)) == v["winner"])
    print(f"Rule 4 (consistency, block C): same app picked again in {same} of {len(C)}{'' if same >= 7 else ' -> goes in how far to trust this'}")
print("Rule 5 (open-weight models): dropped (the fallback applied; see the plan's lineup update)")

head("The new models: block H head to head, and Fable 5.2 against the Gemini models (from block G)")
# Ian's ballot votes and each judge's verdicts on the same pairs: the share the newer model won, ties half.
def share_for(vs, m):
    return (sum(score(v, v["lo"] if model(v["lo"]) == m else v["hi"]) for v in vs) / len(vs), len(vs)) if vs else (None, 0)
fmt_share = lambda r, n: "no votes yet" if r is None else f"{pct(r)} of {n}"
for new, other, block in (("gpt-6-3-astra", "gpt-6-2-astra", "H"), ("fable-5-2", "fable-5-1", "H"), ("fable-5-2", "gemini", "G")):
    keys = {k for k, b in BALLOT_BLOCK.items() if b == block and model(k[0]) != model(k[1])
            and new in (model(k[0]), model(k[1])) and any(model(x).startswith(other) for x in k)}
    ian = share_for([v for v in BALLOT if pair_key(v) in keys], new)
    js = [share_for([v for v in JV[j] if pair_key(v) in keys], new) for j in JUDGES]
    print(f"  {VLABEL[new]} vs {VLABEL.get(other, 'the Gemini models')} (block {block}, {len(keys)} pairs): Ian {fmt_share(*ian)}; "
          f"judges {[fmt_share(*x) for x in js]}")


head("Robustness checks (context only: the decision rules above are unchanged)")
# Uncertainty comes mostly from which apps each model happened to make (5 or 10 per setting), so the intervals
# resample apps, not comparisons: each replicate redraws the apps of every setting (model and effort level) with
# replacement, keeping the design's count per setting, and a comparison counts with the product of its two apps'
# draw counts. 95% percentile intervals over the replicates.
import math, random
B, rng = 1000, random.Random(20261214)
_apps = collections.defaultdict(list)
for _i in runs: _apps[setting(_i)].append(_i)
def _draw():
    w = {}
    for ids in _apps.values():
        c = collections.Counter(rng.choice(ids) for _ in ids)
        w.update({i: c.get(i, 0) for i in ids})
    return w
def _rates(vs, w):        # weighted cross-model share won, ties half
    s, n = collections.Counter(), collections.Counter()
    for v in vs:
        x = w[v["lo"]] * w[v["hi"]]
        if x and model(v["lo"]) != model(v["hi"]):
            for r in (v["lo"], v["hi"]): s[model(r)] += x * score(v, r); n[model(r)] += x
    return {k: s[k] / n[k] for k in n}
def _higher(vs, w):       # weighted share won by the higher effort level, same model
    s = n = 0
    for v in vs:
        a, b, x = v["lo"], v["hi"], w[v["lo"]] * w[v["hi"]]
        if x and model(a) == model(b) and effort(a) != effort(b):
            s += x * score(v, a if EFFORTS.index(effort(a)) > EFFORTS.index(effort(b)) else b); n += x
    return s / n if n else None
q = lambda xs, p: sorted(xs)[min(len(xs) - 1, int(p * len(xs)))]
ci = lambda xs: f"{pct(q(xs, 0.025))}-{pct(q(xs, 0.975))}"
company = lambda m: VENDOR[m].split(" (")[0]
J_CO = {j: company(JUDGE_MODEL[j]) for j in JUDGES}
CR = {j: cross(SCHEDULE[j]) for j in JUDGES}
CR_OCT = {j: cross(SCHEDULE_OCTOBER[j]) for j in JUDGES}   # home-bias gaps: the round's apps, as rule 3 uses
WI = {j: within(SCHEDULE[j]) for j in JUDGES}
top4, bottom3 = [], []
bm, brank, beff, bgap = collections.defaultdict(list), collections.defaultdict(list), collections.defaultdict(list), collections.defaultdict(list)
for _ in range(B):
    w = _draw()
    rr = {j: _rates(CR[j], w) for j in JUDGES}
    ro = rr if CR_OCT == CR else {j: _rates(CR_OCT[j], w) for j in JUDGES}
    means = {m: st.mean(rr[j][m] for j in JUDGES) for m in VMODELS if all(m in rr[j] for j in JUDGES)}
    for m, x in means.items(): bm[m].append(x)
    _o = sorted(means, key=lambda m: -means[m])
    for r, m in enumerate(_o, 1): brank[m].append(r)
    top4.append(all(company(m) == "Anthropic" for m in _o[:4])); bottom3.append(set(_o[-3:]) == set(order[-3:]))
    for m in VMODELS:
        xs = [_higher([v for v in WI[j] if model(v["lo"]) == m], w) for j in JUDGES]
        if all(x is not None for x in xs): beff[m].append(st.mean(xs))
    for j in JUDGES:
        m = JUDGE_MODEL[j]
        if all(m in ro[k] for k in JUDGES): bgap[j].append(ro[j][m] - st.mean(ro[k][m] for k in JUDGES if k != j))
print(f"Models, mean of the five judges with a 95% interval ({B} resamples of each model's apps), and how often each rank came up:")
for m in order:
    rk = brank[m]
    print(f"  {VLABEL[m]:18}{pct(judge_mean(m)):>5}  ({ci(bm[m])})  rank {q(rk, 0.025)}-{q(rk, 0.975)}, first in {pct(rk.count(1) / len(rk))}")
print(f"  top four all Anthropic's in {pct(sum(top4) / len(top4))} of resamples; the bottom three ({', '.join(VLABEL[m] for m in order[-3:])}) the bottom three in {pct(sum(bottom3) / len(bottom3))}")
widths = [q(bm[m], 0.975) - q(bm[m], 0.025) for m in order]
print(f"  interval widths: {sum(w >= 0.40 for w in widths)} of {len(widths)} models span 40 points or more (narrowest {pct(min(widths))}, widest {pct(max(widths))})")
print("Effort, mean of the five judges' higher-level share with a 95% interval:")
for m in sorted(beff, key=lambda m: -st.mean(effort_share(SCHEDULE[j], m)[0] for j in JUDGES)):
    print(f"  {VLABEL[m]:18}{pct(st.mean(effort_share(SCHEDULE[j], m)[0] for j in JUDGES)):>5}  ({ci(beff[m])})  pairs {effort_share(SCHEDULE[JUDGES[0]], m)[1]}")
print("Home bias, own judge minus the other four, with a 95% interval:")
for j in JUDGES:
    m = JUDGE_MODEL[j]
    print(f"  {JUDGE_LABEL[j]:14} on {VLABEL[m]:14}{100 * (rates_oct[j][m][0] - st.mean(rates_oct[k][m][0] for k in JUDGES if k != j)):+.0f} points  "
          f"({100 * q(bgap[j], 0.025):+.0f} to {100 * q(bgap[j], 0.975):+.0f})")

# Each judge's view of its own company's models removed: a model's mean is over the judges from other companies.
loo = {m: st.mean(rates[j][m][0] for j in JUDGES if J_CO[j] != company(m)) for m in VMODELS}
loo_order = sorted(VMODELS, key=lambda m: -loo[m])
print("Without each judge's own company (mean of the other judges; rank with all five -> rank without):")
for i, m in enumerate(loo_order, 1):
    print(f"  {i:>2}. {VLABEL[m]:18}{pct(loo[m]):>5}  (all five {pct(judge_mean(m))}, rank {order.index(m) + 1})  judges used: {sum(J_CO[j] != company(m) for j in JUDGES)}")
print(f"  Spearman, with vs without own company: {spearman([judge_mean(m) for m in VMODELS], [loo[m] for m in VMODELS]):.2f}")

J4 = [j for j in JUDGES if j != "grok-4-7-medium"]
m4 = {m: st.mean(rates[j][m][0] for j in J4) for m in VMODELS}
o4 = sorted(VMODELS, key=lambda m: -m4[m])
print("Without Grok 4.7 as a judge (the least consistent): top five", [f"{VLABEL[m]} {pct(m4[m])}" for m in o4[:5]],
      f"| Spearman with all five {spearman([judge_mean(m) for m in VMODELS], [m4[m] for m in VMODELS]):.2f}")
print("  effort, mean of the other four:", {VLABEL[m]: pct(st.mean(effort_share(SCHEDULE[j], m)[0] for j in J4)) for m in ("grok-4-7", "kimi-k3-1", "gemini-4-carbon", "gemini-4-neon")})

def p_two(k, n): return min(1.0, 2 * min(binomial_upper_tail(k, n), binomial_upper_tail(n - k, n)))
def wilson(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    c, r = p + z * z / (2 * n), z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (c - r) / d, (c + r) / d
print("Position: Ian's decisive votes for the right-hand app (left and right were drawn at random, so a lean adds noise, not bias):")
for name, vs in (("round one", OLD), ("Nov 30 open votes", NEW), ("ballot", BALLOT)):
    dec = [v for v in vs if v["winner"] != "tie"]; k = sum(v["winner"] == v["hi"] for v in dec)
    print(f"  {name:18} right-hand app {k} of {len(dec)} ({pct(k / len(dec))}), two-sided p {p_two(k, len(dec)):.3f}")
print("Position: share of each judge's decisive calls that went to the app shown first:")
for j in JUDGES:
    js = [x for x in load_judgments(EXP, j) if x.get("winner") and x["winner"] != "tie"]
    k = sum(x["winner"] == (x["lo"] if x["order"] == "ab" else x["hi"]) for x in js)
    print(f"  {JUDGE_LABEL[j]:14} {pct(k / len(js))} of {len(js)}")
keys = {k for k, b in BALLOT_BLOCK.items() if b == "H" and {model(k[0]), model(k[1])} == {"gpt-6-3-astra", "gpt-6-2-astra"}}
hv = [v for v in BALLOT if pair_key(v) in keys and v["winner"] != "tie"]; k = sum(model(v["winner"]) == "gpt-6-3-astra" for v in hv)
lo95, hi95 = wilson(k, len(hv))
print(f"GPT-6.3 vs 6.2 Astra, Ian: {k} of {len(hv)} for 6.3, 95% interval {pct(lo95)}-{pct(hi95)}; "
      f"chance of {k}+ of {len(hv)} with no real preference {binomial_upper_tail(k, len(hv)):.3f} (the 10 pairs reuse 5 apps a side, so not fully independent)")

# Three analysis choices were made on 2026-12-12, after the new apps were judged and before Ian's ballot votes
# (vendor_lib.py and the ledger): SCHEDULE keeps only the planned pairs, ballot pairs stay in it, and Gemini 4
# Carbon's within-model schedule draws 10 app pairs per pair of levels. Rules 2 and 3 under the alternatives:
import vendor_lib as _VL
def rules23(S):
    out = []
    for m in ("grok-4-7", "kimi-k3-1", "gemini-4-carbon"):
        xs = [effort_share(S[j], m) for j in JUDGES]
        hurt = sum(1 for r, n in xs if n >= 30 and r < 0.5)
        out.append(f"{VLABEL[m]} {[f'{pct(r)} ({n})' for r, n in xs]} -> {hurt}/5 under half at 30+")
    rr = {j: model_rates(S[j]) for j in JUDGES}
    for j in ("kimi-k3-1-medium", "grok-4-7-medium"):
        m = JUDGE_MODEL[j]
        out.append(f"{JUDGE_LABEL[j]} home gap {100 * (rr[j][m][0] - st.mean(rr[k][m][0] for k in JUDGES if k != j)):+.0f}")
    return out
_ballot_keys = set(BALLOT_BLOCK)
ALT = {"as used (planned pairs, ballot pairs kept)": SCHEDULE_OCTOBER,
       "before Dec 12 (every pair all five judges compared)": {j: [v for v in vs if pair_key(v) in _VL._all_judges and pair_key(v) not in _VL._voted] for j, vs in JV.items()},
       "ballot pairs dropped too": {j: [v for v in vs if pair_key(v) not in _ballot_keys] for j, vs in SCHEDULE_OCTOBER.items()}}
print("Rules 2 and 3 under the Dec 12 analysis choices and their alternatives (Ian's block E votes as above):")
for name, S in ALT.items():
    print(f"  {name}:"); [print(f"    {line}") for line in rules23(S)]
print("  Carbon at 5 app pairs per pair of levels, like the other models, would have 15 within-model pairs, under rule 2's 30.")

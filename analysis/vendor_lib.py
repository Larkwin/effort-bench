"""Shared loaders and definitions for the cross-vendor round (results/even-keel-vendors).

Used by vendor_numbers.py and vendor_figures.py. Standard library only, like lib.py.

Three sets of comparisons are used, and the write-up says which one each number comes from:
  SCHEDULE  the planned schedule (vendor_schedule.mjs), less pairs Ian voted on before the ballot. Within a
            model, every pair of effort levels (2 app pairs each; 5 for the models step 3f extended, 10 for
            Gemini 4 Carbon). Across models, every pair of models at high effort (2 app pairs each; a model with
            no effort setting plays at its one level). Pairs judged only for the ballot or a vote stay out.
  NEW       Ian's blind votes from this round: any two apps from different models, any effort levels.
  VOTED     the same pairs as NEW, as each judge called them (for agreement with Ian).
"""
import collections, json, subprocess, statistics as st
from lib import *

EXP = "even-keel-vendors"
ROUND_TWO_VOTES_FROM = "2026-11-30"     # votes before this date are round one's 110, copied in with the Claude apps
JUDGES = ["opus-5-5-medium", "gpt-6-2-sol-medium", "grok-4-7-medium", "kimi-k3-1-medium", "gemini-4-neon-medium"]   # Gemini joined in round two
JUDGE_LABEL = {"opus-5-5-medium": "Opus 5.5", "gpt-6-2-sol-medium": "GPT-6.2 Sol", "grok-4-7-medium": "Grok 4.7", "kimi-k3-1-medium": "Kimi K3.1", "gemini-4-neon-medium": "Gemini 4 Neon"}
JUDGE_MODEL = {j: j.rsplit("-", 1)[0] for j in JUDGES}
VLABEL = {"opus-5-5": "Opus 5.5", "fable-5-1": "Fable 5.1", "fable-5-2": "Fable 5.2", "sonnet-5-5": "Sonnet 5.5", "haiku-5-5": "Haiku 5.5",
          "gpt-6-2-sol": "GPT-6.2 Sol", "gpt-6-2-astra": "GPT-6.2 Astra", "gpt-6-3-astra": "GPT-6.3 Astra", "gpt-6-luna": "GPT-6 Luna", "gpt-oss-120b": "gpt-oss-120b",
          "gemini-4-neon": "Gemini 4 Neon", "gemini-4-carbon": "Gemini 4 Carbon", "grok-4-7": "Grok 4.7", "kimi-k3-1": "Kimi K3.1",
          "glm-5": "GLM 5", "qwen3-coder-next": "Qwen3 Coder Next"}
VENDOR = {"opus-5-5": "Anthropic", "fable-5-1": "Anthropic", "fable-5-2": "Anthropic", "sonnet-5-5": "Anthropic", "haiku-5-5": "Anthropic",
          "gpt-6-2-sol": "OpenAI", "gpt-6-2-astra": "OpenAI", "gpt-6-3-astra": "OpenAI", "gpt-6-luna": "OpenAI", "gpt-oss-120b": "OpenAI (open weights)",
          "gemini-4-neon": "Google", "gemini-4-carbon": "Google", "grok-4-7": "xAI", "kimi-k3-1": "Moonshot",
          "glm-5": "Zhipu", "qwen3-coder-next": "Alibaba"}
VMODELS = list(VLABEL)

runs = load_runs(EXP)
# The two Astra models' apps were made before their prices were published, so their meta.json cost_usd used a
# $10/$50 stand-in (GPT-6 Astra's price). Their published prices are in bench.vendors.yaml; recompute those
# apps' cost from their token counts at those prices. The run files keep the cost as recorded at the time.
# (Only these: a general recompute from usage would undercount runs whose recorded cost covers a continuation.)
REPRICED = {"gpt-6-2-astra": {"input": 8.00, "output": 40.00}, "gpt-6-3-astra": {"input": 8.00, "output": 40.00}}
for _r in runs.values():
    _p, _u = REPRICED.get(_r["id"].split("__")[0]), _r["meta"].get("usage") or {}
    if _p and _u.get("input_tokens") is not None and _u.get("output_tokens") is not None:
        _c = (_u["input_tokens"] * _p["input"] + _u["output_tokens"] * _p["output"]) / 1e6
        _r["cost_std"], _r["cost_paid"] = _c, (_c / 2 if _r["meta"].get("mode") == "batch" else _c)
votes = load_votes(EXP)
NEW = [v for v in votes if v["at"] >= ROUND_TWO_VOTES_FROM and v.get("pool") != "ballot"]
OLD = [v for v in votes if v["at"] < ROUND_TWO_VOTES_FROM]
# Round two's ballot (ballot.json): one fixed list of blind pairs, in blocks G (each Gemini model against the
# judges' top five, at high), E (other vendors' models, lowest vs highest effort, some medium vs highest) and
# C (earlier decisive votes shown again). BALLOT holds Ian's votes cast from that pool.
_ballot = read(RESULTS / EXP / "ballot.json", {"pairs": [], "top": []})
BALLOT_BLOCK = {tuple(sorted((p["a"], p["b"]))): p["block"] for p in _ballot["pairs"]}
BALLOT_TOP = _ballot.get("top", [])
BALLOT = [v for v in votes if v.get("pool") == "ballot"]
ballot_block = lambda b: [v for v in BALLOT if BALLOT_BLOCK.get(pair_key(v)) == b]
JV = {j: verdicts(load_judgments(EXP, j)) for j in JUDGES}
# Pairs Ian voted on before the ballot leave the schedule (round one's rule). Ballot pairs stay in it: the ballot
# was drawn mostly from judged schedule pairs (all 20 Gemini-vs-top-five pairs are in block G), so dropping them
# would take Gemini's hardest matchups out of the judges' numbers. Ruled 2026-12-12, before any ballot vote.
_voted = {pair_key(v) for v in OLD + NEW}
_all_judges = set.intersection(*({pair_key(v) for v in vs} for vs in JV.values()))
# The pairs the schedule drew. Until 2026-12-12 SCHEDULE was every pair all judges had compared; once the judges
# had also compared the ballot's pairs (step 3e), that let in 20 extra Gemini-vs-top-five pairs and the block E
# pairs, so the comparison counts stopped being even. Ruled 2026-12-12, before any ballot vote; see the ledger.
_sched = json.loads(subprocess.run(["node", str(Path(__file__).with_name("vendor_schedule.mjs"))], capture_output=True, text=True, check=True).stdout)
_planned = {tuple(k.split("|")) for k in _sched["keys"]}
SCHEDULE = {j: [v for v in vs if pair_key(v) in _planned and pair_key(v) in _all_judges and pair_key(v) not in _voted] for j, vs in JV.items()}
_new_pairs = {pair_key(v) for v in NEW}
VOTED = {j: [v for v in vs if pair_key(v) in _new_pairs] for j, vs in JV.items()}

cross = lambda vs: [v for v in vs if model(v["lo"]) != model(v["hi"])]
within = lambda vs, m=None: [v for v in vs if model(v["lo"]) == model(v["hi"]) and (m is None or model(v["lo"]) == m)]
of_setting = lambda s: [r for r in runs.values() if setting(r["id"]) == s]
of_model = lambda m: [r for r in runs.values() if model(r["id"]) == m]
efforts_of = lambda m: [e for e in EFFORT_ORDER if of_setting(f"{m}__{e}")]

# Follow-up C (docs/round-two-rules.md, decided 2026-12-17 before its data). October's Opus 5.5 can no longer be used,
# so the current ranking takes Opus 5.5's 30 schedule pairs from its December apps: each October app (r01-r05) swapped
# for a December one (r06-r10) against the same opponent app, judged in results/even-keel-opus-dec. The December
# verdicts are relabelled to the October app's slot, so the schedule, pair keys and app resampling work unchanged
# (in the resampling a slot's draw count then covers the October app's effort pairs and the December app's
# cross-model pairs together). Only SCHEDULE changes. SCHEDULE_OCTOBER keeps the round's apps for the decision rules,
# the home-bias numbers and figure 3. Per-vote agreement with Ian (JV, VOTED) and the ballot stay on the round's apps;
# rankings set beside Ian's (figures 1 and 5, the judges-vs-Ian rank correlation) use SCHEDULE. Cost per app at high
# for Opus 5.5 and Sonnet 5.5 comes from their December apps (results/even-keel-drift). OPUS_APPS=october gives
# the round's numbers.
import os, re
OPUS_DEC_EXP = "even-keel-opus-dec"
_dec_pairs = read(RESULTS / OPUS_DEC_EXP / "pairs.json", {"votes": []})["votes"]
_dec_keys = {tuple(sorted((p["replaces"], p["b"]))) for p in _dec_pairs}
_slot = lambda r: re.sub(r"__r(\d+)$", lambda mm: f"__r{int(mm.group(1)) - 5:02d}", r) if r.startswith("opus-5-5__high__") else r
def _relabel(v):
    lo, hi = sorted((_slot(v["lo"]), _slot(v["hi"])))
    return {**v, "lo": lo, "hi": hi, "winner": _slot(v["winner"]), "december": True}
JV_DEC = {j: [_relabel(v) for v in verdicts(load_judgments(OPUS_DEC_EXP, j)) if v["orders"] == 2] for j in JUDGES}
OPUS_DEC_COMPLETE = bool(_dec_keys) and all(_dec_keys <= {pair_key(v) for v in JV_DEC[j]} for j in JUDGES)
OPUS_DECEMBER = OPUS_DEC_COMPLETE and os.environ.get("OPUS_APPS") != "october"
SCHEDULE_OCTOBER = SCHEDULE
if OPUS_DECEMBER:
    _sub = {j: {pair_key(v): v for v in JV_DEC[j] if pair_key(v) in _dec_keys} for j in JUDGES}
    SCHEDULE = {j: [_sub[j].get(pair_key(v), v) for v in vs] for j, vs in SCHEDULE.items()}
_dec_runs = load_runs("even-keel-drift")
def cost_high(m):
    """Median cost per app at standard prices at high effort (default for models without effort levels)."""
    e = "high" if of_setting(f"{m}__high") else "default"
    if OPUS_DECEMBER and m in ("opus-5-5", "sonnet-5-5"):
        return st.median(r["cost_std"] for i, r in _dec_runs.items() if i.startswith(f"{m}__high__") and int(i[-2:]) >= 6)
    return st.median(r["cost_std"] for r in of_setting(f"{m}__{e}"))


def model_rates(vs):
    """{model: (share of cross-model comparisons won, comparisons)}; ties count half."""
    return win_rates(cross(vs), model)


def judge_mean(m, sets=None):
    """Mean of the judges' cross-model win rates for a model, on the schedule."""
    sets = sets or SCHEDULE
    return st.mean(model_rates(sets[j])[m][0] for j in JUDGES)


def effort_share(vs, m):
    """Same model, two effort levels: (share won by the higher level, pairs). Ties count half."""
    r = higher_effort_share(within(vs, m))
    return r[0], r[1]


def agreement(judge_vs, human_vs):
    """(agreed, disagreed, judge tied) over the human's votes."""
    d = {pair_key(v): v["winner"] for v in judge_vs}; a = b = t = 0
    for v in human_vs:
        w = d.get(pair_key(v))
        if v["winner"] == "tie" or w is None: continue
        if w == "tie": t += 1
        elif w == v["winner"]: a += 1
        else: b += 1
    return a, b, t


# A public leaderboard for comparison: Arena's Code Arena | WebDev, read 2026-12-16 (page dated Dec 15, 2026), full lists.
# https://arena.ai/leaderboard/code/webdev (overall: 1,122,636 votes, 172 models), /html (225,659 votes, 171 models),
# /frontend (962,209 votes, 172 models).
# People vote blind between two models' web apps for their own prompts; scores are Bradley-Terry ratings.
# Not like for like: different prompts, many voters, and each model is listed at the effort setting shown, mostly
# higher than the high effort our cross-model schedule used. Where a model is listed at more than one setting, the
# one nearest high is used. Arena lists "Kimi K3.1 Pro", taken here as the nearest listing to Kimi K3.1.
# gpt-oss-120b and Qwen3 Coder Next are not listed.
ARENA_SOURCE = "Arena, Code Arena | WebDev, page dated Dec 15, 2026"
ARENA = {   # model: (setting listed, overall, html, frontend). The models Ian's Nov 30 open votes also rank.
    "opus-5-5": ("Max", 1818, 1777, 1863), "sonnet-5-5": ("High", 1711, 1714, 1745), "fable-5-1": ("Max", 1743, 1684, 1775),
    "gpt-6-2-sol": ("Max", 1755, 1835, 1782), "gpt-6-2-astra": ("Max", 1776, 1860, 1799),
    "gemini-4-neon": ("xHigh", 1758, 1741, 1787), "gemini-4-carbon": ("High", 1758, 1757, 1784),
    "haiku-5-5": ("High", 1595, 1570, 1615), "kimi-k3-1": ("Max, K3.1 Pro", 1683, 1675, 1698), "grok-4-7": ("xHigh", 1641, 1628, 1660),
    "gpt-6-luna": ("Max", 1580, 1592, 1589), "glm-5": ("none listed", 1435, 1451, 1434)}
# Round two's two new models, listed on the same page. Ian's Nov 30 open votes came before them, so they are compared
# with the judges only.
ARENA_NEW = {"fable-5-2": ("xHigh", 1817, 1783, 1859), "gpt-6-3-astra": ("Max", 1949, 2020, 1993)}
ARENA_SONNET_XHIGH = (1771, 1748, 1813)   # Sonnet 5.5 is also listed at xHigh; used as a robustness check
# The snapshot used until 2026-12-16, kept as a dated record: read 2026-12-01, page dated Nov 23, 2026 (overall:
# 1,047,754 votes, 164 models; html 214,368 votes; frontend 904,376 votes). The two new models were not listed yet.
ARENA_NOV23_SOURCE = "Arena, Code Arena | WebDev, page dated Nov 23, 2026"
ARENA_NOV23 = {
    "opus-5-5": ("Max", 1820, 1765, 1866), "sonnet-5-5": ("High", 1715, 1707, 1747), "fable-5-1": ("Max", 1742, 1687, 1774),
    "gpt-6-2-sol": ("Max", 1755, 1851, 1782), "gpt-6-2-astra": ("Max", 1761, 1849, 1782),
    "gemini-4-neon": ("xHigh", 1765, 1805, 1796), "gemini-4-carbon": ("High", 1769, 1771, 1794),
    "haiku-5-5": ("High", 1595, 1571, 1614), "kimi-k3-1": ("Max, K3.1 Pro", 1683, 1678, 1699), "grok-4-7": ("xHigh", 1639, 1630, 1659),
    "gpt-6-luna": ("Max", 1579, 1592, 1586), "glm-5": ("none listed", 1435, 1450, 1433)}
ARENA_NOV23_SONNET_XHIGH = (1773, 1761, 1813)

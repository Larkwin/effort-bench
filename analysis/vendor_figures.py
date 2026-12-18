"""Draw the cross-vendor write-up's figures into analysis/figures/vendors/.

    pip install matplotlib             # Inter font optional; falls back to the default sans
    python3 analysis/vendor_figures.py

Same look as figures.py (round one). Every value comes from vendor_lib.py; vendor_numbers.py prints the same numbers.
"""
import statistics as st
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.path import Path as MPath
from matplotlib.patches import PathPatch, FancyBboxPatch
from vendor_lib import *

OUT = Path(__file__).resolve().parent / "figures" / "vendors"
OUT.mkdir(parents=True, exist_ok=True)
for f in fm.findSystemFonts():
    if "Inter" in Path(f).name:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": ["Inter", "DejaVu Sans"], "font.size": 10, "axes.edgecolor": "#c3c2b7", "axes.linewidth": 0.8,
                     "xtick.color": "#898781", "ytick.color": "#52514e", "xtick.labelsize": 9, "ytick.labelsize": 9.5,
                     "figure.facecolor": "#ffffff", "axes.facecolor": "#ffffff", "savefig.facecolor": "#ffffff"})
INK, INK2, MUTED, GRID, QUIET = "#0b0b0b", "#52514e", "#898781", "#e1e0d9", "#b4b2aa"
S1, S2, S3 = "#2a78d6", "#eb6834", "#1baf7a"   # the same validated categorical slots as figures.py
S1_TINT = "#bcd6f3"
W_IN, DPI = 7.28, 200
SRC = "effort-bench, December 2026."

rates = {j: model_rates(SCHEDULE[j]) for j in JUDGES}
ian = model_rates(NEW)
order = sorted(VMODELS, key=lambda m: -judge_mean(m))
NJ = len(JUDGES)
WORD = {2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven"}
nj, nj_other = WORD[NJ], WORD[NJ - 1]
N_CROSS = rates[JUDGES[0]][order[0]][1]   # cross-model comparisons per model per judge (the schedule makes them even)
assert all(rates[j][m][1] == N_CROSS for j in JUDGES for m in VMODELS), "uneven comparison counts: say so in the subtitles"
NO_IAN = [m for m in VMODELS if m not in ian]   # models that came after Ian's open votes
row_h = lambda n, top, bottom, pitch: top + bottom + pitch * n   # figure height that keeps each row's pitch as n grows
k_tokens = lambda x: "0" if not x else f"{x / 1000:.0f}k" if x >= 950 else f"{x:.0f}"


def header(fig, title, subtitle, source):
    h = fig.get_figheight()
    fig.text(0.035, 1 - 0.16 / h, title, fontsize=13.5, fontweight="semibold", color=INK, va="top")
    fig.text(0.035, 1 - 0.48 / h, subtitle, fontsize=9.5, color=INK2, va="top", linespacing=1.45)
    fig.text(0.035, 0.10 / h, source, fontsize=8, color=MUTED, va="bottom")


def legend_row(fig, items, y_in):
    """A row of swatches and labels; y_in is inches from the top."""
    h = fig.get_figheight(); y = 1 - y_in / h; x = 0.035
    for label, color in items:
        fig.patches.append(FancyBboxPatch((x, y - 0.05 / h), 0.016, 0.10 / h, boxstyle="round,pad=0,rounding_size=0.003", transform=fig.transFigure, facecolor=color, edgecolor="none"))
        t = fig.text(x + 0.024, y, label, fontsize=9, color=INK2, va="center")
        fig.canvas.draw(); x = t.get_window_extent().x1 / fig.bbox.width + 0.03


def pct_axis(ax, n_rows):
    ax.set_xlim(0, 100); ax.set_ylim(n_rows - 0.4, -0.6)
    ax.spines[["top", "right", "left", "bottom"]].set_visible(False); ax.xaxis.grid(True, color=GRID, linewidth=0.8); ax.set_axisbelow(True)
    ax.tick_params(axis="both", length=0); ax.set_xticks(range(0, 101, 25)); ax.set_xticklabels([f"{t}%" for t in range(0, 101, 25)])


def rounded_bar(ax, x, w, h, color, r_px=4):
    if h <= 0:
        return
    bb = ax.get_window_extent(); xr, yr = ax.get_xlim(), ax.get_ylim()
    rx = min(r_px * 2 * (xr[1] - xr[0]) / bb.width, w / 2); ry = min(r_px * 2 * (yr[1] - yr[0]) / bb.height, h); k = 0.5523
    v = [(x, 0), (x + w, 0), (x + w, h - ry), (x + w, h - ry + k * ry), (x + w - rx + k * rx, h), (x + w - rx, h), (x + rx, h),
         (x + rx - k * rx, h), (x, h - ry + k * ry), (x, h - ry), (x, 0)]
    c = [MPath.MOVETO, MPath.LINETO, MPath.LINETO, MPath.CURVE4, MPath.CURVE4, MPath.CURVE4, MPath.LINETO, MPath.CURVE4, MPath.CURVE4, MPath.CURVE4, MPath.CLOSEPOLY]
    ax.add_patch(PathPatch(MPath(v, c), facecolor=color, edgecolor="none", zorder=3))


# 1. Models: the judges (mean and range) and Ian
H = row_h(len(order), 1.56, 0.70, 0.313)   # bottom room for a two-line footnote
fig = plt.figure(figsize=(W_IN, H), dpi=DPI); ax = fig.add_axes((0.215, 0.70 / H, 0.50, 1 - 2.26 / H)); pct_axis(ax, len(order))
for i, m in enumerate(order):
    xs = [100 * rates[j][m][0] for j in JUDGES]
    ax.plot([min(xs), max(xs)], [i, i], color=S1_TINT, linewidth=7, solid_capstyle="round", zorder=2)
    ax.scatter([st.mean(xs)], [i], s=58, color=S1, edgecolor="#ffffff", linewidth=1.6, zorder=4)
    if m in ian:
        ax.scatter([100 * ian[m][0]], [i], s=50, marker="D", color=S2, edgecolor="#ffffff", linewidth=1.6, zorder=5, clip_on=False)
    fig.text(0.775, ax.transData.transform((0, i))[1] / fig.bbox.height, f"{st.mean(xs):.0f}%", fontsize=9.5, color=INK, ha="right", va="center")
    fig.text(0.865, ax.transData.transform((0, i))[1] / fig.bbox.height, f"{100 * ian[m][0]:.0f}%" if m in ian else "–", fontsize=9.5, color=INK if m in ian else MUTED, ha="right", va="center")
    fig.text(0.955, ax.transData.transform((0, i))[1] / fig.bbox.height, f"{ian[m][1]}" if m in ian else "0", fontsize=9.5, color=MUTED, ha="right", va="center")
ax.set_yticks(range(len(order))); ax.set_yticklabels([VLABEL[m] for m in order]); ax.tick_params(axis="y", pad=9)
ytop = 1 - 1.42 / H
for x, t in ((0.775, "Judges,\nmean"), (0.865, "Ian"), (0.955, "Ian's\nvotes")):
    fig.text(x, ytop, t, fontsize=8.5, color=INK2, ha="right", va="bottom", linespacing=1.3)
header(fig, "The judges agree on the top and the bottom, and split on the middle",
       f"Share of comparisons each model won against the other models (ties count half). Judges: apps made at\nhigh effort, {N_CROSS} comparisons per model each. Ian: {len(NEW)} open blind votes from Nov 30, at every effort level.",
       f"Bar: range across the {nj} judges. {len(VMODELS)} models, {len(runs)} apps. "
       + (f"Ian has no votes on {' or '.join(VLABEL[m] for m in NO_IAN)}." if NO_IAN else "")
       + (f"\nOpus 5.5: the judges' figures are for its December apps (Dec 17); Ian's votes were on its October apps." if OPUS_DECEMBER else "")
       + f"\nIan's Gemini lead here was tested on a {len(ballot_block('G'))}-pair ballot on Dec 13 and not confirmed. " + SRC)
legend_row(fig, [(f"{nj.capitalize()} LLM judges: mean, with their range", S1), ("Ian's blind votes", S2)], 1.08)
fig.savefig(OUT / "1-models.png", dpi=DPI); plt.close(fig)

# 2. Effort within a model
eff = {}
for m in VMODELS:
    ef = [e for e in efforts_of(m) if e != "default"]
    if len(ef) < 2: continue
    xs = [100 * effort_share(SCHEDULE[j], m)[0] for j in JUDGES]
    tk = lambda e: (lambda v: st.median(v) if v else None)([r["thinking_tokens"] for r in of_setting(f"{m}__{e}") if r["thinking_tokens"] is not None])
    eff[m] = (xs, effort_share(SCHEDULE[JUDGES[0]], m)[1], tk(ef[0]), tk(ef[-1]), ef[-1])
eorder = sorted(eff, key=lambda m: -st.mean(eff[m][0]))
H = row_h(len(eorder), 1.52, 0.56, 0.317)
fig = plt.figure(figsize=(W_IN, H), dpi=DPI); ax = fig.add_axes((0.215, 0.56 / H, 0.43, 1 - 2.08 / H)); pct_axis(ax, len(eorder))
ax.axvline(50, color=MUTED, linewidth=1, zorder=2); ax.text(50, -0.72, "coin flip", fontsize=8.5, color=MUTED, ha="center", va="bottom")
for i, m in enumerate(eorder):
    xs, n, t0, t1, top = eff[m]
    ax.plot([min(xs), max(xs)], [i, i], color=S1_TINT, linewidth=7, solid_capstyle="round", zorder=3)
    ax.scatter([st.mean(xs)], [i], s=58, color=S1, edgecolor="#ffffff", linewidth=1.6, zorder=4)
    y = ax.transData.transform((0, i))[1] / fig.bbox.height
    fig.text(0.705, y, f"{st.mean(xs):.0f}%", fontsize=9.5, color=INK, ha="right", va="center")
    fig.text(0.775, y, f"{n}", fontsize=9.5, color=MUTED, ha="right", va="center")
    fig.text(0.965, y, "not reported" if t0 is None else f"{k_tokens(t0)} to {k_tokens(t1)}", fontsize=9.5, color=INK2 if t0 is not None else MUTED, ha="right", va="center")
ax.set_yticks(range(len(eorder))); ax.set_yticklabels([VLABEL[m] for m in eorder])
ytop = 1 - 1.36 / H
for x, t in ((0.705, "Mean"), (0.775, "Pairs"), (0.965, "Thinking tokens,\nlowest to highest level")):
    fig.text(x, ytop, t, fontsize=8.5, color=INK2, ha="right", va="bottom", linespacing=1.3)
n_most = st.mode(eff[m][1] for m in eff); others_n = sorted({eff[m][1] for m in eff} - {n_most})
header(fig, "More effort usually won, but not for every model",
       f"Same model at two effort levels: how often the higher-effort app was preferred (ties count half). Dot: mean\nof the {nj} judges. Bar: their range. {n_most} pairs for most models, {others_n[0]} to {others_n[-1]} where shown.",
       f"Thinking tokens: median of each level's apps. Qwen3 Coder Next has no effort setting. {SRC}")
fig.savefig(OUT / "2-effort-by-model.png", dpi=DPI); plt.close(fig)

# 3. Does a judge favour its own model?
groups = [JUDGE_LABEL[j] for j in JUDGES]
rates_oct = {j: model_rates(SCHEDULE_OCTOBER[j]) for j in JUDGES}   # rule 3 uses the round's apps
own = [100 * rates_oct[j][JUDGE_MODEL[j]][0] for j in JUDGES]
others = [100 * st.mean(rates_oct[k][JUDGE_MODEL[j]][0] for k in JUDGES if k != j) for j in JUDGES]
H = 4.6
fig = plt.figure(figsize=(W_IN, H), dpi=DPI); ax = fig.add_axes((0.07, 0.15, 0.91, 0.47))
ax.set_xlim(-0.6, len(groups) - 0.4); ax.set_ylim(0, 100)
ax.spines[["top", "right", "left"]].set_visible(False); ax.yaxis.grid(True, color=GRID, linewidth=0.8); ax.set_axisbelow(True)
ax.tick_params(axis="y", length=0, labelcolor=MUTED, labelsize=9); ax.tick_params(axis="x", length=0, pad=6)
ax.set_yticks(range(0, 101, 25)); ax.set_yticklabels([f"{t}%" for t in range(0, 101, 25)])
fig.canvas.draw(); px = ax.get_window_extent().width / len(groups); bw, gap = 64 / px, 4 / px
for gi in range(len(groups)):
    x0 = gi - (2 * bw + gap) / 2
    for si, (vals, color) in enumerate(((own, S1), (others, S2))):
        x = x0 + si * (bw + gap); rounded_bar(ax, x, bw, vals[gi], color)
        ax.text(x + bw / 2, vals[gi] + 1.2, f"{vals[gi]:.0f}%", ha="center", va="bottom", fontsize=8.5, color=INK2, zorder=4)
    ax.text(gi, max(own[gi], others[gi]) + 9.5, f"{own[gi] - others[gi]:+.0f} points", ha="center", va="bottom", fontsize=8.5, fontweight="semibold", color=INK)
ax.set_xticks(range(len(groups))); ax.set_xticklabels(groups, color=INK2)
n_home = sum(1 for o, x in zip(own, others) if o - x >= 10)
header(fig, f"{WORD.get(n_home, str(n_home)).capitalize()} of the {nj} judges rated their own model well above the others' view",
       f"Each judge model as a contestant: share of comparisons it won against the other {len(VMODELS) - 1} models,\naccording to itself and according to the other {nj_other} judges. {N_CROSS} comparisons, apps made at high effort.",
       f"Ties count half. Every judge saw the same pairs, as unlabelled screenshots. {SRC}")
legend_row(fig, [("Rated by its own judge", S1), (f"Mean of the other {nj_other} judges", S2)], 1.22)
fig.savefig(OUT / "3-own-model.png", dpi=DPI); plt.close(fig)

# 4. Cost and preference
hi = lambda m: "high" if of_setting(f"{m}__high") else "default"
cost = {m: cost_high(m) for m in VMODELS}
H = 5.4
fig = plt.figure(figsize=(W_IN, H), dpi=DPI); ax = fig.add_axes((0.085, 0.14, 0.885, 0.62))
ax.set_xscale("log"); ax.set_xlim(0.005, 4.5); ax.set_ylim(0, 100)
ax.spines[["top", "right", "left"]].set_visible(False); ax.yaxis.grid(True, color=GRID, linewidth=0.8); ax.set_axisbelow(True)
ax.tick_params(axis="both", length=0); ax.tick_params(axis="y", labelcolor=MUTED, labelsize=9)
ax.set_yticks(range(0, 101, 25)); ax.set_yticklabels([f"{t}%" for t in range(0, 101, 25)])
ax.set_xticks([0.01, 0.1, 1]); ax.set_xticklabels(["1¢", "10¢", "$1"]); ax.xaxis.set_minor_locator(matplotlib.ticker.NullLocator())
ax.axvline(0.10, color=GRID, linewidth=0.8, zorder=1)
ax.scatter([cost[m] for m in VMODELS], [100 * judge_mean(m) for m in VMODELS], s=58, color=S1, edgecolor="#ffffff", linewidth=1.6, zorder=4)
OFF = {"fable-5-2": (0, 8, "center", "bottom"), "gpt-6-3-astra": (9, 0, "left", "center"), "opus-5-5": (0, 8, "center", "bottom"), "sonnet-5-5": (0, 8, "center", "bottom"), "fable-5-1": (9, 0, "left", "center"), "gpt-6-2-sol": (-9, 0, "right", "center"),
       "gpt-6-2-astra": (9, 0, "left", "center"), "gemini-4-neon": (-9, 2, "right", "center"), "gemini-4-carbon": (9, 0, "left", "center"), "haiku-5-5": (0, 8, "center", "bottom"),
       "kimi-k3-1": (9, -2, "left", "center"), "grok-4-7": (0, -9, "center", "top"), "gpt-6-luna": (0, 8, "center", "bottom"), "glm-5": (9, 0, "left", "center"),
       "qwen3-coder-next": (9, 4, "left", "center"), "gpt-oss-120b": (9, -5, "left", "center")}
for m in VMODELS:
    dx, dy, ha, va = OFF[m]
    ax.annotate(VLABEL[m], (cost[m], 100 * judge_mean(m)), xytext=(dx, dy), textcoords="offset points", fontsize=8.8, color=INK2, ha=ha, va=va, zorder=5)
ax.set_xlabel("Median cost per app at high effort, standard API prices (log scale)", fontsize=9, color=INK2, labelpad=8)
ten = [m for m in VMODELS if cost[m] >= 0.10]
header(fig, "Above 10 cents an app, price was a weak guide to preference",
       f"Cost per app against the share of comparisons won (mean of the {nj} judges, high effort).\nRank correlation: {spearman([cost[m] for m in VMODELS], [judge_mean(m) for m in VMODELS]):.2f} across all {len(VMODELS)} models, "
       f"{spearman([cost[m] for m in ten], [judge_mean(m) for m in ten]):.2f} among the {len(ten)} that cost 10 cents or more.",
       (f"December apps: Opus 5.5's share and cost, Sonnet 5.5's cost. " if OPUS_DECEMBER else "")
       + f"Qwen3 Coder Next at its one level. {SRC}")
fig.savefig(OUT / "4-cost-vs-preference.png", dpi=DPI); plt.close(fig)

# 5. Ranks against a public leaderboard
shared = [m for m in order if m in ARENA]
def ranks(vals):
    """Rank 1 = best; ties share the mean rank and are drawn slightly apart."""
    s = sorted(vals, reverse=True); out = []
    for v in vals:
        out.append(s.index(v) + 1 + (s.count(v) - 1) / 2)
    return out
cols = [ranks([judge_mean(m) for m in shared]), ranks([ARENA[m][1] for m in shared]), ranks([ian[m][0] for m in shared])]
def spread(col):
    seen = {}; out = []
    for r in col:
        k = seen.get(r, 0); seen[r] = k + 1; out.append(r + (0.5 if col.count(r) > 1 else 0) * (1 if k else -1) * 0.56)
    return out
cols = [spread(c) for c in cols]
colour = lambda m: S1 if VENDOR[m] == "Anthropic" else S2 if VENDOR[m] == "Google" else S3 if VENDOR[m] == "OpenAI" else QUIET
H = 6.0
fig = plt.figure(figsize=(W_IN, H), dpi=DPI); ax = fig.add_axes((0.21, 0.07, 0.58, 0.665))
ax.set_xlim(-0.05, 2.05); ax.set_ylim(len(shared) + 0.6, 0.4); ax.axis("off")
for x in (0, 1, 2): ax.plot([x, x], [0.6, len(shared) + 0.4], color=GRID, linewidth=0.8, zorder=1)
for i, m in enumerate(shared):
    ys = [c[i] for c in cols]; c = colour(m)
    ax.plot([0, 1, 2], ys, color=c, linewidth=2 if c != QUIET else 1.6, zorder=3 if c != QUIET else 2, solid_capstyle="round", solid_joinstyle="round")
    ax.scatter([0, 1, 2], ys, s=44, color=c, edgecolor="#ffffff", linewidth=1.6, zorder=4)
    ax.text(-0.07, ys[0], f"{VLABEL[m]}   {round(cols[0][i] + 0.001) if cols[0][i] % 1 == 0 else ''}".rstrip(), fontsize=9.3, color=INK2, ha="right", va="center")
    ax.text(2.07, ys[2], VLABEL[m], fontsize=9.3, color=INK2, ha="left", va="center")
ytop = 1 - 1.62 / H   # Inter 4's taller lines: clear of the legend row
for x, t in ((0, f"{nj.capitalize()} LLM judges\n(mean)"), (1, "Arena WebDev\n(public blind votes)"), (2, f"Ian's open votes\n(Nov 30, {len(NEW)})")):
    fig.text(ax.transData.transform((x, 0))[0] / fig.bbox.width, ytop, t, fontsize=9, fontweight="semibold", color=INK, ha="center", va="bottom", linespacing=1.3)
header(fig, f"Three rankings of the same {len(shared)} models: {nj} judges, Arena and Ian",
       f"Rank among the {len(shared)} models that also appear on Arena's WebDev leaderboard (1 at the top).\nNot like for like: Arena has its own prompts, many voters and mostly higher effort settings.",
       f"Arena overall board, dated Dec 15, 2026; Sonnet 5.5 at High, Kimi as K3.1 Pro. GPT-6.3 Astra (Arena #1) and Fable 5.2 are left out:\n"
       f"Ian's open votes came before them. Ian's Gemini ranks come from the Nov 30 open votes; a {len(ballot_block('G'))}-pair ballot on Dec 13 did not\n"
       f"confirm that lead.{' The judges rank Opus 5.5 on its December apps.' if OPUS_DECEMBER else ''} {SRC}")
legend_row(fig, [("Claude", S1), ("Gemini", S2), ("GPT-6", S3), ("Grok, Kimi, GLM", QUIET)], 1.08)
fig.savefig(OUT / "5-public-leaderboard.png", dpi=DPI); plt.close(fig)
print(f"Figures written to {OUT}")

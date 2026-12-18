# Round two: decision rules, set before the data

These are the rules for reading round two's ballot and new runs, copied unchanged from the private plan they
were written in. They are published here so readers can check them against the results.

- **Written:** 2026-12-01, in the round-two plan (a working document kept out of the repo).
- **Earliest timestamped copy:** 2026-12-06, identical to the text below.
- **The data they apply to came later:** the new apps were generated on 2026-12-12, and Ian voted the ballot
  on 2026-12-13. Block H of the ballot (the new models head to head) was added on 2026-12-12, after the rules
  were written, and has no rule.
- **Unchanged since that copy.** The one later edit to the plan replaced its lineup section (2026-12-12:
  the new open-weight models were dropped, so rule 5's fallback applied).

## The rules, as written

1. **Gemini (Block G, 40 votes).** Ian picks Gemini in 26 or more: the split with the judges stands (under 5% likely by chance). 21 to 25: reported as a lean, and figures 1 and 5 lose their Gemini titles. 20 or fewer: the claim is dropped.
2. **Effort outside Claude.** "More effort hurt Grok 4.7" stays only if the higher level wins under half of at least 30 judged pairs for four of the five judges, and Ian's Grok votes don't go the other way. Same test for Kimi K3.1 and Gemini 4 Carbon. Otherwise the claim becomes "no clear benefit".
3. **Home bias.** Stays if Kimi K3.1 and Grok 4.7 still rate their own model 10 or more points above the other judges on the larger set. Gemini's own gap is reported whichever way it falls.
4. **Consistency (Block C).** Reported as is. Under 7 of 10 the same would go in "how far to trust this".
5. **Open-weight models.** The observation stays in the post only if current ones were tested (DeepSeek and GLM 5.3). It then reports whatever they score. Under the fallback it is dropped.

## How they came out

From `python3 analysis/vendor_numbers.py` (its section "Round two's ballot and the decision rules"):

1. **Gemini:** Ian picked Gemini in 18 of 40 block G pairs (the other model 15, ties 7): dropped. Ties count
   as no pick here, as the rule is written and as the code had it before the votes. With ties as half, the
   convention every share uses, it would be 21.5, in the "lean" band.
2. **Effort outside Claude:** Kimi K3.1, more effort hurt, stays (four of five judges under half over 30
   pairs; Ian's eight votes 3 for the higher level, 5 against). Grok 4.7 and Gemini 4 Carbon: no clear
   benefit.
3. **Home bias:** Kimi K3.1 +38 points and Grok 4.7 +17: both stay. Gemini 4 Neon +3.
4. **Consistency:** the same app picked again in 8 of 10.
5. **Open-weight models:** dropped (the fallback applied).

## Analysis choices made after the rules

Three choices about which judged pairs feed rules 1 to 3 were made on 2026-12-12. That was after the new apps
were generated and judged, and after the judges had also compared the ballot's pairs, but before Ian cast any
ballot vote. Each is recorded in `analysis/vendor_lib.py`.

1. **The schedule is the planned pairs.** Rules 2 and 3 use the pairs the harness's seeded schedule drew
   (`analysis/vendor_schedule.mjs`). Before Dec 12 the schedule was every pair all judges had compared. Once the
   judges had also compared the ballot's pairs, that definition let in extra pairs unevenly: 20 more Gemini
   pairs against the top five, and 38 within-model pairs for Grok 4.7 and 34 for Kimi K3.1 instead of 30. The
   change was made to keep the comparison counts even. A provisional rule 2 result had been seen under the old
   definition; the verdicts are the same under both.
2. **The ballot's pairs stay in the schedule.** Pairs Ian voted on before the ballot leave the schedule, as in
   round one. The ballot's pairs were kept, because 45 of them are schedule pairs, including all 20 Gemini
   pairs against the top five, and removing them would take Gemini's hardest matchups out of the judges' numbers.
3. **Gemini 4 Carbon got 10 effort pairs per pair of levels** (Ian, Dec 12), where the other models got 5. It
   has three effort levels, so 5 would have given it 15 pairs, short of rule 2's 30.

Rules 2 and 3 under the alternatives, from the end of `python3 analysis/vendor_numbers.py`:

- **The pre-Dec 12 schedule:** every verdict is the same.
- **The ballot's pairs removed as well:** Kimi K3.1 drops to 26 effort pairs. Four of five judges still have the
  higher level winning under half, but at fewer than 30 pairs rule 2 would say "no clear benefit" instead of
  "more effort hurt". Grok 4.7 and Gemini 4 Carbon are unchanged, and so are both home-bias results.
- **Carbon at 5 pairs per pair of levels:** 15 pairs, so "no clear benefit", the verdict it got anyway.

## Follow-ups decided on Dec 16, before their data

Two follow-ups were added after the round's results were known. How each is reported is fixed here, before any of
its data exists. Neither can change a verdict of rules 1 to 5.

### A. Effort pairs for the four original Claude models

- **What:** Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5 get the within-model schedule the other models with effort
  levels got: 5 app pairs per pair of levels, about 30 pairs a model, drawn by the harness's seeded schedule and judged
  in both orders by all five judges. `analysis/vendor_schedule.mjs` lists the four models at 5.
- **Why:** they had 2 pairs per pair of levels (11 or 12 pairs), so their effort results had the widest intervals.
  Opus 5.5's 88% ran from 47 to 100%.
- **Reported:** each model's higher-level share, the mean of the five judges with its 95% interval, from the larger
  schedule, in place of the 11- and 12-pair figures, whichever way they come out. Rule 2 covers only models outside
  Claude, so no verdict can change; the write-up's sentences on Claude and effort are rewritten from the new numbers.
  The models' shares against each other don't change: those use cross-model pairs only.

### B. Drift check for Opus 5.5 and Sonnet 5.5

- **What:** this round's Claude apps were made in October, for round one; the other vendors' were made in December.
  Five new apps each from Opus 5.5 and Sonnet 5.5 at high effort, with the same brief, prompt and settings, are made
  in a separate experiment, `results/even-keel-drift`, beside copies of October's five (`r01` to `r05`; new ones are
  `r06` to `r10`). Every October app is judged against every new one: 25 pairs a model (`results/even-keel-drift/pairs.json`),
  both orders, all five judges. The new apps never enter `results/even-keel-vendors`.
- **Reported:** for each model, the share of comparisons the December apps win, the mean of the five judges, with a
  95% interval from resampling each side's apps. If the interval leaves out 50%, the write-up says that model's apps
  changed since October, in which direction, and that the round's Claude results use October's apps. If it includes
  50%, it says no change was detected with five apps a side, not that there was none. Ian does not vote on these pairs.

### How the follow-ups came out (Dec 17)

- **A.** Run in full: every judge compared every new pair, with no errors. Under the schedule's existing rule
  (pairs Ian voted on in round one stay out), each model has 26 or 27 effort pairs. The higher level's share,
  mean of the five judges with its 95% interval: Sonnet 5.5 88% (75 to 98%), Fable 5.1 79% (61 to 94%),
  Haiku 5.5 79% (57 to 92%), Opus 5.5 79% (51 to 94%). They were 88%, 73%, 75% and 88% on 10 to 12 pairs.
  The cross-model numbers did not change.
- **B.** All ten new apps arrived complete, passed all 15 tests and used the same prompt. Each judge compared
  all 25 pairs a model in both orders (`python3 analysis/drift_numbers.py`). Opus 5.5: December's apps won 75%,
  95% interval 55 to 92%, so its apps changed since October, for the better by the judges, and the round's
  Opus 5.5 results use October's apps. Sonnet 5.5: 40%, interval 14 to 70%, so no change was detected with
  five apps a side.

## Follow-up C, decided on Dec 17, before its data: Opus 5.5 in the ranking on its December apps

- **Why:** follow-up B found Opus 5.5's December apps better than October's, and October's Opus 5.5 can no longer be
  used. Ian asked for the costs and comparisons to be as current as possible.
- **What:** the ranking's 30 cross-model pairs for Opus 5.5 are judged again, each October app swapped for a December
  one (r01 to r06, ..., r05 to r10) against the same opponent apps, in both orders, by all five judges
  (`results/even-keel-opus-dec`, `pairs.json`).
- **Reported:** Opus 5.5's share of those 30 pairs, the mean of the five judges with a 95% interval from resampling the
  apps, next to October's share of the same pairs.
- **Used in the write-up:** the current ranking (the models figure, the short answer, the cost figure and its
  correlations, and the Arena comparison) uses these verdicts in place of October's Opus 5.5 ones, including each
  other model's two pairs against Opus 5.5. The October-based numbers are kept in a note. Cost per app at high for
  Opus 5.5 and Sonnet 5.5 uses their December apps. Sonnet 5.5's December apps are not judged against the field:
  its drift check found no change.
- **Unchanged:** rules 1 to 5 keep their verdicts, computed on the round's apps as fixed. Opus 5.5's effort results
  stay on October's apps, since only high-effort apps were made in December.

### How follow-up C came out (Dec 17)

Run in full: every judge compared all 30 pairs in both orders, with no errors. On its December apps Opus 5.5 won
97% of the pairs (the judges 93 to 100%; 95% interval 94 to 100%), against 81% for its October apps on the same
pairs (75 to 88%). In the current ranking it is first with every judge; Fable 5.2 is second at 87%. Rules 1 to 5
and the home-bias numbers are unchanged (checked against `OPUS_APPS=october`).

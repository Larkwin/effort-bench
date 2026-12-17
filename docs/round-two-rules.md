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

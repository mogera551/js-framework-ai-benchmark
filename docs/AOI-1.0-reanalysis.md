# AOI@2026-12 reanalysed — step 1 of 1.1

**2026-12-19, audit §292, issue #10.** This reads the first measurement again without
running anything. It is a diagnostic of 1.0: it moves no published value (§14-2), and
none of it is a rule of 1.0. It is read before 1.1 makes any run of its own, so 1.1 may
design from it. It does not choose a task by a difference between frameworks
(`docs/AOI-spec-1.1-draft.md`).

The record is `corpus/reanalysis-1.0.json`, written by
`node tools/score/reanalyze.mjs --dir stage5-0.9-claude-sonnet-5-5 --dir stage5-0.9-claude-opus-5-5 --out corpus/reanalysis-1.0.json`
over the 5,600 scored runs. The tool scores through `tools/score/score.mjs`; the hook it
uses leaves the published report byte-identical (`npm run check:publication`).

---

## 1. Which values tell the frameworks apart

For each axis and the composite: the variance between the five frameworks' values,
against the variance the same value has across ten replicate parts of the runs (prompt
variant × seed mod 5), scaled to a framework's value. A ratio near 1 means the
frameworks differ by about as much as the runs do.

| Value | angular | react | solid | svelte | vue | Ratio |
|---|---:|---:|---:|---:|---:|---:|
| I | 0 | 0 | 0 | 0 | 0 | constant |
| R | 0 | 0 | 0 | 0 | 0 | constant |
| V | 100 | 100 | 100 | 100 | 100 | constant |
| K | 66.67 | 66.67 | 66.67 | 66.67 | 66.67 | constant |
| T | 100 | 100 | 100 | 100 | 100 | constant |
| P | 100 | 100 | 100 | 100 | 85 | 13.5 |
| A | 90 | 95.45 | 95.23 | 95.45 | 95.45 | 4.8 |
| AOI-total | 62.15 | 62.92 | 62.82 | 63.14 | 59.88 | 12.6 |

L is demoted at nine of the ten points, so it has no framework value.

**The composite has a ceiling of 63.14 under the constant axes.** With I and R at 0, V
and T at 100, K at 66.67 and D and L demoted, a point with every other axis at its top
scores 63.14. Seven of the ten points are at 63.14 before B's deduction (§2). What
separates the frameworks is three things, each in one place:

- **P**: vue at claude-sonnet-5-5, 70 against 100 everywhere else. Its first submission
  of t-basket (Generation L2) was not green in 6 of 20 runs.
- **A**: angular at claude-opus-5-5, 84.55 against 95 or more everywhere else (§3).
- **B**: angular, react and solid at claude-opus-5-5 (§2).

## 2. B's deduction decides the top

AOI-total subtracts (F + B)·π (§7.2). Without B:

| Framework | AOI-total | Without B | B·π at opus |
|---|---:|---:|---:|
| svelte | 63.14 | 63.14 | 0 |
| react | 62.92 | 63.14 | 0.436 |
| solid | 62.82 | 63.12 | 0.607 |
| angular | 62.15 | 62.80 | 1.306 |
| vue | 59.88 | 59.89 | 0.008 |

At claude-sonnet-5-5 B is 0 at every framework but angular, where B·π is 0.008. Without B,
react and svelte tie at 63.14, and the published order of the first two is B's.

## 3. A is the number of steps before the first submission

A is the share of runs green with no hint (§5.2-A). The only hint that fired is the
idle hint, after N_idle agent steps without a submission. Almost every step is a file
read (21,346 of 21,348 `agent.step` events).

**The hints are few and concentrated.** 66 runs had one:

- 50 are t-repair-todo under its held-out wording v2: every run of that wording, five
  at each framework and model. The wording, not the framework, triggers it, and it
  lowers A equally everywhere, which is why A tops out at 95.45.
- 15 more are angular × claude-opus-5-5: t-saved-notes 10, t-two-field-form 3,
  t-note-list 1 and t-repair-todo v1 1. These are angular's difference.
- The last is one run of t-stock-list at solid × claude-sonnet-5-5.

Hinted runs read 9.2 files before their first submission; the rest read 3.7. At
claude-opus-5-5 angular read 6.1 files before its first submission, the other frameworks
3.1 to 4.5. angular reads more than the other four's mean on 14 of the 16 tasks
(t-saved-notes 7.7 against 4.4, t-tally-board 5.7 against 3.4), so its extra steps are a
property of the framework's project as the agent explores it. This is K's ground as much as A's (carry-forward 13).

**A and the order depend on N_idle.** At or below the registered 10 the reading is
exact: the events up to the first hint are what the agent did unhinted, and a lower
value only fires earlier on them. At 10 the simulation reproduces all 66 recorded hints
and fires on no other run of the ladder. Above 10 the hinted runs went on under the
hint, so the value is a band.

| N_idle | angular A / total | react | solid | svelte | vue | First two |
|---|---|---|---|---|---|---|
| 4 | 0 / 56.66 | 17.5 / 58.17 | 14.92 / 57.92 | 1.14 / 57.39 | 7.5 / 54.79 | react, solid |
| 5 | 19.39 / 57.84 | 57.58 / 60.61 | 57.88 / 60.54 | 37.73 / 59.62 | 39.62 / 56.61 | react, solid |
| 6 | 44.02 / 59.34 | 78.86 / 61.91 | 74.17 / 61.54 | 73.33 / 61.79 | 59.77 / 57.79 | react, svelte |
| 7 | 53.79 / 59.94 | 85 / 62.28 | 83.33 / 62.09 | 84.39 / 62.46 | 73.94 / 58.62 | svelte, react |
| 8 | 69.17 / 60.88 | 86.36 / 62.37 | 87.35 / 62.34 | 84.47 / 62.47 | 84.92 / 59.26 | svelte, react |
| 9 | 79.39 / 61.5 | 88.64 / 62.5 | 88.41 / 62.4 | 86.82 / 62.61 | 89.09 / 59.51 | svelte, react |
| 10 (registered) | 90 / 62.15 | 95.45 / 62.92 | 95.23 / 62.82 | 95.45 / 63.14 | 95.45 / 59.88 | svelte, react |
| 11 and 12 | 90–100 / 62.15–62.76 | 95.45–100 / 62.92–63.2 | 95.23–100 / 62.82–63.11 | 95.45–100 / 63.14–63.41 | 95.45–100 / 59.88–60.15 | svelte, react |

The value at 6 is §15 item 14's, reproduced. Below 7 the first two change places, and
below 6 A falls apart: at 4 every framework's A is under 18.

## 4. First submissions, repairs and failures

| | Runs |
|---|---:|
| green at the first submission | 5,458 (97.46%) |
| green after more submissions, no hint | 137 |
| never green | 5 |

- **The five never-green runs are one task and wording**: t-clear-while-filtered v2
  (Comprehension L2) at claude-sonnet-5-5, angular 2, svelte 2, vue 1. Each listed the
  function that sets the question's precondition among the impacted symbols
  (carry-forward 10).
- **Of the 142 first submissions that were not green**, 102 failed core assertions and
  40 did not build. 61 were solid, 45 vue, 16 svelte, 13 react, 7 angular. All but the
  five above were repaired.
- **Modification L4 (t-take-back) is the one cell well off the ceiling**: green at the
  first submission in 74 of 100. Generation L2 follows at 375 of 400.
- **The trap tasks tell the frameworks apart at the first submission.** solid at
  claude-opus-5-5 kept the norm at its first submission in 184 of 240 trap runs (0.77).
  Every other framework and model did in 0.97 or more. 56 of solid's 56 misses are
  t-two-field-form (Trap L2): the build passed and all five core assertions failed, and
  each run was repaired without a hint. The published R reads the end of the run, so
  this difference reaches no value.

## 5. What a run spent

Means per run, both models. Input tokens and per-call usage are not in the trace.

| Framework | Output tokens | Steps | Reads before 1st submission | Submissions | Files edited | Lines added | Lines removed |
|---|---:|---:|---:|---:|---:|---:|---:|
| angular | 565 | 6.42 | 5.14 | 1.01 | 2.35 | 52.8 | 76.7 |
| solid | 446 | 4.44 | 3.12 | 1.06 | 1.88 | 43.5 | 78.0 |
| react | 420 | 4.24 | 3.13 | 1.02 | 1.88 | 44.6 | 91.8 |
| vue | 409 | 5.13 | 3.93 | 1.06 | 1.92 | 38.6 | 62.8 |
| svelte | 352 | 4.55 | 3.47 | 1.01 | 1.92 | 35.1 | 5.1 |

- angular spends 1.6 times svelte's output tokens and about half as many steps again as
  react or solid. The order of output tokens follows B's.
- **The removed lines are mostly the scaffold**: react, solid and vue start from a demo
  app of 86 to 123 lines that a run replaces, svelte from a page of 3. Lines added is the
  closer measure of what a run wrote.
- Documents were almost never opened (0.01 to 0.03 per run; carry-forward 2).

## 6. What this gives 1.1's design

These are inputs to Step 2's decisions, not decisions.

1. **The frameworks' separation is three local phenomena under a ceiling of 63.14.** Five
   axes never moved. 1.1's tasks have to move them, and the discrimination check of
   carry-forward 19 needs a form registered before the pilot; this section's ratio is one
   candidate.
2. **A, as defined, measures how many files an agent reads before it submits, and its
   value and the top order turn on N_idle.** One wording of one task gave 50 of the 66
   hints. Step 2's decision on N_idle (carry-forward 13; with #22, since `exec.*` calls
   would count as steps) has this curve to go on.
3. **A trap is kept or not at the first submission, and that is where the frameworks
   differed**, at one task, framework and model. It is the R-compliance of #11 read at
   the first submission. If 1.1 adopts such a view it is registered before its pilot.
   This observation does not choose a trap task.
4. **Wording carries as much as framework does**: the five failures and 50 of 66 hints
   are each one held-out wording (#28, #32).
5. **Cost needs input tokens and per-call usage in the trace** (#15, #25). Output tokens
   and steps already differ by framework more than the composite does.

## Limits of this reading

- The replicate parts are tenths of the runs; for a value read from 20 runs at a point (P),
  a part holds two, and the noise estimate is coarse.
- Above N_idle 10 the values are a band, not a reading.
- Lines added and removed are counted as multisets of lines; a moved line is not a change.

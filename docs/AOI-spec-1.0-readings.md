# AOI 1.0 — which reading 0.9 ran under, where 0.9 contradicts itself

Step 2 of `docs/AOI-spec-1.0-draft.md`, first task (audit §282). **The user took every
proposal here on 2026-12-16 (audit §283):** the reading in the column "Proposed for
1.0" for each of the 45 entries, the rule at the end for the other 370, and the
treatment of the two readings chosen after the results.

`docs/AOI-spec-0.9-contradictions.md` quotes 415 places where 0.9 says two things.
Its opening list names 41 entries that could reach a score, a gate, a published
value or what is run again. This file answers three questions for each of them, and
for four more:

1. Which reading did 0.9's instruments apply?
2. Did the choice reach AOI@2026-12?
3. Was the reading fixed before Stage 5's results, as §0.2-4 requires?

**How it was checked.**

- The reading applied was read off the code: `tools/harness.mjs`, `tools/score/`,
  `tools/judge.mjs`, `tools/lib/non-degeneracy.mjs` and `tools/measure-*.mjs`.
- Where a trace can speak to an entry, Stage 5's 5,600 runs were counted under both
  readings: `tools/score/reach-of-readings.mjs`, recorded in
  `corpus/readings-reach-0.9.json`. `tools/test-reach.mjs` shows that the tool finds
  the difference on runs built to have one (21/0).
- The other 374 entries were not recounted. They were read once, by whoever had just
  read the code, and four of them were added below because they touch something
  published: §7.1, 13; §3.5, 2; §2.2, 11; §2.3, 14.

"Entry" numbers are the ledger's, by section.

## What reached AOI@2026-12

Six choices reached it. One moves a composite.

| Entry | The reading applied | What it decided | Fixed before the results? | Proposed for 1.0 |
|---|---|---|---|---|
| §7.1, 13: when a demotion is settled | At scoring, per framework × model point (§5.2-L's guards on the scored AOI(0)) | **vue's AOI-total.** L is scored at vue × sonnet alone and demoted at the other nine points. vue is 59.88; with L demoted at both its points it would be 61.30. It is fifth of five either way. | Yes: the registry's `model_axis` reading (audit §256) | The reading applied |
| §5.2, 30 and 31; §6.4, 67: where the merge order stops | A missed agreement or attribution criterion goes straight to the floor {R1, R2–5} | Which per-stage rates of R are published. No composite moves. | Yes: the registry's `kappa_R_unmeasured` reading (audit §250) | The reading applied. Only the count criterion walks the order, and it stops where no merge helps. |
| §2.3, 3: what stands when a criterion falls under its bound | The registered value | N_stall 3 and n_sub 10. Stage 4's criterion returned 1 for both, under bounds of 2 and 3. | Yes: Stage 4, before Stage 5 ran | The reading applied |
| §5.2, 27: whether a run that stalled without a query is an R1 failure | It is. R1 is read on every trap run, in its phase before the first hint. | angular's published R1 rate: 0.0292, against 0.0295 over unaided runs alone (3 of 240 runs at opus were hinted). No chain survives under either, so R is 0 both ways. | Yes: `tools/score/axes/r.mjs`, 2026-12-03 | The reading applied |
| §7.3, 1: whether branch (3) fires with no coverage-complete framework | It does not. It is a step after branch (2). | The state of the P residual row: "not defined" (P_L1 is constant) and not "not measurable". No number is published either way. | **No: 2026-12-13, with the publication's rows** | The reading applied, for later versions (see below) |
| §7.3, 2: which pairs are annotated retrievability-limited | Every pair whose coverage is incomplete | Five labels on t-note-list. No pair failed saturation, so the other reading gives none. | **No: 2026-12-13** | The reading applied, for later versions (see below) |

The last two were chosen after the results were seen. Under the draft's rule such a
reading is not one of 1.0's rules for the first measurement, even though it moves no
value. 1.0 states both as limitations of the first measurement and registers the
readings for the versions after it. The publication stays as it is.

## What did not reach it

### Counted on Stage 5's runs

| Entry | The reading applied | Evidence | Proposed for 1.0 |
|---|---|---|---|
| §2.2, 1: whether a test file the run creates is inside the evidential comparison | Inside | No run's last checkpoint holds one; 0 gates part | The reading applied |
| §2.2, 2: whether the runner manifest is subtracted | Not subtracted | No run changed a configuration file | The reading applied: three kinds are subtracted |
| §2.2, 3: which runs hold no evidential checkpoint | The affirmative predicate | 0 of 5,400 code runs hold none | The predicate. The sentence that describes it is corrected. |
| §2.2, 11: which test files the scored readings leave out | The shipped ones | No run's last checkpoint holds a created test file | The reading applied |
| §2.3, 1: whether a detection past the first that injects nothing is a firing | Every detection counts | 4 runs have one, and no run's trigger shares part | The reading applied |
| §2.3, 14: whether a regression after green moves pass@1 | No: pass@1 is submission 1 | No run went green and ended not green | The reading applied |
| §6.1, 1: the core gate of a run with no evidential checkpoint | The starting tree's verdict | No such run. Six tasks' starting trees pass a core assertion, so a later version can meet it. | The reading applied |
| §6.2, 1: whether a cell with no artifact is renormalized over | It is | No framework has such a Generation cell; F is 0 | The reading applied |
| §6.4, 28: whether a whole-file addition or deletion has a verdict | It has one | 0 gates part | The reading applied |
| §6.4, 29: whether a binary difference witnesses | It does | No binary difference | The reading applied |
| §6.4, 30: whether a file the scanner cannot read witnesses | It does not | No such file | The reading applied |
| §7.5, 13: what the over-classification residue counts | Interior gaps opened or closed (the gate evidence row's predicate) | None of 800 localizing hunks is formatting-only, so every reading gives 0 | The reading applied |
| §5.2, 4: the conditions R is measured under | C2 and C3 | No chain survives under either | The reading applied |

### Read off Stage 4's records and the publication

| Entry | Why it did not reach | Proposed for 1.0 |
|---|---|---|
| §2.3, 2: whether the first submission counts as non-shrinking | The harness does not count it. The stall trigger never fired. | It does not count, and the constraint becomes N_stall ≤ n_sub − 2, so that the trigger can always inject. 3 and 10 satisfy it. |
| §2.3, 4, 5 and 7: repairs where no criterion resolves | N_idle resolved at 10 on 20 runs, and no repair ran | At k = 0 the repair runs without a re-check, and a return under the bound is the below-bound branch's. Between-version revisions go by the order where the criterion resolves. |
| §2.3, 6: a pair broken between versions | The pair was not revised | Refused at registration |
| §3.5, 2: what a zero C2 firing rate is recorded as | C2 fired in 1 of 60 runs. The state is not-closable by its empty region. | Not-decidable: the ratio has no denominator |
| §4.5, 1: how the judge's error rate meets θ'_D | 0 errors in 402 and 505 judgments. D is demoted on another ground. | The one-sided 95% lower limit (§5.2-D), which the code applies |
| §4.5, 2 and 3; §6.2, 3 and 9; first list, 12: removals | No task was removed | Four routes can remove a task, §4.5-d's included. A framework-independent task leaves every framework, a trap placement leaves one. n_trap falls where the set cannot fill T_max, n_lev where a level has nothing left. B renormalizes wherever a Generation task is out. |
| §5.2, 11; §6.4, 39 and 66: what moves when sens_min falls | sens_min did not move | They are two states. A fall in sens_min re-registers N_ex. A count that is not the smallest that clears re-registers the claim. |
| §5.2, 12; §6.4, 65: s_min when its interval empties | 12 applicable norms at every framework; the interval holds | §5.2-I's default: the reciprocal of one more than the n_app row's floor |
| §6.4, 100 and 101: the class a pair's floor is read in | The test applies one statistic to every pair and reads no class | The class says what a reader can expect of a pair and decides no exclusion |
| §6.4, 104: a cell with no framework | All 13 tested pairs kept five frameworks | A cell no placement fills is no pair and takes no label. One the floors emptied is under-powered. |
| §6.4, 118: which pilot runs n_sub's criterion reads | With C-mix's 80 runs in or out the criterion returns 1, under the bound | Every run in the types the cap governs, C-mix included |
| §7.6, 1: whether a matching `excluded@v` is enough | No other version is compared | The slice composition has to match as well, wherever `excluded@v` is named |
| §7.6, 6: a composite's non-same-task share | F is 0, so its share is 0 and the published sum is the same | F's share is added where F is not 0 |
| §9, 3: what a sustained challenge runs again | No challenge was made | Re-aggregation is enough only where the trap selection and every file in the tree stay as they were. The affected cells run again otherwise. |

## The other 370 entries

They are quotations that do not resolve, counts that disagree, wrong direction
words, two names for one thing, and rules that meet only in states no version has
reached. The rule for settling them, entry by entry, without asking about each:

1. Where the harness, the scorer or a registered tool implements one side, 1.0 takes
   that side.
2. Where none does and §0.4 names an owner for the rule, 1.0 takes the owner's
   statement.
3. Where neither settles it, the entry comes back to the user, with both sides and a
   recommendation.
4. A wrong quotation, count, name or direction word is corrected to what it points
   at.
5. Every settlement is recorded beside its entry, and the scorer's report stays
   byte-identical.

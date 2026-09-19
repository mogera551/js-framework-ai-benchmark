# AOI spec 0.7 — proposed changes

What this is: the eleven live holes of `AOI-spec-0.6-holes.md`, turned into
changes a 0.7 author can act on. Not a specification, and not an edit to 0.6 —
**the 0.6 body is frozen and nothing here touches it.**

**Applied and adopted.** `AOI-spec-0.7.md` carries these changes at their sites and is the canonical 0.7 (audit §191). Where the
body departs from a proposed text below, section H records the departure and
the reason, and the entry is left as it was proposed.

**The authority this draft operates under is §0.2-4.** That principle registers
every numeric constant, acceptance test and fallback in §6.4 *before the data
that will decide it is collected*, and closes with "Stages 4–5 evaluate the
registered checks mechanically; no design decision is made after results are
visible", admitting exactly one exception it names. So a proposal here is
legitimate in one form only: **a rule or registration for 0.7, argued from
0.6's published record, fixed at the version boundary ahead of 0.7's own
data.** §2.3 says the same thing from its side — an upward re-registration is
"a re-registration at a version boundary, argued from the published firing
shares under §0.2-4". Every entry below is written in that form. Any entry that
would read as a retroactive change to 0.6, or as a value chosen after seeing
0.6's results, is out of scope and is marked so where the temptation arises.

**Every entry carries six things**, because four of them are what this
repository's audit kept finding missing:

| | |
|---|---|
| **Hole** | the ledger entry and the audit section that found it |
| **Site** | the sentence or row 0.7 would change |
| **Change** | what it would say |
| **Proposed text** | the sentence 0.7 would carry, written to be dropped into the site — a proposal that stops at "name the estimator" leaves the author to guess the register, and guessing it is how A1 came to propose a one-row edit for something §6.4's own rows do in two |
| **Moves** | what else 0.7 must edit in the same pass, per §0.4's registered move lists — a change that drags consumers and does not name them is how a figure goes stale in three places at once |
| **Check** | the instrument that would verify it, since a claim survives until it is turned into a check |

Figures cited below are computed, not transcribed: each names the read-out in
`corpus/` and the tool that wrote it.

---

## A. Rows that register a level and not the estimator that returns it

Three rows register *how much* and leave *how it is computed* open, so two
conforming versions can report different numbers from the same data. **None of
the three moves a registered value**, which is what makes them the cheapest
entries here. Two are a sentence in one §6.4 row; A1 is two sentences in two
sites, because §6.4's own rows put the estimator in the consuming section and
name it from the row — a shape this draft's first form got wrong by proposing
the row carry it alone.

### A1 — θ_D / θ'_D names no estimator (hole 2, audit §156)

- **Site.** §6.4's θ_D / θ'_D row **and §5.2-D** — two sites, for the reason
  below.
- **Change.** §6.4's own pattern is not "the row states the estimator". The
  θ_sat row registers the value and says "**the estimator, the sample it is
  computed on and the side of the interval are §7.3's, and this row names
  the**" owner; the a_uniq row states its estimator inline only because that
  row's own (iii) uses it. So the faithful repair is the θ_sat form: **the
  θ_D / θ'_D row names §5.2-D as the owner of the estimator, the sample and
  the side, and §5.2-D states which estimator it is.**
- **Proposed text.**
  > *In §6.4's θ_D / θ'_D row, after the registered levels:* the values are
  > registered here; the estimator, the sample it is computed on and the side
  > of the interval are §5.2-D's, and this row names that section as their
  > owner rather than restating them.
  >
  > *In §5.2-D, where the conformance test is stated:* the rates are judged on
  > the **one-sided 95% Clopper-Pearson lower bound**, the estimator §6.4's
  > a_uniq and θ_sat rows are read under, taken over the held-out pairs pooled
  > across tasks and across the panel's frameworks.
- **Moves.** §5.2-D, which is the site that gains the estimator. The draft's
  first form said "nothing", on the assumption that the row could carry the
  estimator by itself — which §6.4's own rows refute. No registered VALUE
  moves, so §0.4's registry-value list is still walked and still returns
  nothing.
- **Check.** `tools/check-judge.mjs` already computes both Wilson and
  Clopper-Pearson and lets the harsher decide; once §5.2-D names one, the
  checker reads that one and the other becomes a diagnostic.

### A2 — run_limit's token ceiling names no statistic (hole 11, audit §177–§178)

- **Site.** §6.4's run_limit row, the clause deriving the token ceiling from
  "the observed newly supplied-or-generated tokens per call".
- **Change.** Name the statistic of that distribution — p50, p90 or the
  maximum — over the converging runs the row already fixes as the population.
- **Why it matters, measured.** With the ledger-to-trace join in place, the
  candidates at the registered 600-invocation ceiling over the seventeen
  converging runs of audit §183 are **1,191,300 (p50), 1,712,600 (p90) and
  1,749,360 (max)** newly supplied-or-generated tokens
  (`corpus/run-limit.json`, `tools/measure-run-limit.mjs`). Over the ten runs
  of audit §178 they were 1,444,125 / 1,749,360 / 1,749,360, and before the
  join, read per API request, the same row admitted 1,522,200 / 1,998,300 /
  8,086,800. Every one of those satisfies the row as written — and the p50
  alone moved from 1,444,125 to 1,191,300 as the sample went from ten runs to
  seventeen, which is the spread an unnamed statistic leaves two versions free
  to report.
- **Proposed text.**
  > *In §6.4's run_limit row, replacing the clause that derives the token
  > ceiling:* the token ceiling is the call ceiling times the **p90** of the
  > observed newly supplied-or-generated tokens per call over the converging
  > runs of the Stage 4 pilot — the statistic named here because the row
  > registers the quantity and a quantity without a statistic is a derivation
  > two versions can run differently on one distribution; the call is the
  > invocation this row's ladder-paced bound is written in, and not an API
  > request, one of which can carry several tool calls.
- **Moves.** Nothing, for the same reason as A1 — unless 0.7 also re-registers
  the ceiling itself, which is B2's entry and carries its own list.
- **Check.** `tools/measure-run-limit.mjs` publishes all three candidates side
  by side; naming one turns that block from a disclosure into a derivation.

### A3 — a_uniq registers the sample's size and not its difficulty (hole 1, audit §156)

- **Site.** §6.4's a_uniq / N_syn row.
- **Change.** Register the confounder composition beside N_syn — which classes
  of distractor, at what shares — so that two versions' rates are rates over
  the same difficulty.
- **Why it matters, measured.** Dropping either planted confounder clears the
  0.90 threshold (92.82% / 94.13%), so a version can pass by planting an easier
  sample (`tools/check-attribution.mjs` prints the sensitivity beside the rate).
- **Proposed text.**
  > *In §6.4's a_uniq / N_syn row, beside the registered N_syn:* the sample's
  > **composition** is registered with its size — the classes of confounder it
  > plants and the share of the N_syn traces each occupies — because the rate
  > this row thresholds is a function of how hard the sample is, and a version
  > that plants an easier one passes the same threshold on a different
  > question. A version that changes the composition re-registers it here and
  > publishes both compositions with the rates, the two rates not being rates
  > over one population.
- **Moves.** §0.4's registry-value list records that a_uniq / N_syn is read by
  §5.2-R's attribution criterion. Registering the composition does not move the
  criterion's population or its threshold, so the entry must say so explicitly
  — the list is walked and returns nothing, which is a result and not an
  omission.
- **Check.** `tools/check-attribution.mjs`, extended to assert the registered
  composition rather than only to report the sensitivity.

---

## B. The calibration machinery of §2.3, and what the trace does not carry

### B1 — §2.3's censoring argument assumes the pilot ran at the registered values (hole 9, audit §176)

- **Site.** §2.3's calibration paragraph, beside the empty-population and
  below-bound branches it already registers.
- **Change.** Register a third branch: **where the Stage 4 pilot ran a
  parameter at a stand-in below its registered value, that row is not
  re-derivable from that pilot; the registered value stands and the version
  publishes the stand-in beside the not-re-derived record.**
- **Why it matters, measured.** §2.3's ratchet ("confirm or lower, never
  raise") is argued from the pilot running *at* the registered value. In this
  repository's first pilot it did not: every one of the 14 runs cut off before
  a first submission fired at **exactly 10 agent steps**, the stand-in, so the
  criterion could return at most 9 whatever the frameworks did — and it
  returned 9 (`corpus/knob-calibration.json`, `tools/measure-knobs.mjs`). Run
  again at the registered 30, the same criterion returns **13** on an
  uncensored population of k = 38 (`corpus/knob-calibration-p4.json`) — and
  returned 10 when that population was 20, a movement B2 reads.
- **Proposed text.**
  > *In §2.3's calibration paragraph, beside the empty-population and
  > below-bound branches:* **where the pilot ran a parameter at a stand-in
  > below the value registered for it, that parameter is not re-derivable from
  > that pilot.** The criterion reads a population the stand-in produced rather
  > than the one the registered value would have — a run the stand-in
  > interrupted leaves the unaided population by the interruption and not by
  > anything the subject did — so the censoring this section argues the ratchet
  > from does not hold, and the value the rule returns is bounded by the
  > stand-in whatever the frameworks did. **The registered value stands and the
  > version records that it was not re-derived, in §7.5's agent steps and
  > unhinted phase row, naming the row the state was reached for and the
  > stand-in the pilot ran.**
- **Moves.** §2.3's branches are read by the (iii) items of the N_stall, N_idle
  and n_sub rows; a branch added to §2.3 is named by those three in the same
  pass. No registered value moves, so §0.4's lists are not otherwise reached.
- **Check.** `tools/measure-knobs.mjs` detects the wall from the data — where
  every pre-submission firing lands on one step count, that count is the
  stand-in — and its control asserts that disagreeing firings detect none.
  The branch would be read off that detector rather than declared.

### B2 — should 0.7 re-register N_idle at 13? Not on this evidence

This is the entry where §0.2-4 bites hardest, and the proposal is **to
register the rule and not the value**.

- The criterion has now resolved twice on uncensored populations, and **the
  value moved between the two**: **10** at k = 20 (audit §178), **13** at
  k = 38 (audit §183), against a registered 30
  (`corpus/knob-calibration-p4.json`, `tools/measure-knobs.mjs`). §2.3's
  ratchet permits a lowering, and both returns are one. But a value that moves
  three steps when its population doubles is not a value to carry across a
  version boundary.
- **An earlier form of this entry argued thinness from a different fact, and
  that fact no longer holds.** Over the ten converging runs audit §178 had, the
  p90 and the maximum of API seconds per invocation were the same observation.
  At seventeen they are not — 5.19 at p90, 7.03 at the maximum
  (`corpus/run-limit.json`). The entry stands on the ground that survived the
  larger sample, and not on the one that did not.
- **What 0.7 should register instead:** the branch of B1, plus the requirement
  that the pilot runs each parameter at its registered value. Then 0.7's own
  Stage 4 returns a value by the rule already registered, which is what §0.2-4
  asks, rather than 0.7 inheriting a digit chosen from the thirty-eight runs of
  0.6's p4.
- **Proposed text.**
  > *In §2.3, with the branch B1 registers:* the Stage 4 pilot runs N_stall,
  > N_idle and n_sub at the values §6.4 registers for them, that being the
  > premise the censoring argument above rests on; a pilot that runs any of
  > them at a stand-in falls to the branch above for that row and for that row
  > alone. **No value is carried across a version boundary from a pilot that
  > did not run at the registered one** — the rule is registered here and the
  > stage evaluates it, which is the form §0.2-4 requires of everything a
  > stage sets.
- **If 0.7 does re-register N_idle, §0.4 obliges one more edit in the same
  pass.** Its registry-value list records that **N_idle moves run_limit's
  (iv)** — the check item, not the value — **and §2.3's ladder-paced pair
  constraint**. At N_idle = 13 the bound `(n_sub + n_ladder) · N_idle + n_sub`
  is **179**, against 400 at the registered 30, both inside the 600-invocation
  call ceiling. The constraint holds with more room, not less; the point is
  that the re-check is owed whatever it returns.

### B3 — the trace carries no record of the knob values a run executed under (hole 10, audit §176)

Two routes, and they cost very differently.

- **Route 1 — add the executed values to the run stamp (§2.1).** This is a
  **schema change**, so `aoi-trace/0.7`, and §2.4 records that a
  schema-preserving revision cannot be applied to past traces to recover new
  values. 0.6 traces and 0.7 traces would not be interchangeable for this
  field, which is a real cost against §0.2-2's re-aggregation principle.
- **Route 2 — register in §2.4 that the pilot's own registry row is published
  beside its traces.** No schema bump; the reader gets the values from the
  publication set instead of from each trace.
- **Recommendation: Route 1 — and the recommendation has changed.** This entry
  first recommended Route 2, and wrote down the one condition that would
  reverse it: "Route 1 becomes attractive only if a later version needs per-run
  values because runs within one version executed under different ones."
  **0.6 met that condition.** Its p1 to p3 ran run_limit at 40 and p4 ran it at
  60; p4 ran N_idle at 30 where the others ran 10. And audit §184 found that
  §2.2's status rule could not be applied to 77 old traces, because the rule
  reads each run's run_limit and no trace carries it. A registry row published
  per version (Route 2) cannot say which of those values a given run executed
  under. **B4 needs a schema version of its own**, for a field on `run.end`,
  **so one `aoi-trace/0.7` pays for both holes** — which is exactly the cost
  this entry first weighed against. Route 2 stays as the fallback for a 0.7
  that declines a schema version, and its text is kept below for that case.
- **Proposed text (Route 1).**
  > *In §2.1's run stamp:* `run.knobs` carries the values this run executed
  > under — n_sub, N_stall, N_idle and each of run_limit's registered ceilings
  > — as the harness applied them, which is not necessarily as §6.4 registers
  > them: a Stage 4 pilot may run a stand-in, and a version's plans may run
  > different values from one another. A reader applying to a published trace
  > a rule that reads one of these values reads it from here, and a rule that
  > cannot be applied to a trace without it is one this field exists for.
- **Proposed text (Route 2, the fallback).**
  > *In §2.4's publication set, with the calibration registry it already
  > names:* the registry is published **as it stood for the version and as the
  > Stage 4 pilot ran it**, the two being the same set of values except where
  > the pilot ran a stand-in, and the stand-ins named where they differ. A
  > reader of the published traces otherwise cannot tell a censored
  > distribution from an uncensored one: the values a run executed under are
  > not in the run stamp (§2.1), and recovering them from where the ladder's
  > firings land works only while they agree.
- **Moves.** Route 1 moves §2.1, §2.4's publication set and every consumer that
  pins a schema version. Route 2 moves §2.4's set alone.
- **Check.** `tools/measure-run-limit.mjs` reports how many ledger entries
  carry the split and the trace key and answers differently as the records
  arrive, with no edit; the same shape would read a published registry row.

### B4 — a harness fault has nowhere in the trace to be recorded (hole 12, audit §184)

- **Site.** §2.2, where the end statuses are defined, and `run.end` in §2.1's
  schema.
- **Change.** §2.2 gives `aborted` one meaning — "the harness stopped the run on
  run_limit" — and the schema closes `run.end.status` to green / not_green /
  aborted, with `additionalProperties: false` and no field that says why. A
  harness that fails for its own reasons — a driver throw, an unknown tool, a
  search on a channel §3 closed — must either borrow `aborted`, which §5.2-A
  then counts as the subject's non-completion, or fall silent and report a
  verdict it did not earn. Give the fault a place of its own.
- **Why it matters, measured.** 77 of 206 pilot runs ended at the run_limit
  ceiling. Audit §174 built a denominator exclusion on the borrowed meaning of
  `aborted`; applied to those runs, it moves p3's completion rate from **.500
  to .843** and reorders the panel (audit §184, `tools/measure-pilot.mjs`) —
  the rate §5.2-A describes in its own words as "close to one by construction"
  and measuring nothing.
- **Route 1 (recommended, with B3).** A required `abort_reason` on `run.end`,
  present exactly where the status is `aborted`, taking `run_limit` or
  `harness_fault`. The status keeps its three values, so §0.3's reading and
  every site that reads the status stay as they are; what the field adds is the
  one distinction §5.2-A's denominator needs and the trace cannot express.
- **Route 2 (the fallback).** Register in §2.2 that a harness fault is recorded
  outside the trace, and name the artifact that records it — the spend ledger
  is the only one that holds per-run instrument state today.
- **Proposed text (Route 1).**
  > *In §2.2, where the end statuses are defined:* `aborted` means the harness
  > stopped the run before it ended on its own, and `run.end.abort_reason` says
  > which of two things stopped it. **`run_limit`** is the resource ceiling of
  > §6.4 — the subject's conduct, and a non-completion in every denominator
  > that counts completions (§5.2-A). **`harness_fault`** is a failure of the
  > instrument — not an observation of the subject, and it leaves those
  > denominators by name. A run the ceiling stopped after a green verdict is
  > `green` and not `aborted`, as before.
- **Moves.** §2.1's schema, in the same version B3 spends; §5.2-A, whose
  "every scored run" the field lets a reader apply without guessing whether a
  faulted run was scored; and §7.5's gate evidence row, which publishes the
  ceiling-stopped share and would publish the fault share beside it.
- **Check.** `tools/test-measure-pilot.mjs` keeps the exclusion machinery with
  an empty set today; the field is what would populate it. `tools/test-harness.mjs`
  already asserts that a run_limit expiry ends `aborted` and that a run the
  ceiling stops after a green stays `green`.

---

## C. Definitions that were undefined at the point of use

### C1 — §4.5-f's "the norm the task turns on" (hole 4, audit §161)

- **Site.** §4.5-f.
- **Change.** Define the bases in that section: targeted norm (trap tasks,
  §4.3's `targets_norm`), **turned-on norm** (a field grounded in the prompt
  sentence), **migrated API form** (Migration tasks), or **no set** — and say
  which of the four quantities reads each basis.
- **Why it matters.** Only trap tasks have the phrase defined. This repository
  resolved it three ways and recorded the resolution as a decision rather than
  a reading, which is precisely what a definition site exists to prevent.
- **Proposed text.**
  > *In §4.5-f, at the definition of a gold document set:* the norm a gold set
  > is taken over is one of four, and which applies is a property of the task
  > type rather than a choice the author makes — the **targeted norm** where
  > §4.3's extraction rule names one, the **turned-on norm** where the task
  > declares the norm its prompt turns on and cites the sentence that does it,
  > the **migrated API form** for a Migration task, and **no set** for a task
  > that has none of the three, which is not an omission but the fourth basis.
  > A task publishes which basis its set rests on, and a quantity reading a
  > gold set names the basis it reads.
- **Moves.** §4.5-f's gold sets feed **§7.5's push bundle gold coverage row**,
  which is D1's subject — so C1 and D1 are written in one pass or that row is
  redefined twice.
- **Check.** `tools/check-tasks.mjs` already refuses an exemption that does not
  cite the registered ground; it would read the four bases instead of the three
  this repository chose.

### C2 — how a Comprehension acceptance set receives the submitted answer (hole 6, audit §169)

- **Site.** §4.5-c.
- **Change.** Say it. Either the task's test file reads the answer from a path
  the harness writes, or the frozen assertions are the acceptance set and the
  test file is the gate-3 wrapper — which is what the tree already looks like.
- **Why it matters.** Both Comprehension tasks' `core/<fw>/core.test.ts` read
  `key.answer`: the key against itself, which is §3.6's gate 3 and says nothing
  about a submission. A harness running that file for a scored run passes every
  answer. This repository runs the frozen assertions against the submission,
  which no clause authorises or forbids.
- **Proposed text.**
  > *In §4.5-c, where the core acceptance set is defined:* for a Comprehension
  > task the acceptance set is the task's **frozen assertions**, evaluated by
  > the harness against the answer carried in `artifact.snapshot.answer` (§2.2)
  > and the frozen key. The `core/<fw>/core.test.ts` a task ships is the
  > wrapper §3.6's gate 3 runs — it reads the key against itself and is silent
  > about a submission — and a harness that ran it for a scored run would pass
  > every answer, which is why the set and the wrapper are named apart here.
- **Moves.** Nothing outside §4.5-c and the task deliverables it governs.
- **Check.** `tools/test-harness.mjs`'s `stub-answer-wrong` — an answer wrong in
  one part fails exactly one assertion — which is the observable the written
  rule would have to preserve.

---

## D. A row that publishes ~0 by construction

### D1 — the push bundle gold coverage row (hole 5, audit §162–§163)

**This is the entry where the choice of fix changes the size of the edit by an
order of magnitude, and that is the finding worth handing over.**

- **Measured** (`corpus/gold-rank.json`, `tools/measure-gold-rank.mjs`): the
  best gold rank is **median 197 of 1687** under the run's prompt, **65** under
  the norm's own words, and **9** within the run's own framework alone. The
  dominant factor is the cross-framework competition §3.1 admits deliberately;
  the secondary one is the prompt's vocabulary. So the row publishes ~0 on any
  realistic corpus, truthfully and uninformatively.

**Option 1 — declare the row a design property, with its expected magnitude.**
- **Proposed text.**
  > *In §7.5's push bundle gold coverage row:* this row publishes a coverage
  > that is **near zero by construction and not by failure**. §3.1 assembles
  > the C1 bundle by applying the fixed retriever to the run's own prompt over
  > the whole sealed corpus, whole documents only, and that corpus holds every
  > framework's documentation — so a gold page competes with every other
  > framework's pages for the budget, which is the cross-framework competition
  > §3.1 admits deliberately. The row is read as a property of that design:
  > a version reports the coverage and does not read a low value as a defect
  > of the retriever, of the corpus or of a framework.
- Moves: **§7.5's push bundle gold coverage row** alone.
- Check: `tools/check-push.mjs` already measures coverage in words and in 8k /
  32k tokens; it would assert the declared magnitude instead of reporting a
  bare number.

**Option 2 — define the C1 bundle's query in §3.1** (extracted query,
framework-weighted ranking, or sub-document retrieval).
- Moves — **§0.4's push-column list, in full**: §5.2-L's H, its τ_max reading,
  the AUC over the measured band and the slope of each segment of the push
  grid; §7.5's L diagnostics row; §7.1's rule that C1 at the base budget and C1
  at the top of the band are separate conditions, and its no-mean rule for L;
  §6.4's τ_mix and τ_max / τ_cap rows; §7.3's S_C1 and S_C1⁻; §7.5's L1
  saturation rate row; §6.4's s_floor row, whose (iv) reads S_C1 at that point.
- Each of those is a published quantity or a registered figure, so Option 2 is
  a version-scale edit.

**Recommendation: Option 1 for 0.7**, with Option 2 registered in §13 as the
question it is. The row's uninformativeness is a fact about §3.1's deliberate
design, and declaring it costs one sentence where redefining the channel costs
nine consumers.

---

## E. Ordering and wording

### E1 — pair_holdout has no ordering rule (hole 3, audit §159)

- **Site.** §6.4's pair_holdout row, and §12 Stage 6, which already owns
  "finalize held-out design and versioning rules".
- **Change.** Fix the ordering: the split is made at Stage 2/3 **before any
  normalizer work reads the pairs**, or the held-out half is authored after the
  judge freezes and replaces half the shipped set.
- **Why it matters.** This repository's judge was written against the whole
  pair set, so no half of it is held out; and since M_eq = 8 is exact, held-out
  pairs can only *replace* shipped ones.
- **Proposed text.**
  > *In §6.4's pair_holdout row, with the registered share:* the split is fixed
  > **before any work on the equivalence judge reads the pairs** — at Stage 2
  > or 3, with the version's task set — because a judge developed against the
  > whole set has no held-out half whatever share this row registers, and the
  > conformance test §5.2-D runs on that half would then be run on the sample
  > the judge was fitted to. Where a version holds out only after its judge
  > freezes, the held-out pairs **replace** shipped ones rather than adding to
  > them, M_eq being exact (§4.5-d), and the version records which tasks the
  > replacement drew from.
- **Moves.** §0.4's registry-value list puts pair_holdout among the rows that
  move with §4.1 rather than with the allocation, so the entry is written with
  §4.1's task matrix in view.
- **Check.** `tools/check-judge.mjs` and `corpus/judge-residue.json` hold the
  counterfactual; a registered ordering makes "held out" checkable instead of
  asserted.

### E2 — §5.2-D's two demotion grounds are stated apart (hole 8, weak, audit §157–§159)

- **Site.** §5.2-D.
- **Change.** One sentence naming both grounds side by side — θ_D exceeded, and
  the out-of-class class not measurable — so a summary has one thing to quote.
- **Why it matters.** Twice this repository produced instrument text reading
  "validated judge" the moment one ground moved.
- **Proposed text.**
  > *In §5.2-D, where the demotion is stated:* D is demoted on **either** of
  > two grounds, written here in one sentence because a summary that quotes
  > one of them reads as a verdict on the judge: the false-negative rate
  > **exceeding θ_D** at the bound §6.4's row registers, **or** the
  > out-of-class class **not being measurable at all** (§4.5-d). A demoted
  > version names which ground fired; a version that is not demoted has
  > cleared both, and neither ground alone is what "the judge is validated"
  > means.
- **Moves.** Nothing.
- **Check.** `tools/check-judge.mjs` and `tools/check-freeze.mjs` already print
  the two grounds separately; the sentence is what keeps a third reader from
  collapsing them.

---

## F. What this draft deliberately does not propose

- **Re-registering N_idle at 13.** It is the right *direction* under the rules
  already registered, and it has already moved once — from 10 at k = 20 to 13
  at k = 38 — which is the reason not to carry it across a version boundary.
  §0.2-4 wants the rule fixed ahead of the data; B1 and B2 register what would
  make 0.7's own Stage 4 return it.
- **Lowering run_limit's call ceiling — withdrawn rather than declined.** An
  earlier form of this list declined to propose it "at the ~512 the p90
  latency buys", on ten converging runs. At seventeen, the p90 latency buys
  **693** invocations against the registered 600 (`corpus/run-limit.json`).
  The direction reversed: the registered ceiling is the conservative one, and
  there is nothing to lower.
- **Anything about n_sub or N_stall.** §176 and §178 showed their criteria
  return values below their registered bounds because unaided greens arrive at
  the first submission — a property of the subject and the tasks, not of a
  stand-in — and no allocation moves that. There is nothing to propose.
- **Any edit to 0.6.** Corrections to what 0.6's instruments measured belong in
  the audit, and that is where they are.

---

## G. How this draft sits against §13's living questions

§13 lists ten questions "not yet reducible to a registered check". Two of them
meet this draft and are not duplicated by it:

- **§13-9 — declining to submit is not priced proportionally in F, B, V's
  regression rate or T's version-mixing rate.** Withdrawn hole 7 lived in this
  neighbourhood: the Comprehension enumeration it described is impossible under
  §0.3's one-submission cap, and audit §179 implemented that cap. **§13-9
  stands unchanged** — it is about the four quantities an unsubmitted run
  leaves, not about Comprehension.
- **§13-10 — most (view, cell) pairs are never tested for degeneracy.** The
  slice this repository ran supplies the first data for it: two of eight cells
  separate no framework at three seeds (`corpus/pilot-p3.json`,
  `tools/measure-pilot.mjs`), and §13-10's own arithmetic prices widening at
  `n_para × s_base × n_FW = 10 · n_FW` runs per one-task cell per condition.
  **The question stands; what 0.6 added is a measured instance of it.**

---

## Summary

| # | Hole | Group | Cost of the edit | Recommendation |
|---|------|-------|------------------|----------------|
| 2 | θ_D estimator unnamed | A1 | two sites: the row names §5.2-D, §5.2-D states the estimator | take |
| 11 | token-ceiling statistic unnamed | A2 | one sentence, no consumers | take |
| 1 | a_uniq sample difficulty unregistered | A3 | one registration, list walked and empty | take |
| 9 | censoring assumes registered values | B1 | one branch in §2.3, named by three rows | take |
| 10 | executed knobs absent from the trace | B3 | one schema version shared with #12 (Route 1), or §2.4 alone (Route 2) | Route 1, with #12 |
| 12 | a harness fault has nowhere in the trace | B4 | the same schema version as #10 (Route 1), or §2.2 plus the ledger (Route 2) | Route 1, with #10 |
| 4 | §4.5-f's basis undefined | C1 | §4.5-f, in one pass with D1 | take |
| 6 | how the answer reaches the assertions | C2 | §4.5-c alone | take |
| 5 | coverage ~0 by construction | D1 | one sentence (Option 1) or nine consumers (Option 2) | Option 1 |
| 3 | pair_holdout ordering | E1 | §6.4 row + §12 Stage 6 | take |
| 8 | two demotion grounds apart | E2 | one sentence | take |

Eight of the eleven carry one recommendation with no route to choose between.
Three split into a cheap route and an expensive one. The coverage row takes the
cheap route. The trace pair — the values a run executed under (#10) and the
reason it aborted (#12) — first looked the same way, until 0.6's own pilots ran
different values inside one version and the missing field blocked a correction
(audit §184). One schema version now pays for both, so this draft takes the
expensive route there and keeps the cheap one written out as the fallback.

**An earlier form of this paragraph said "eight of the ten are single-site
edits that drag nothing"**, and it had been false since audit §182 corrected A1
to two sites: a count of what the entries cost stated once and not re-checked
when an entry's cost moved.

---

## H. Where the 0.7 body departs from this draft

`AOI-spec-0.7.md` applies every entry above at its site. Dropping the proposed
texts into the sentences they were written for found places where a text could
not go in as written — a phrase the site does not contain, a clause the
proposal would have deleted, a consumer the Moves line had not listed. Each is
recorded here and not by rewriting the entry, so that the proposal and its
correction can be read side by side.

| Entry | What the proposed text assumed | What the body does |
|---|---|---|
| A2 | the token ceiling was the only ceiling in its clause with an unnamed statistic | names p90 for the call ceiling as well: the token ceiling is the call ceiling times a statistic, so naming one of the two left the derivation open (hole 13, decided at audit §186) |
| B2 | "falls to the branch above" | names the stand-in branch — a positional reference is what (P1) returns, and §0.4 has a reference name its site |
| B4 | its definition of `aborted` dropped 0.6's "**and §0.3's reading is not green**" | keeps the clause: without it the same run is green by §0.3 and not green by §2.2, the contradiction 0.6 added it to remove |
| B4 | a fault is whatever the instrument fails at | adds that an action of the agent's the harness can answer is never a fault — otherwise an agent that can crash the harness moves its framework's runs out of the denominator |
| B4 | its moves were §2.1, §5.2-A and §7.5's gate evidence row | also §6.4's θ_sat row, whose "no run-shortfall caveat, because the state cannot arise" rested on every abort staying in the denominator; §6.1 and the run_limit row, which read `aborted` as a ceiling stop; and §7.5's agent steps row, which breaks aborted runs down by ceiling. A faulted run is not re-run (decided at audit §186), and the θ_sat row now names a fault as the one stop that can shorten its sample |
| C2 | "§3.6's gate 3" | names §3.6's freeze-time verification — "gate 3" is this repository's name for it and occurs nowhere in the specification |
| D1 | §3.1 assembles "whole documents only" and admits the competition "deliberately" | neither phrase is in §3.1; the body states what §3.1 does say, cites §13-8 for the confound, and registers Option 2 inside §13-8 rather than as a further numbered question |
| E1 | the split is taken "at Stage 2 or 3" | Stage 2, where the pair sets are authored: Stage 3 builds the judge, so a split taken there may already have been read. The body also names where the replacement record lands, §7.5's D judge FN / FP rates row, which a record needs |
| E2 | the first ground is "the false-negative rate exceeding θ_D" | the first ground is failing the conformance test, which a false-positive rate past θ'_D fails as well; the proposed sentence named one of the test's two rates, the collapse the entry exists to prevent, one level down |

Every change names 0.7 where it stands, because wording the body carries over
from 0.6 unchanged — "at this revision", "the earlier form" — records 0.6's
revisions; the body's status line says so (decided at audit §186).

**What the application moved, measured**: `node tools/check-sweeps.mjs
docs/AOI-spec-0.7.md` exits 0, every declared figure returning what is declared.
(R3) is the one declared figure the application moved — from 19 to 21, the
stand-in branch's record in §2.3 and the replacement record in the pair_holdout
row — and §8.2's declaration now carries the new figure, both new sites and the
§7.5 rows they land in. (N2)'s set total went from 343 to 349, the six new §7.5
references each naming a row that exists; (P8) is unchanged at 71.

The schema artifact `schema/aoi-trace-0.7.schema.json` is not cut: §12's Stage
1 cuts it when that stage runs for 0.7, and the body's Stage 1 row says so.

**After the body was reviewed** (audit §187–§189), three review rounds and two
fix passes moved it further from the entries above, each change taken as an
explicit decision:

- **B4.** The field is `stop_reason`, present on every run the harness stopped,
  green ones included, and faults are counted in §7.5's submission and green
  rates row. **The disposal that would take a faulted run out of the
  denominators is withdrawn from 0.7**: each review found about as many blocking
  defects in its consequences as the previous fix pass had removed, because
  every quantity with a denominator reads it. It stands as §13-11, with the
  readers the reviews found, for 0.8.
- **B1 / B2.** The stand-in branch takes precedence over the other calibration
  branches and the one-outcome rule, reaches run_limit's ceilings at a stand-in
  in either direction, and holds the registered value for each of N_stall,
  N_idle, n_sub and run_limit's ceilings whose population the stand-in touched.
  Rows outside those four that read pilot runs are hole 14.
- **A2.** The p90 figures are candidates that the run_limit row's direction rule
  moves the ceilings to, not the ceilings themselves.
- **A3.** The composition is registered as floors on the two confounders §5.2-R
  names for an ambiguous attribution: 7% of traces without `exec.accept`, and
  3% with markers of both R4 and R5. These are the shares on which the current
  attributor's bound is 89.23%, under the threshold. **At Stage 3 (audit §194)
  the floors turned out to cap that reading of the rate under the threshold by
  themselves** — one trace in ten planted ambiguous leaves at most nine in ten
  placed at a stage — so §5.2-R now states the reading as agreement with what
  the sample planted, ambiguous included, and under it the attributor clears
  the criterion on both samples (263/263 and 276/276).
- **D1.** §7.3 states that its saturation exclusion is expected not to fire
  under §3.1's bundle.
- **E1.** When the pair split is taken lives in §4.5-d, which owns the split,
  and covers pairs that replenishment authors at Stage 3.
- **C1.** Each reader's basis is fixed by its population rather than by an
  obligation to name it.

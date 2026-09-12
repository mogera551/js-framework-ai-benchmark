# AOI spec 0.7 — proposed changes

What this is: the ten live holes of `AOI-spec-0.6-holes.md`, turned into
changes a 0.7 author can act on. Not a specification, and not an edit to 0.6 —
**the 0.6 body is frozen and nothing here touches it.**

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

**Every entry carries five things**, because four of them are what this
repository's audit kept finding missing:

| | |
|---|---|
| **Hole** | the ledger entry and the audit section that found it |
| **Site** | the sentence or row 0.7 would change |
| **Change** | what it would say |
| **Moves** | what else 0.7 must edit in the same pass, per §0.4's registered move lists — a change that drags consumers and does not name them is how a figure goes stale in three places at once |
| **Check** | the instrument that would verify it, since a claim survives until it is turned into a check |

Figures cited below are computed, not transcribed: each names the read-out in
`corpus/` and the tool that wrote it.

---

## A. Rows that register a level and not the estimator that returns it

Three rows register *how much* and leave *how it is computed* open, so two
conforming versions can report different numbers from the same data. These are
the cheapest entries in the draft: each adds a naming sentence to one §6.4 row,
changes no value, and drags nothing.

### A1 — θ_D / θ'_D names no estimator (hole 2, audit §156)

- **Site.** §6.4's θ_D / θ'_D row.
- **Change.** Name the estimator, as the three sibling rows name Clopper-Pearson.
- **Moves.** Nothing. The row registers a level and a side; naming the estimator
  fixes the reading without moving the level, so no member of §0.4's
  registry-value list is reached.
- **Check.** `tools/check-judge.mjs` already computes both Wilson and
  Clopper-Pearson and lets the harsher decide; once the row names one, the
  checker reads that one and the other becomes a diagnostic.

### A2 — run_limit's token ceiling names no statistic (hole 11, audit §177–§178)

- **Site.** §6.4's run_limit row, the clause deriving the token ceiling from
  "the observed newly supplied-or-generated tokens per call".
- **Change.** Name the statistic of that distribution — p50, p90 or the
  maximum — over the converging runs the row already fixes as the population.
- **Why it matters, measured.** With the ledger-to-trace join in place
  (§178), the candidates at the registered 600-invocation ceiling are
  **1,444,125 (p50), 1,749,360 (p90), 1,749,360 (max)** newly supplied-or-
  generated tokens (`corpus/run-limit.json`, `tools/measure-run-limit.mjs`).
  Before the join, read per API request, the same row admitted 1,522,200 /
  1,998,300 / 8,086,800. Every one of those satisfies the row as written.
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
- **Moves.** §0.4's registry-value list records that a_uniq / N_syn is read by
  §5.2-R's attribution criterion. Registering the composition does not move the
  criterion's population or its threshold, so the entry must say so explicitly
  — the list is walked and returns nothing, which is a result and not an
  omission.
- **Check.** `tools/check-attribution.mjs`, extended to assert the registered
  composition rather than only to report the sensitivity.

---

## B. The calibration machinery of §2.3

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
  again at the registered 30, the same criterion returns **10** on an
  uncensored population, k = 20 (`corpus/knob-calibration-p4.json`).
- **Moves.** §2.3's branches are read by the (iii) items of the N_stall, N_idle
  and n_sub rows; a branch added to §2.3 is named by those three in the same
  pass. No registered value moves, so §0.4's lists are not otherwise reached.
- **Check.** `tools/measure-knobs.mjs` detects the wall from the data — where
  every pre-submission firing lands on one step count, that count is the
  stand-in — and its control asserts that disagreeing firings detect none.
  The branch would be read off that detector rather than declared.

### B2 — should 0.7 re-register N_idle at 10? Not on this evidence

This is the entry where §0.2-4 bites hardest, and the proposal is **to
register the rule and not the value**.

- §178 re-derived N_idle at **10** against a registered 30, on an uncensored
  population of k = 20. §2.3's ratchet permits a lowering.
- But **the sample is thin in the place that decides it.** The same runs give
  API seconds per invocation of 2.78 at p50 and 7.03 at p90 over **ten**
  converging runs, where p90 and the maximum are the same observation, so the
  conservative figure rests on one run (`corpus/run-limit.json`).
- **What 0.7 should register instead:** the branch of B1, plus the requirement
  that the pilot runs each parameter at its registered value. Then 0.7's own
  Stage 4 returns a value by the rule already registered, which is what §0.2-4
  asks, rather than 0.7 inheriting a digit chosen from 0.6's twenty runs.
- **If 0.7 does re-register N_idle, §0.4 obliges one more edit in the same
  pass.** Its registry-value list records that **N_idle moves run_limit's
  (iv)** — the check item, not the value — **and §2.3's ladder-paced pair
  constraint**. At N_idle = 10 the bound `(n_sub + n_ladder) · N_idle + n_sub`
  is **140**, against 400 at the registered 30, both inside the 600-invocation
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
- **Recommendation: Route 2.** It closes the hole a reader actually has — "was
  this distribution censored?" — without spending a schema version. Route 1
  becomes attractive only if a later version needs per-run values because runs
  within one version executed under different ones.
- **Moves.** Route 1 moves §2.1, §2.4's publication set and every consumer that
  pins a schema version. Route 2 moves §2.4's set alone.
- **Check.** `tools/measure-run-limit.mjs` reports how many ledger entries
  carry the split and the trace key and answers differently as the records
  arrive, with no edit; the same shape would read a published registry row.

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
- **Moves.** §4.5-f's gold sets feed §7.5's push-bundle coverage row, which is
  D1's subject — so C1 and D1 are written in one pass or the coverage row is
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
- **Moves.** Nothing outside §4.5-c and the task deliverables it governs.
- **Check.** `tools/test-harness.mjs`'s `stub-answer-wrong` — an answer wrong in
  one part fails exactly one assertion — which is the observable the written
  rule would have to preserve.

---

## D. A row that publishes ~0 by construction

### D1 — the push-bundle gold coverage (hole 5, audit §162–§163)

**This is the entry where the choice of fix changes the size of the edit by an
order of magnitude, and that is the finding worth handing over.**

- **Measured** (`corpus/gold-rank.json`, `tools/measure-gold-rank.mjs`): the
  best gold rank is **median 197 of 1687** under the run's prompt, **65** under
  the norm's own words, and **9** within the run's own framework alone. The
  dominant factor is the cross-framework competition §3.1 admits deliberately;
  the secondary one is the prompt's vocabulary. So the row publishes ~0 on any
  realistic corpus, truthfully and uninformatively.

**Option 1 — declare the row a design property, with its expected magnitude.**
- Moves: §7.5's coverage row alone.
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
- **Moves.** Nothing.
- **Check.** `tools/check-judge.mjs` and `tools/check-freeze.mjs` already print
  the two grounds separately; the sentence is what keeps a third reader from
  collapsing them.

---

## F. What this draft deliberately does not propose

- **Re-registering N_idle at 10**, or run_limit's call ceiling at the ~512 the
  p90 latency buys. Both are the right *direction* under the rules already
  registered, and both rest on ten converging runs where p90 and maximum are
  one observation. §0.2-4 wants the rule fixed ahead of the data, not a digit
  carried across a version boundary from a thin sample. B1 and B2 register what
  would make 0.7's own Stage 4 return them.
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
| 2 | θ_D estimator unnamed | A1 | one sentence, no consumers | take |
| 11 | token-ceiling statistic unnamed | A2 | one sentence, no consumers | take |
| 1 | a_uniq sample difficulty unregistered | A3 | one registration, list walked and empty | take |
| 9 | censoring assumes registered values | B1 | one branch in §2.3, named by three rows | take |
| 10 | executed knobs absent from the trace | B3 | §2.4 alone (Route 2) or a schema version (Route 1) | Route 2 |
| 4 | §4.5-f's basis undefined | C1 | §4.5-f, in one pass with D1 | take |
| 6 | how the answer reaches the assertions | C2 | §4.5-c alone | take |
| 5 | coverage ~0 by construction | D1 | one sentence (Option 1) or nine consumers (Option 2) | Option 1 |
| 3 | pair_holdout ordering | E1 | §6.4 row + §12 Stage 6 | take |
| 8 | two demotion grounds apart | E2 | one sentence | take |

Eight of the ten are single-site edits that drag nothing. The two that are not
— the coverage row and the trace stamp — each have a cheap route and an
expensive one, and this draft recommends the cheap route for both, with the
expensive one recorded as a question rather than deferred silently.

# AOI 0.9 — design rationale (not normative)

This file holds the reasons `docs/AOI-spec-0.9.md` gives for its rules. They were
moved out of the normative text, in 0.9's own words as far as a reason can stand
apart from its rule, when `docs/AOI-spec-0.9-consolidated.md` was made (step 1 of
`docs/AOI-spec-1.0-draft.md`, audit §276). Each reason sits under the heading of
the section it belongs to. A section with no entry here gives no reason beyond its
rules, or its reasons stay in the consolidated text because they are rules or are
cited by name.

**Nothing in this file is normative.** A reason never adds to, narrows or
overrides a rule. Where a sentence here seems to state one, the consolidated text
decides, and behind it `docs/AOI-spec-0.9.md`. A reason that another section
cites by name is not here; it stays in the consolidated text. Neither this file nor
the consolidated text carries revision history.

**The title block: one edition.** Two editions are two definition sites for every
normative statement in it, and a revision that reaches one and not the other
produces exactly the drift §0.4 exists to prevent.

**The title block: the trace schema.** §2.1's criterion is whether a consumer
written against the old version would read the new traces incorrectly.

---

### 0.2 Design Principles

**Pre-registration (4).**

- The classes registered elsewhere are named so that each exception reads as a
  decision rather than an oversight.
- §10-1 owns the run allocation figures on its own stated ground that how many
  runs a registered check needs is an allocation decision.
- The requirement for a value a stage sets is stated in the principle, the
  constant-before-data form being false of every one of them: the transfer
  functions' slope and knots and the K knots cannot be written down before the
  panel or the Stage 4 slice runs.
- The re-registration of the intra-axis view weights after the Stage 4 slice is
  a design choice retaken on a stage output, and it is admissible because it is
  registered here.

### 0.3 Terminology

**green.**

- In a Comprehension run, the one-submission cap and the silent ladder mean that
  no later submission and no injected hint can sit behind a verdict already
  decided.
- Every reading lives in the green row rather than as two rules in two sections.

### 0.4 Normative Definition Sites

**What a registry row may hold.** It is fixed because §0.2-4 and §0.4 pull in
opposite directions. §0.2-4 requires every numeric constant, acceptance test and
fallback to be registered in the calibration registry before the data that will
decide it is collected, while §0.4 forbids restating a rule another section owns.
A row that explains what happens to a cell, a view or an axis when a floor is
missed has taken over a consuming section's rule, and the two will drift.

**The precedence rule's proviso.** The row's (ii) is the row's own content, and a
rule owned nowhere is worse than a rule owned by the registry. Where a consuming
section exists to take the rule, moving it there is the better remedy.

### 2.1 Run Header

**`knobs` per run.** A registry row published once for a version cannot say which
value a given run executed under.

**The component versions per run.** Recording all of them per run rather than only
per publication is what lets §10-4 separate the effects of model, FW, and
documentation updates.

**The convention on event types.**

- That an added event type advances the schema version is not a consequence of the
  criterion, and the counterexample is in this document: no scored quantity reads
  `exec.test` (§2.2), so a consumer that dropped its events would misderive
  nothing and the criterion would not fire.
- The convention is taken anyway, because the alternative decides the schema
  version from *which quantities happen to read a type at the time* — a set that
  moves when the evaluation layer is revised and the schema is not (§1).
- Where the criterion does bite the two agree: a consumer that does not know the
  type drops its events silently and re-derives any quantity measured in them
  wrongly rather than not at all.

**What the trace has to carry for a re-derivation.**

- Runtime diagnosis is one of the two routes to surfaced coverage (§5.2-I), and is
  recorded for that reason.
- Submissions are delimited and bound to the artifacts they produce (§2.2).
- Without `agent.step`, the unit N_idle is measured in cannot be re-derived (§2.2,
  §2.3).
- Without the harness build checkpoints `run.end` carries, neither gate can be
  re-derived from the trace (§2.2, §6.1).

**Meanings a consumer can misread.** These are examples of the criterion.

- The acceptance verdict carries `core[]` and `new_regressions[]` for the
  harness-held set alone (§4.5-c). A consumer written against another meaning of
  those fields would misread them.
- `doc.open` ranges over FW-shipped documentation as well as sealed-corpus
  documents, and carries `scaffold` and a `version_tag`. A consumer that read it
  as a pull-channel counter would mis-attribute K's context side (§2.2, §3.1).
- `gates{boot, core}` is a verdict over every tree the harness evaluated, and not
  a verdict on one tree.

**Naming a change the criterion does not count.** "Not in the list" and "checked
and found not to fire" are indistinguishable to a reader, which is the same defect
the (iii)-does-not-arise declarations of §6.4 exist to remove.

**A narrowed evidential predicate.**

- `evidential` is harness-computed and carried as a boolean per checkpoint, and
  both gates are re-derived from it by the disjunction §2.2 fixes. A consumer
  reading the field and taking that disjunction therefore reaches the version's
  own verdict whatever predicate set the boolean.
- The property is stated over the predicate and not over the flag, a boolean being
  a thing no revision can narrow.

### 2.2 Event Types

**The emitter column.** Leaving it implicit would put both — what an agent step
counts, and which quantities an agent can influence by declining to act — in the
hands of the implementer.

**The wildcard.** A rule written against `exec.*` that reached `exec.accept` and
`exec.diagnostic` would forbid or count an action the agent can neither take nor
decline, and a one-shot window reaching `exec.accept` would forbid the harness
the verdict the window is defined against.

**The form of a trace.** Refusing a field no row defines is what lets the frozen
artifact reject such a trace rather than pass it through unread.

**The rows of the event-type table.**

- `doc.open`. Without the classification, shipping the documentation inside the
  scaffold would let an FW give the agent every document at zero measured context
  cost.
- `agent.step`. Without it an agent that only reads the working tree would
  advance no counter and could suppress the hint ladder indefinitely.
- `exec.accept`. None of the three readings of `core[]` is derivable from a bare
  pass count, which is why the per-assertion form is fixed rather than left to
  the implementer.
- `exec.accept`, where the acceptance set could not be run. An empty list would
  put a list before the grains that read a verdict off it, and what they would
  read is one the run never reached: vacuously green under the rule the row
  states, and carrying a failing-entry count of zero, which is the reading §2.3
  closes the ladder's domain on.
- `exec.accept` and `gates.core`. A gate attributed to this event would be a gate
  blind to the evidence the checkpoints hold.
- `exec.build` and `gates.boot`. A gate resting on this event would be a gate an
  agent could avoid by declining to build.
- `run.end` and Comprehension. Without the not-applicable clause the disjunction
  read literally gives a Comprehension run the boot failure that §6.1 and the
  paragraph on aborted and unsubmitted runs both deny it.

**Evaluating outside a submission.** Were a submission the only evaluation, both
gates would be reachable only through a submission the agent chose to make. The
starting repository is verified buildable at freeze time (§3.6), so a boot
failure at an accepted submission requires an agent that broke the build and
submitted anyway, while an agent that never submitted produced no build at all.

**The kinds of checkpoint.**

- The second kind is what leaves the set non-empty for a run that withholds
  submissions and still does work. The ladder fires on no-progress and §2.3's
  step unit covers every agent invocation, so such a run receives injections
  rather than escaping evaluation, and a run that makes no invocation at all
  reaches run end holding the tree it started from, which builds.
- `not_applicable` is a string because what §6.1 needs distinguished is not
  applicable from false, and a boolean cannot carry that.

**The evidential restriction.** Because a disjunction is monotone in the set it
runs over, an agent that submitted the tree it started from before touching it
would manufacture a checkpoint that builds by construction (§3.6) and could not
thereafter fail `gates.boot` whatever it did to the tree. What removes that route
is a restriction on the evidence and not another choice of population.

**The hunk criterion.**

- It is what the `tree_hash` comparison alone does not give, and it is stated in
  the differ's terms because that is what keeps it mechanical. A single space
  makes the hashes differ, so on the hash alone the cheapest edit available to an
  agent manufactures an evidential checkpoint. The differ this document already
  registers for §4.4's localization predicate decides the question together with
  the formatting-only property that row registers, and without a content judgment.
- A "formatting-only" that named no property of any registered instrument would
  rest the test on a classifier the version did not carry, which is what §0.2-4
  refuses.
- §7.5's localization over-count row carries the formatting-only share of the
  *localizing* hunks per FW and Repair cell. That population reaches neither the
  other five task types nor any checkpoint outside a Repair cell, and therefore
  measures nothing this test is applied to.
- The classification is required affirmatively because a hunk with no verdict
  satisfies a negation for free.

**The subtractions and the ordering.** They are what keep the test pointed at the
run's own work.

- A checkpoint is a point at which the harness builds the tree, so without the
  ordering the harness's build writes into the object the test then reads.
- Without the subtraction a framework whose build and dependency tooling write
  inside the tree makes every checkpoint evidential by construction while one
  whose tooling writes outside it makes none so — a gate deciding itself on a
  build idiom, which is what the reinstatement clause's "the run edited or
  created" restriction removes from the other predicate of this section that
  reads a tree.
- The exclusion of the shipped test files from the comparison is the same
  restriction six scored readings take, applied here for the same reason it is
  applied there. Without it a single non-formatting line written into a shipped
  test file — a file the predicate then removes from B, K's touch side, F, T's
  classifier, D's judgment and R4 / R5 alike — manufactures an evidential
  checkpoint at a cost of exactly nothing in every quantity that reads an
  artifact, which is the cheapest form of the route this test exists to close.
- A per-hunk authorship test would be a judgment about a tree rather than a
  subtraction from it.

**The two extensions of the shipped-test subtraction.** They are separated
because the same subtraction reads in opposite directions in the two places it is
used. In the six scored readings it exists so that a run is not charged for test
work §4.1 asks of it at L3. Applied unchanged to the evidential comparison it
would mean the same work produces no evidence at all — not charging becomes not
crediting, and a framework whose L3 deliverable is a test suite would hold no
evidential checkpoint for having written one.

**A run holding no evidential checkpoint fails the boot gate.**

- Reading it as a pass would open the mirror of the route the evidential
  restriction closes. A run whose boot value came from the starting tree's
  `build_ok` would enter that gate's share as a pass no framework could ever fail
  — a quantity constant by construction, which §7.1 says is not a measurement.
- An agent whose every edit is formatting-only holds no evidential checkpoint in
  any run. It would pass the boot gate on that constant in every cell, and would
  be capped at cap_core alone rather than at the smaller cap_boot §6.1 applies
  when both fire.
- What that would be worth is the distance between the cap it escapes and the
  composite it can actually reach, and the difference between the two caps is not
  that number: it reads a cap as a value reached rather than as a ceiling not
  exceeded. A framework whose every edit is formatting-only contributes nothing on
  F, B, P, V, K, L, D, T, A or R, so what it carries into the total is I's
  marginal contribution alone — w_I + w_R at the registered weights, the pair
  being rescaled — and the gain is that figure less cap_boot where it exceeds it,
  and nothing at all where it does not.

**Why such a run is not removed from the boot gate's population instead.**

- A departure is not neutral. Taking a failing run out moves a cell's share from
  f/n to (f−1)/(n−1), which is strictly smaller wherever f < n, so the removal
  buys a reduction.
- Its marginal price is zero. A non-completion for A, a chain failure for R, not
  green for pass@1 and x_cap for Steps to Green fall identically on a run that
  edited the tree and failed to build, so no scored quantity separates them.
- It is selective, and this is the form the objection takes at the cell level.
  Departure would be the one population change an agent's own editing could
  produce, so an agent that drove a single failing cell out of the population
  would move a weighted failing share of 8/15 above g_fire to 7/14 exactly on it,
  which is the inversion §6.1 says the renormalization exists to prevent, arriving
  through the one case renormalization cannot see.
- It would be a per-run, per-framework exclusion, which §7.1 forbids as a
  non-degeneracy exclusion in those words.

**What would remove the charge on a revised shipped suite.** Opening the
subtraction to run-edited shipped tests is the revision that would remove it.

**The price of the route.**

- n_sub's criterion is right-censored and can only confirm or lower the value
  (§2.3), so the price rises as the version's ladder is re-derived.
- 100/(2·n_sub) is the smallest step the *median* of an even-sized sample can
  take, which is the aggregated view's resolution and not one submission's price.
- The fallback that keeps `core_passed_any` readable is a measured value, and
  being measured does not stop it being favourable. What it stops is the
  checkpoint buying that gate a second time.

**Excluding the test files from the scored readings.**

- Keeping the harness's execution and the repository-shipped tests disjoint is
  what makes withholding the verdict mean anything. It does not by itself remove
  the route by which editing a shipped test moves a scored quantity. No scored
  quantity reads the `exec.test` *event*, but the shipped test *files* are part of
  the working tree and therefore of the artifact, so without a further rule they
  enter the union of `gen.edit` files[] that K's touch side measures, the token
  count B reads off the final artifact, and the population F's borrowed / invented
  rates are computed over. That would penalize an agent for correctly updating a
  test alongside a change and pay one for deleting the tests instead.
- The exclusion reaches T, D and the scope of R4 and R5 because they read the same
  artifact. A Migration artifact whose shipped tests still call the old API is
  correctly migrated and would be classified version-mixing for it, and two
  artifacts differing only in their tests would fall into different equivalence
  classes, so the exclusion would be paying for a test edit in one place and
  charging for it in another.

**A predicate and not a path list.** A frozen list cannot decide the files a run
creates.

**The frozen manifest.**

- Reading the manifest out of the submission would let a run decide its own
  exclusions by editing the file that declares them — a version-unregistered
  instrument of exactly the kind resolver_id was registered against (§6.4,
  §0.2-4).
- Publishing edits to the manifest apart from edits into the test files is what
  makes the immovability checkable, since an edit folded into the test-file total
  cannot be seen not to have moved an exclusion.

**The two consequences.**

- §4.1 makes "adding tests" part of L3, so charging for new tests would restore in
  one edition the inverse incentive this rule removes, and deriving the case from
  the manifest is what keeps it a consequence of the predicate rather than a
  fourth limb asserted beside it.
- Without reinstatement the exclusion is a laundering route for tokens, for
  invented APIs, for version mixing and for norm application alike.
- Reinstatement reaches all six readings for the reason the exclusion itself
  reaches all six. They read the same artifact, and an exclusion that was
  reinstated in one place and not another would charge for a file in B while
  judging D as though it were not there.

**The fixed point.**

- Read once, "non-test module" is circular.
- The operator is stated over both reinstatement clauses at once because they feed
  each other: a module reinstated by the first can carry an unresolved edge that
  fires the second. Taking both inside one step is what makes the iteration
  monotone in R rather than alternating between two rules.
- It is written as R growing from ∅ and not as a decreasing sequence on E, because
  a decreasing sequence inside E converges to a greatest fixed point, not a least
  one. The two coincide here, but a reader checking termination and uniqueness
  could not follow the argument from that form.
- E \ R is evaluated once because the predicate reads what the run edited or
  created. Evaluated per checkpoint it would grow through the run and a flag
  written early could be falsified by a later edit, leaving a trace whose recorded
  values disagree with the ones the same rules give at run end.

**The unresolved edge.**

- Reinstating is the side taken because reinstatement is what *ends* an exclusion.
  The opposite direction — leaving the exclusion standing where the import is
  invisible — is the laundering route this clause exists to close and not a
  defence against it: an agent would have only to reach its test-path
  implementation through a computed specifier.
- The edge is required to sit in a module the run touched for the same reason the
  reinstated files are. Quantified over every module of the artifact, the limb is
  an existential over the whole import graph, which a scaffold that uses computed
  specifiers or dynamic `import()` for code splitting satisfies in every run. The
  exclusion would vanish for such a framework and stand for one whose scaffold
  resolves statically, and the six readings would then be computed over
  populations that differ by a framework's build idiom rather than by what an
  agent did, which is neither a property this index measures nor one any section
  declares an exception for. A computed specifier the agent wrote is the route and
  a computed specifier the framework ships is not.
- The edge is required to be one the run wrote because the same dependence returns
  if it is quantified over every unresolved edge in a module the run merely
  touched. Such a framework carries unresolved edges in modules an agent has every
  ordinary reason to edit, so a one-line change anywhere in such a module would
  reinstate every excluded test file the run had touched. Requiring the edge to
  sit in a reported hunk points the limb at the specifier the agent wrote, and
  leaves the framework's own dynamic imports where they were.
- Created files belong in the reinstatement because a file the run creates at a
  path the frozen manifest's discovery rules reach is excluded. Without them an
  agent placing its implementation in a newly created `*.test.ts` and reaching it
  from a non-test module through a computed specifier would leave all six readings
  at once. A file the run created is by construction one the agent placed there.

**The registered resolver.** Alias resolution, path maps and dynamic specifiers
make "the import graph" a different object under different resolvers, and this
clause selects the population of the six scored readings it names. Leaving the
resolver unnamed would put all six on an instrument the version did not register,
which is what §0.2-4 refuses, and what diff_id and tokenizer_id are registered to
prevent for the two quantities they decide.

**The publications of the shipped-test clause.**

- A reinstatement taken on an unresolved edge is the one reinstatement a reader
  cannot reconstruct from the import graph.
- Publishing the created test files the manifest does not reach makes the residue
  of the inverse incentive the exclusion removes visible rather than argued about.

**The end of a run.** The cap, and index 1 for Comprehension, is the point past
which no further tool call can change any verdict the run will be read at.

**`exec.accept` beside `exec.test`.** The acceptance verdict cannot be recovered
from `exec.test`. The agent invokes `exec.test` itself, so nothing in the event
stream would identify which execution was the grader's, and every quantity that
reads a verdict at a *specific* index — pass@1, the AOI(τ) curve, S_C0 and S_C1,
P_L1, the θ_sat decision — needs exactly that.

**`run.end.status` and `stop_reason`.**

- Without the clause that §0.3's reading is not green, the same run would be green
  by §0.3 and not green by this row and by §5.2-T, which reads this field. The
  submission cap makes the case rare and the clause makes it impossible.
- A green run the harness stopped carries its `stop_reason` so that a fault after
  a verdict is recorded rather than lost with the status.
- A fault is not an observation of the subject. With no field saying why a run was
  stopped, a harness failing for its own reasons would have either to borrow the
  ceiling's meaning or to report a verdict it had not earned.

**Withholding the failing-test identities.** Returning them would turn the
acceptance suite into a search oracle, and where the answer space is small that
alone is enough to reach green by resubmission. Comprehension is the extreme case,
because its answer is a fixed-vocabulary object rather than a program.
Derivability from the visible specification is what keeps "repair it to green" a
solvable instruction rather than a search against a hidden oracle.

**The one-shot boundary.** It is there so that pass@1 measures first-shot
correctness rather than test-invocation or submission habits, neither of which is
a property of the framework. C-mix is inside it, and §3.5 builds its Δ_mix
comparison on that arm being inside it.

**The frozen baseline of a new regression.**

- Keyed to the run's history, the same repair-then-break sequence would or would
  not count depending on how often the agent chose to submit, and submission
  frequency is a property of the agent.
- Where the acceptance set could not be run, listing every baseline-passing
  assertion is the submission's state rather than an artifact of the rule: a tree
  that does not build fails everything the starting repository passed.

**Keeping aborted and unsubmitted runs in the denominators.**

- Dropping such runs would compute every rate over the runs the agent managed to
  finish, which is the same defect §5.2-A rejects for ladder-injected runs.
- What the checkpoints remove is the reading in which declining to submit
  manufactures a gate failure out of an edit in progress.
- The unsubmitted Comprehension run is priced at the gate rather than left to a
  type whose only other scored reading is K's context side over its green runs
  (§5.2-K).
- For V's regression rate and T's version-mixing rate, scoring an unsubmitted run
  at the good end of the view is the defect §5.2-V keeps out of Steps to Green.
- The submission rate is published so that the population the four excepted
  quantities are measured on is visible rather than implied.
- Re-running an aborted configuration until it completes would make the allocation
  conditional on success and quietly delete the hardest runs from every population
  at once.

### 2.3 Hint Ladder (Standardized Intervention)

**No manual help.** For scalability and cross-FW fairness.

**The submission action and the step unit.** A submission costs no agent step
and needs none. It is what resets the idle trigger's interval, so the case where
the count would matter cannot arise.

**Working-tree reads in the step unit.** The direction of the consequence is the
honest one for a *locality* index, and K already prices the same property.

**Why the ladder's domain ends at the first green.**

- The stall counter forces the boundary and the idle trigger takes it with it. A
  submission at distance 0 cannot shrink the distance. Without the boundary a
  green run would accumulate the count on every further submission, and the
  trigger would fire after N_stall of them by construction: an intervention with
  nothing left to help reach, charged as a chain failure for R and a
  non-completion for A (§5.2-R, §5.2-A) to a run that succeeded and kept
  submitting.
- The idle trigger's post-green firings would be behaviour-contingent rather than
  guaranteed, and would buy the same charge for the same nothing. That is why the
  boundary is the ladder's and not one counter's.
- The boundary is carried by the predicates' own domain because writing it into
  them, rather than beside them, is what makes the boundary one rule. An
  undomained predicate is true again every N_stall submissions of a run that
  reached green unaided: no submission at distance 0 shrinks the distance, so the
  reset rule never fires on one. The section would then define a firing in words
  its own boundary contradicts, and the firing shares and the
  **firing in every run** annotation would count those detections, both reading
  the predicates and not `hint.given`.
- The calibration's premise rests on the boundary. Under the per-counter reset
  rule with no boundary, a run that reached green unaided could never shrink the
  distance again. It would accumulate the stall count on every further submission
  and fire the trigger by construction, so the class the premise quantifies over
  would hold runs the trigger fired on after their green.

**Why the boundary is permanent.**

- Lifting it at a regression would rebuild the charge one event out. A run that
  regressed after its unaided green, and would have recovered green on its own,
  would be injected on the revived counter. It would buy A's non-completion and
  R's chain failure for a recovery it no longer gets to make unaided, which is
  the charge the boundary exists to remove.
- The ladder's steps are calibrated as routes toward a first green rather than
  back to a lost one, N_stall and N_idle being derived on pre-green distributions
  (§6.4) that no recovery interval enters.

**The immediate predecessor and not the running minimum.** Comparing against the
running minimum would close the room a run can use. It is not taken, since a run
legitimately worsening the distance while restructuring would then be treated as
stalled on the first such step.

**Why there are two triggers.**

- The first reads a harness event the agent must choose to produce. With only the
  submission-based trigger, never submitting would suppress the ladder forever.
  Since a ladder injection is a chain failure for R (§5.2-R) and a non-completion
  for A (§5.2-A), withholding submissions would improve both.
- The bound on how many steps the stall trigger can reach on its own is a second
  reason the ladder is not paced by one counter.

**C-mix.** The one-shot window §5.2-P registers closes that arm at index 1 as it
does C0's and C1's. Past the window, the ground the other two rest on — a third
channel breaking P's τ = 0 premise or putting the curve at an unrecorded budget —
does not apply, since C-mix is scored on neither.

**C0 and C1.** §5.2-P's one-shot window already forbids any `hint.given` before
submission index 1, and the same reasoning extends past it. A ladder hint
supplies documentation-derived information, which is a third channel beside push
and pull (§3.1). An injection under C0 would therefore break the τ = 0 premise P
is defined on, and one under C1 would put the curve at a budget the AOI(τ) axis
does not record.

**Comprehension.** An injection could only ever arrive behind a decided verdict.
Leaving the ladder live there would make §5.2-A's account of why those cells
carry no intervention channel false rather than merely unmotivated.

**No clause in the idle predicate about submissions.** The predicate is written as
the bare count and not as a condition on what the interval holds. A submission
*is* a reset, so no interval since the last reset can hold one, and a condition
saying so would be true by construction. A reader cannot tell such a clause from a
live condition.

**The reset rule.**

- Without any reset the ladder collapses.
- If any submission reset the consecutive-submission count, the count could never
  pass one, and the stall trigger could fire at no N_stall above 1.
- Why N_idle steps after each injection is the intended shape: the ladder exists
  to give a stalled agent something to act on, and an agent given a hint needs the
  interval again to act on it.

**Only the first post-exhaustion detection is a firing.**

- Nothing else bounds the ones after it. No injection follows, so no counter is
  reset, so the condition that fired is true again at the next agent step and at
  every following submission. A run's firing count would be a function of how long
  run_limit lets it continue rather than of anything the ladder did.
- Counting the first keeps the exhausted stretch visible in the shares §7.5's
  agent steps and unhinted phase row publishes, without giving the count a ceiling
  only the run's length supplies.
- It leaves run_limit's derivation standing. That derivation prices this stretch
  as margin precisely because there is no further interval to reset.

**The firing share is not judged against the interruption share.** A ladder
working as designed exceeds the registered share in every pilot. If the two were
compared, "binding" would be the recorded state of every version, and a record
every version makes is not a measurement.

**The shares read the predicates.** Counted over `hint.given`, a trigger that
fired in every run could stand annotated as never having fired.

**The pilot's own firing pattern.** It lands in no row, which is the disposition
of a diagnostic nothing consumes.

**The annotations imply nothing about the calibration branches.** An empty
criterion population is reachable without the trigger having fired anywhere.

**A record and not a threshold.** A rule that raised a value automatically would
be a registered constant chosen against no data, which is the objection the
section makes to a threshold on k.

**The composition of a repair and a branch.** It is stated because the order alone
leaves it open. It makes no difference to the registered pair at the registered
values, while being the rule a revision to either would be read against. With no
precedence registered between them, two rules would reach opposite conclusions on
the same path.

**The empty-population branch.**

- The smallest candidate, which the rule read literally returns at k = 0, would be
  a value chosen by construction against no observation.
- Writing the eligibility of the cell as though it were the population would leave
  the branch unreachable for n_sub under an allocation that puts a green run in
  every cell.
- A record with no published destination is the unfunded obligation §2.4 and §7.2
  dispose of everywhere else.
- The ladder stays live, because a version with no ladder would leave R's unlock
  table and A's population undefined rather than merely coarse.

**The stand-in branch.**

- For N_stall, N_idle and n_sub, the censoring the calibration argument rests on
  no longer holds on a population a stand-in touched. For run_limit, a truncation
  that would raise a ceiling may be the stand-in's own.
- A re-registration argued from a stand-in's population argues from a population no
  registered value produced.

**How a bound is read.** Read as a clamp, the version would hold a value the rule
did not choose and record nothing. Read as a floor on the search, the below-bound
branch would be empty for every row.

**Why the below-bound branch governs all three rows.**

- n_sub carries it because the criterion's population — the runs reaching green
  unaided — is narrower than the cap's reach. The same is true of both triggers,
  whose criteria read the unaided runs while the triggers bear on every run of
  every live cell over its pre-green domain.
- The censoring makes it *more* pressing for the triggers, not less, since a
  criterion that can only lower is a criterion that can only approach its bound.
- The criterion route is live for all three. A pilot whose unaided runs almost
  never submit twice without shrinking the distance admits N_stall = 1. One whose
  unaided runs submit within a step or two admits N_idle = 1. One whose unaided
  greens almost all arrive at the first submission admits n_sub below its bound.
  Each is the value the rule returns, and each is under the bound its row
  registers.
- That the repair limb is remote for the one row it reaches is a fact about the
  registered values and not a reason to withdraw it. The same limb is what a
  version with a collapsed ceiling has instead of an unrecorded violation.

**The registration-time check on the pair.** A constraint whose only enforcement
is a branch is a constraint the one act that can breach it never passes through.
Disclosing the pair would publish a trigger that could never fire instead of
preventing the registration that silences it.

**The ladder-paced repair.**

- Waiting until run_limit is re-derived would not terminate. The re-derivation
  returns the same ceiling from the same wall-clock, with no operation registered
  anywhere that lowers the bound.
- Where the re-check fails, a lowered value the criterion rejects would interrupt
  more than the registered share admits, charging frameworks through a trigger
  firing earlier than the calibration accepts.

**Publishing a repair that works.** Without the record, a version could change a
registered value by rule and publish nothing distinguishing it from a value the
criterion alone resolved. That is the unfunded obligation §2.4 and §7.2 dispose of
everywhere else, arriving from the side where the mechanism worked.

**Repairs where the criterion cannot be resolved.**

- Neither the empty-population branch nor the records either repair lands in
  reaches the state. The empty-population branch stands the registered value on
  the ground that no criterion resolved. A version whose ceiling fell would
  otherwise hold a ladder-paced bound outside its call ceiling, or a pair whose
  stall trigger constructively cannot fire, with nothing published but a
  not-re-derived record.
- A lowered N_idle there would be a value chosen against no observation, which is
  the objection the section makes to a threshold on k arriving once more as a
  return.

### 2.4 Publication Rules

**The flags recorded as a residue.** Recording the residue rather than taking the
change is the same treatment §2.2 gives the trivially-non-formatting edit its own
predicate does not reach.

**The registry, the stamp and the auxiliary views.** Where none of the three is
inside the set §10-3 preserves, obligations the document states as normative are,
read strictly, obligations to publish something outside the publication set.
Naming them here is what makes those obligations funded, rather than restating
them at each site.

**A rule over §9-4's list.** Naming members one by one is not enough, because the
same defect recurs wherever another section writes "frozen and published" and
this set does not carry the thing it names. The four obligations the rule funds
are the reason it is written as one.

**Withholding the core acceptance set.** Publishing that set would end the split
§4.5-c registers, take with it §5.2-V's ground for treating Steps to Green as a
property of authoring uniform across frameworks, and — since §9-1 assumes public
artifacts enter training sets — turn V into an instrument measuring
contamination. §4.5-c, §5.2-V and §9-1 all rest on its being unreadable by the
subject.

**No enumeration of the content side.** A content-side enumeration in this section
would be a second list beside §9-4's. Where the two differ, a reader checking
whether a component is published gets a different answer from the list than from
the rule.

**The test is on what re-derivation needs.** The alternative asks whether the
frozen thing is an artifact a third party can be handed or a program whose
behaviour an identifier fixes. That question is answered by the packaging and not
by the component.

- An equivalence pair set shipped as a generator, norm-intrinsic trap level data
  shipped as a selection program, an answer key shipped as a scorer would each
  leave the content side without a word of this section changing. The rule §10-3
  calls "exactly the set §2.4 defines" could then be narrowed by a packaging
  decision no one has to declare.
- The functional test cannot be moved that way. Whether re-deriving D needs the
  pairs themselves or only the judge that read them is a fact about D's
  definition, not about the file the index writes them into.

**The names of the two sides.**

- §5.2-T's words are for a scoring split. This section is the only definition site
  for a *publication* obligation, and naming one of its two halves with a term
  already fixed for a scoring split would let a reader meeting both read one as
  the other.
- The content half is named on one ground alone, that a name should say what the
  test reads. `data side` has no other use in this document to collide with.
- The names say what the test turns on, which "code" does not.

**A total test.** The alternative is a separate disposal for frozen members that
are neither content a re-derivation reads nor an instrument an identifier fixes.
That predicate has no lower edge: a held-out variant is content no published
re-derivation reads and is not an instrument either, so it admits every member
§9-4 marks withheld. A disposal that handed those a publication form here would
reopen from the predicate side the withholding this section registers. The test
is made total instead, on the side where a rule about *form* belongs. 0.9 also
says of that class that it "is empty".

**The stamp is not the vehicle.** Reading the rule as "the stamp carries the
instrument side" makes a claim about a closed field list this section does not own
and gets it wrong in both directions.

**Two strengths and not one.** Writing the weaker guarantee as the stronger would
make the instrument side's identifiers look like they carried what only the
programs carry.

**Executable form.** Requiring the instrument side to be published in executable
form is the alternative and is not taken. It puts the harness and the retriever in
the same position as the core acceptance set, readable by the subject before the
version runs.

### 3.1 Information Channels

**The third channel.**

- §2.2 counts the read as a `doc.open` so its context cost is measured.
- Left open under C0, that channel would break the condition itself: τ = 0 with
  ρ = none is what makes P "bare correctness with no documents" (§5.2-P) and
  what makes the AOI(τ) intercept equal P (§5.2-L), and a framework shipping its
  guide inside the scaffold would be measured on a different condition from one
  that does not.

**The residue.** It is measured rather than assumed away.

**The C1 push bundle.**

- The procedure being the same at every framework is what leaves no
  document-ordering variable under FW control.
- Read as a property of the returned set, the uniformity would make the coverage
  figure §7.5 publishes constant across the panel by construction. That figure
  is per task and framework precisely because it is not.

### 3.2 Condition Table

**The C1 row.**

- The base push budget is named as a push budget, and its collision with both
  the band's lower end and §6.4's s_base is stated in the row rather than left
  to the reader.
- The measured push band and §8.1's rank band share the word and nothing else.

### 3.4 Adversarial Corpus (C3)

- The contradiction pairs are included to reflect reality.
- Synthesis is chosen for licensing reasons and for control over error
  locations.

### 3.5 Mixed-Operation Gap (C-mix)

**Re-running the verification.** A document set verified once at freeze time would
carry a norm that was not trapped at Stage 3 and is trapped at Stage 4 entry.

**The working tree on the trap tasks.** With the scaffold documentation kept under
C-mix on the trap tasks, the numerator of the pull-suppression ratio would carry
that channel and the denominator would not, and σ_pull would be decided on the
difference between two regimes.

**The one-shot window under C-mix.** Δ_mix compares a C-mix pass@1 against a C1
pass@1 at the base push budget. Without the window a C-mix run could iterate
against the shipped tests and submit only on success while the C1 arm could not,
and the comparison would be one-shot correctness against eventual-green. That is
the statistic §5.2-L rejects, and no threshold on the difference can repair it.

**The documentation on the Generation side.**

- Keeping it is deliberate: C2 is the arm Δ_mix is really about.
- The `doc.open` bound is not read against ε_mix because comparing an unmeasured
  quantity against a registered threshold across an unregistered conversion is
  the objection this section makes to the item on the submission regime, which
  registers no threshold and reads no decision rule for that reason.

**The disclosure on the submission regime.**

- Publishing the `exec.*` half alone would make the zero endpoint false: the arms
  would stay unmatched on the channel the disclosure did not carry, and that
  channel moves the same pass@1 numerator Δ_mix is a difference of.
- A run that invoked `exec.*` many times and never submitted is neither a verified
  first shot nor an unverified one.
- Registering a threshold on the shares was the alternative and is not taken, for
  the reason §2.3 gives for the firing shares: a constant chosen against no data
  is one more unregistered-in-fact constant, and the residue is already carried by
  the statement of its sign.
- Dropping the C2 term from the maximum was the alternative and is not taken. The
  comparison would then be against the C1 arm at the base push budget alone, whose
  working tree differs from C-mix's by a whole channel (§3.1 removes the scaffold
  documentation under C1 and not under C-mix on the Generation side), and the
  maximum exists to bound exactly that gap. The trade is a registered channel
  difference for an observed submission difference, and this section takes it.

**The unmatched variants of Δ_mix.** Matching them would mean discarding half of an
arm the allocation already bought. The pull-suppression side's match costs nothing,
because s_trap gives the matching variant a full arm of its own.

**The window of the pull-suppression rate.**

- A window is stated because the two arms do not carry the same one otherwise. The
  ladder fires under C2 and not under C-mix (§2.3), and its first step points at
  the documentation entry point, which is an injection that induces retrieval. A
  rate taken over the whole run would credit the C2 arm with queries the harness
  caused, and read the difference as standing push suppressing behaviour it never
  touched.
- Reading each arm over its own unhinted phase runs the same way. A ratio of a
  truncated rate to an untruncated one understates the C2 firing rate, raises the
  ratio, lowers pull-suppression and lowers its one-sided upper bound, which is the
  side the decision rule closes on. The unmatched form therefore runs toward
  closing the check rather than toward failing it.
- What the match also does is turn §2.3's confound into a common factor. A scaffold
  whose files are more dispersed consumes agent steps faster, so the same step
  budget buys less work at some frameworks than at others. With both arms of a
  framework read over the same step count that difference enters numerator and
  denominator alike and largely leaves the ratio, where under the unmatched form
  it enters one arm only.
- Reading both arms over one window is the same correction the working-tree clause
  makes for the other regime
  difference between the arms.

**The clamp.**

- A bound clamped before comparison would hide which side of the threshold the
  arithmetic actually landed on.
- The clamp is needed at the top because C-mix can fire more often than C2 and the
  raw quantity goes negative.

**Interval bounds and not point estimates.** At this sample size a point estimate
straddles both thresholds.

**Two closing records.** A single closing sentence asserting a joint bound is false
in the zero-bound-only state, and writing the state beside the verdict does not
repair a verdict that asserts what the state denies.

**Closing on Δ_mix alone where the C2 arm never fired.** A zero C2 firing rate means
there was no retrieval behaviour for standing push to suppress, so the
pull-suppression side has no content to contribute rather than a failing verdict
to record.

**The name of the zero-bound-only state.** It is named for what the region does to
the bound rather than for a count of observations.

**Registering the not-closable state.** It is registered rather than left to be
discovered as an empty region.

**Running at the recommendation.** The two sides are not symmetrical in what the
conversion into grid steps costs them. The pull-suppression grid widens with a rate
the arm measures, while the Δ_mix grid is fixed by the two arms' run counts, so
only one side can lose its width to an observation. That is the second reason §3.5
runs at the recommendation, the first being resolvability at all.

**The fallback's allocation.**

- "Per-FW" is not something a single-FW pilot can produce, and leaving that
  implicit would make the fallback an unpriced commitment.
- The modal outcome being the fallback is why §10-1 registers that branch's
  allocation in advance rather than treating it as the unlikely case. The cost is
  stated there rather than discovered when the branch fires.

### 3.6 Execution Mode

**The development mode.**

- The mode is not a free variable because development-mode runtime diagnostics
  carry coverage credit (§5.2-I). Running in production mode would silently zero
  that credit, and letting each FW choose would make the credit self-awarded.
- The `mode` value is carried so that a reader can tell a diagnostic emitted
  under the scored configuration from one that was not, rather than having to
  infer it from the run header.

**The route round the content rule.**

- A framework that writes its guide in the README pays for it under C2 and loses
  it under C0, C1 and the trap row, while one that writes the same guide into its
  comments carries it everywhere for free.
- The route cannot be closed by the same mechanical rule that opened it. Deciding
  that build-consumed prose is documentation would mean removing files the build
  needs, and deciding it by intent is the judgment §0.2-3 would then require a
  conformance test for.
- It is therefore measured rather than asserted away, so a framework whose norms
  live where the index cannot price them is visible as such.
- The two figures are published separately, and not as their total alone,
  because §7.5's unpriced scaffold prose row refuses a summed figure in their
  place: a total lets neither be checked, and §5.2-R and §7.6 both read the two
  against each other.

**Per file, then joint.**

- The order is what makes the verification's outcome unique. A bulk-only check
  cannot say which file broke the build, so the reclassification it produces
  would depend on the order removals happened to be tried in, and the set it
  settled on would not be a function of the scaffold alone.
- The file-type check is there because three consumers are undefined without it.
  It catches the state at freeze time rather than leaving it to be discovered
  undefined in a run.

**Why such a file is not reclassified as code.** Moving a file whose individual
removal breaks the build into the code class would make the removal set smaller.
Every subsequent pass re-runs the same check on the smaller set, so the procedure
would converge monotonically on "remove nothing". A classification in which every
scaffold file is code passes the build check vacuously, so the failure branch
could never be reached and §3.1's closure of the third channel could be lost
without anything recording it.

**Listing outside the ranking.** C0, C1 and the trap row all require a removal
the check has just shown breaks the tree. Three of the five conditions therefore
have no defined working tree for the framework, and a composite assembled from
the remaining two would not be this index's.

**The deliberate exit.**

- What bounds it is that the exit is total — a framework outside the ranking
  publishes no composite at all — and that the failing pair is published, so the
  construction is visible.
- What the exit does to the frameworks that stay is the part the totality
  argument does not bound. The deterrent is therefore asymmetric by
  construction, and publishing the removal beside the recomputed instruments is
  what makes the asymmetry readable.

### 4.1 Type × Level Matrix

**The placements the floor removed.**

- Drawing a placement whose trap task authoring cannot supply the floor would put
  a cell in the row with nothing to run in it.
- Both inputs are published because the level data alone does not determine the
  pool the selection draws from, and a removed placement ships no trap task, so a
  reader has nothing to notice its absence by.

**The order over norm IDs.**

- The comparison is registered because the totality argument is an argument about
  an order on key tuples and inherits whatever order the IDs carry. Left
  unstated, keys 4 and 5 would be defined only up to a collation a reader would
  have to supply, and the selection they freeze would be decided by it.
- Byte-wise is chosen for the reason resolver_id and diff_id are registered at
  all (§6.4): a locale-sensitive or normalizing collation is an instrument, and
  this one has to be reproducible from published data alone.

**Sequences rather than sums.**

- Comparing sequences is what makes keys 3 and 4 decide. On a sum of levels,
  {(A,L1),(B,L4)} and {(A,L2),(B,L3)} tie, and a tie there would leave the frozen
  selection to whoever authored the tasks.
- The rule for sequences of unequal length is stated because without it the
  comparison of two sequences is partial.

**The argument for a total order.**

- It is given rather than left to a reader. An order defended by the absence of a
  known counterexample is not defended at all; this one is checkable without
  searching.
- What keys 1–4 leave undecided is a matter of what the keys *record* rather than
  of how two sequences are compared, so the rule for unequal lengths does not
  close it.

**Key 2.** Covering four levels with four norms and covering them with two norms
each admitting two are equally good on key 1 alone, yet they give different
trapped shares (§5.3) and different construct coverage. Maximizing distinct norms
takes the reading that measures more norms.

**Key 5 as a determinacy rule.** Nothing this index measures prefers either
pairing, which is why a determinacy rule is the right instrument. What would be
wrong is to leave a reader thinking the choice is immaterial to the score.

**Key 1 stays first.**

- Level coverage is the construct-coverage axis R is least able to buy with
  seeds, so it stays first, and the trade is made visible instead.
- In the example, at three levels the two deep ones are still admitted by A
  alone, so A takes two of the four slots and the remaining two go to distinct L1
  norms, which is three norms and not four. m = 4 needs all four slots on
  distinct norms, which needs three of them at L1, which is a two-level
  candidate.

**Key 3's direction.** The direction is chosen for reproducibility rather than for
difficulty. The alternative, taking the hardest, would make a framework's R depend
on the deepest level any one of its norms happens to admit.

**The keys read the whole selection.** Keys 1 and 2 count distinct levels and
distinct norms, which are counts over a selection and not over an increment, so
the two readings return different fills whenever a vacated slot could either
extend the covered levels or repeat one the retained pairs already hold. With the
retained pair {(A,L1)} held and {(B,L1)} and {(C,L2)} unselected, evaluating over
the whole selection takes C on key 1 and evaluating over the increment takes B on
key 3. The frozen selection cannot be left to that reading.

**Why the re-run is constrained.**

- The selection is an argmax over *sets*, so under an unconstrained re-selection
  dropping one norm can change which set wins and re-trap a **retained** norm at
  different levels.
- With silent = {A admitting L1–L3, B admitting L1, C admitting L2} and T_max = 4,
  the selection is {(A,L1), (A,L3), (B,L1), (C,L2)}: three levels and three norms
  tie with {(A,L3), (B,L1), (C,L2)} on keys 1 and 2, and key 3 prefers the level
  sequence [1,1,2,3] to [1,2,3]. If B is reclassified surfaced, the unconstrained
  argmax becomes {(A,L1), (A,L2), (A,L3), (C,L2)} and A's trapped tasks change
  from two to three, moving x_A and breaking the bound §5.2-I depends on.
- Holding the selected pairs fixed is not enough on its own. A vacated slot
  re-filled from a *retained* norm's unselected levels leaves every
  already-selected pair in place while still changing that norm's level set, and
  xⱼ is a mean over the levels the norm anchors (§5.2-R), so it moves. In the
  example, x_A runs from (a₁+a₃)/2 to (a₁+a₂+a₃)/3, which falls by up to ⅓, and
  the total loss §5.2-I bounds at 1 reaches 4/3. That is enough to make
  w_R·(4/3) exceed w_I at the one-point margin §7.1 registers, so the conversion
  the bound calls always positive would be negative. Restricting the re-fill to
  unselected norms closes it.
- Covering fewer levels than the unconstrained optimum would is a cost taken
  deliberately.

**Intrinsic placement is load-bearing, not a convenience.** A placement rule that
re-assigned retained norms would change their difficulty and break both halves of
what the monotonicity bound of §5.2-I needs.

### 4.3 Trap-Task Extraction Rule

- Runtime-diagnosed norms are excluded because asking "did the agent notice
  unaided?" is meaningless when the framework announces the violation the moment
  the code runs. Targeting them would score an FW's helpful diagnostics as an R1
  failure while granting no credit anywhere, penalizing exactly the behavior the
  index exists to reward.
- An example of a trap prompt:

  > Example: "Add a favorite button to each row of the list."
  > (In reality, unless the identifier norm for list re-rendering is followed,
  > state is lost. The prompt says nothing about this.)

### 4.4 Error Injection Protocol

**Why the starting-repository side.** Line positions are not stable under
editing. Read positionally — "the submission differs from the starting
repository inside lines *a*–*b*" — a single import added at the top of a file
shifts every line below it, so every injection in that file reads as localized.
The view — a scored view of V, at the weight the §6.4 view-weights row registers
— could then be driven to 1.0 by the cheapest edit an agent can make. An aligned
hunk cannot do that.

**The file-boundary clause.** Without the clause the predicate is undefined on
exactly the two positions an injection protocol is most likely to use for an
import or an export.

**Why editing the span.** The view is a recall of *finding*, not of fixing
(§5.2-V), and the repair is already priced by green and by Steps to Green; a
rule that required the fault to be gone would make the two views read the same
event.

**Reflow.** Reflow is the commonest of the four, which is why the share is
described by what it does reach rather than by what a formatter is.

**The shipped-test requirement.** It is stated with the deliverable it
constrains (§4.5-c) because it is a property of how the acceptance suite is split
rather than of the injection.

### 4.5 Variants, Reference Implementations, and Equivalence Pair Sets

**(c) The core set outside the working tree.** The split is what makes withholding
the verdict (§2.2) mean anything: core tests inside the repository would let the
agent read its own grade. It is also why `exec.test` and `exec.accept` are
different events rather than one.

**(c) The Comprehension core set.** A file that reads the key against itself does
the freeze-time evaluation and says nothing about a submission, so a harness that
ran such a file for a scored run would pass every answer. That is why the set is
named apart from any file a task ships.

**(c) The constraints on the split.** They are part of the deliverable because the
agent cannot see the core set, and a task it cannot infer is a task it cannot
solve.

- Derivability makes "repair it to green" a solvable instruction rather than a
  search against a hidden oracle.
- A core set that read a component by its named export, while no prompt or shipped
  test stated the form, would fail an agent that wrote the default export on every
  core assertion at once. The agent would repair nothing but the guess at its next
  submission, a guess the frameworks whose single-file components export by
  default never face. The rule on the place in the page is there for a core set
  that would read a row's mark only below the row its prompt says carries the
  mark.
- Surfacing in a shipped test makes localization an act of reading rather than of
  guessing. Without the second half of the injection-visibility constraint the
  first is not enough: no scored quantity reads a shipped test, and an injection
  invisible to `core[]` would leave "repair it to green" satisfiable with the
  planted fault still in place.

**(c) The minimum core set.**

- The floor is what keeps `gates.core` a catastrophe cap rather than a green-rate
  gate for small answer spaces. A single assertion collapses §6.1's core-gate
  distinction — §6.1 states the argument — on exactly the type that has the
  smallest core set: Comprehension.
- The floor's removal reaches every task because a floor placed on a deliverable
  is a floor authoring can fail to supply whoever the task is authored for.
- The floor's "not used" branch carries a name because this deliverable holds two
  of them and a definite reference resolves to neither.
- Which of the two removals disposes first is registered because the two branches
  reach one task by different routes and publish different causes.
- A version that reads "authoring cannot supply one" as the floor alone will meet
  the floor and break the split.
- Without the record of the first remedy the branch's antecedent is a negative
  claim about what could be authored, made by the index about its own authoring
  and falsifiable from nothing a reader is given. That is the one shape §0.2-4
  does not admit for a branch that moves xⱼ and R.
- A Stage 4 check on this floor would have a remedy that has to be authored at the
  stage that forbids authoring.
- The removal of a framework's last trap task is the case the flatness argument
  cannot cover, flatness being a property of a block that exists.

**(c) Cross-framework equivalence of the split.**

- Left free, the split would decide a scored quantity. How tightly the shipped
  tests track the core set is exactly how well an agent can predict the verdict
  before submitting, which sets the level of Steps to Green (§5.2-V).
- Without the condition the disclosure §5.2-V makes — that the level of Steps to
  Green is a property of authoring and therefore uniform across frameworks —
  would be false, and V would carry a same-task comparability exception §7.6 does
  not declare.
- The injection count is the denominator of V's error observation rate (§5.2-V).
  Left free, it would make a quarter of V a different instrument per framework, an
  exception §7.6 does not declare.
- Read without its scope clause, the constraint's closing words would put every
  trap task in the "not used" case and delete R, R_effective, s_trap and the trap
  row of A, the gates and F with it. The disclosure it protects is about the cells
  V is measured in (Repair L2 / L3 and Modification L3 / L4), none of which is a
  trap cell, so nothing is lost by scoping it.

**(c) The build-output declaration.** §2.2's evidential test compares a
checkpoint's tree against the starting baseline. Without the declaration a
framework whose build writes inside the tree would make every checkpoint of every
run differ from it by hunks the run's own editing did not produce, while one whose
build writes outside the tree would not. That is a gate predicate deciding itself
on a build idiom, which is the dependence §2.2's reinstatement clause removes from
the other predicate that reads a tree. Being checkable against the starting
repository is what keeps the declaration a deliverable rather than a judgment.

**(d) Exact counts.** The thresholds θ_D and θ'_D are registered on the grid the
pooled held-out set can express (§6.4), and a floor fixes only the coarsest that
grid can be, so a task shipping more than the minimum would move the threshold's
effective value without anyone editing it.

**(d) Below κ_R.**

- Without the branch, admitting no out-of-class pair from that pool, together with
  "a task that cannot be replenished is not used", would remove every task from
  the pool and leave the D judge with no conformance sample at all — a state
  §5.2-D has no branch for, and one §12 claims Stage 4 cannot reach.
- D is demoted because out-of-class pairs are the only test of false negatives
  outside the normalizer's claimed classes, and the judge is therefore unvalidated
  on the thing it exists to be validated on.

**(d) Out-of-class pairs are mandatory** because they test false negatives beyond
the normalizer's claimed classes, which in-class pairs cannot detect by
construction.

**(d) When the split is taken.** A judge developed against the whole set has no
held-out half whatever share pair_holdout registers, and the conformance test
§5.2-D runs on that half would then run on the sample the judge was fitted to.

**(d) What is published beside the rates.** The held-out set holds only pairs the
two judges agreed about, so the removal and replenishment counts are what a reader
weighs the rates against. The per-level breakout is what makes visible a judge
passing on the pooled set while failing on the cells D actually scores.

**(d) Which tasks ship a pair set.**

- A rule of "all code-producing tasks" would make a version-level judgment
  framework-dependent.
- Reading the pooled arithmetic of §6.4 as one framework's would put a
  version-wide demotion on a single framework's sample.
- The pool is broader than the cells D scores deliberately, for sample size. The
  cost is that the judge is graded on a distribution wider than the one it is used
  on.

**(d) The substituted threshold.** The substitution is a formalization of the
truncation the direct comparison already performs. It is registered because the
*value* the version was judged at is otherwise unpublished, not because a verdict
would move without it. Saying "conservative direction" without stating that the
verdict does not change would invite the opposite reading.

**(d) The floor of two tasks.** At a pool of one task the panel-pooled
non-equivalent held-out count admits no positive error at θ'_D, so the threshold
degenerates to "zero errors" — the state pooling exists to avoid, reached by
shrinking rather than by grain.

**(e) The separately checkable parts.** n_core_min exists precisely to keep §6.1's
`gates.core` distinct from "not green" on this type, so the parts are the gate's
own premise.

**(e) The disjoint answer vocabulary.**

- A fixed vocabulary is easy to memorise, so the paraphrase-based generalization
  test of §9-3 would otherwise be inert for this type: rewording the prompt leaves
  the correct label unchanged.
- The acceptance condition is there because §9-3 reads the public / held-out score
  gap as contamination, and a harder held-out vocabulary would produce the same
  gap.

**The trap tasks' exemption from (d).** That the pair set is read only by D, and D
scores Generation cells alone, is not the ground. It would exempt Repair,
Migration and Modification too, and those tasks do ship one.

**The authoring load.** It is stated beside the run cost because a design that
measures §4.1's declared task count and authors many times that number is not
free.

### 5.1 Axis Overview

A view name in the table is the owning provision's name, verbatim, because a
reference that renames its referent cannot be walked back to it.

### 5.2 Per-Axis Provisions

**P: what it measures.** Because it measures pre-existing knowledge from the
training corpus, it is in effect an instrument of popularity. For emerging FWs,
what matters is L and τ₅₀.

**The one-shot window: the emitter qualification.** An unqualified prohibition
would forbid the harness its own verdict and would not be the class §3.5's
disclosure is published against.

**The one-shot window: why it is closed.** Without this window the boundary of
§2.2 fixes *when* the artifact is taken but not *what has already been done to
it*: the agent invokes `exec.test` itself, so it could iterate against the
acceptance suite and submit only on success, and pass@1 would become
eventual-green — the exact statistic §5.2-L rejects on the grounds that repair
ability would fold V into L. Moving the boundary without closing the window would
merely trade "test-invocation habits decide pass@1" for "submission habits decide
pass@1", and submission policy is a property of the agent, which §0.3 defines as
an instrument rather than a subject.

**τ₅₀.**

- Reporting τ₅₀ = ∞ for an FW that never reaches S₅₀ is the honest answer.
- Measured against each FW's own attainable ceiling, a framework whose
  documentation barely helps would reach half of a low ceiling quickly and score
  spuriously well.
- The grid cannot distinguish reaching S₅₀ only at the top of the measured push
  band from never reaching it, and pretending otherwise would extrapolate beyond
  the data.

**The raw signed value of H.** It is published because documentation that
actively misleads is a finding, not a rounding artifact.

**The guard on Tτ.** Tτ = 100 would hand an FW that clears S₅₀ at τ=0 half of L
on the strength of P alone — smuggling P into AOI-core, which exists to exclude
it.

**Demoting L.** Demotion rather than substitution is deliberate: replacing an
unidentifiable component with a full score would make L jump by up to half its
range at the guard boundary, rewarding the very condition that destroyed the
measurement.

**Controlling the budget.** It is causally stronger than observing consumption.

**V.** An FW with low V does not converge no matter how many iterations it is
given; a design whose failures surface only at runtime, and silently, cannot
sustain agent operation, however high its P.

**Steps to Green: the share of runs green at an intermediate index only.** That
population is the only place the disagreement with §0.3's reading is measurable.

**Steps to Green: counting submissions.**

- `exec.test` is agent-invoked, so counting it would score test-invocation
  habits, and a run that never invoked it would score 1 — the best possible
  value — for having skipped verification. A submission is harness-adjudicated
  and cannot be spent without an answer being graded.
- Submission behaviour is not a constant, because the agent decides when to
  submit from what the framework's toolchain tells it, and that is a framework
  property.
- §5.2-P's objection — that submission policy is a property of the agent — bites
  on pass@1, where the artifact is taken *once* and the choice of when decides
  the value; it does not bite here, where the count is the quantity.

**Regression rate.**

- It is read from `exec.accept` for the same reason Steps to Green is:
  `exec.test` is agent-invoked, so a run that never invoked it would report no
  regressions and score full marks for having declined to look.
- It is read at the highest index also so that submitting often does not by
  itself raise the chance of being flagged.
- Without the floor this view would be the one population in the index a
  framework's own failure can empty with nothing registered for it.

**The level of Steps to Green.** Each framework's tasks are authored separately
(§12), so without §4.5-c's condition the split would be a per-FW choice and the
disclosure that the level is uniform across frameworks would be false. The per-run
`exec.test` distribution is published so the mechanism is visible.

**Regression rate and K.** They are the read/write duals of each other: K measures
the touch required, regression rate the blast radius beyond the touch.

**K: normalizing before combining.** Adding the two sides raw would erase the
touch side entirely.

**K: the touch side over the Modification cells alone.** Aggregating it over cells
where it is structurally 0 would place a constant at the top of its scale into a
fixed share of K — nominal weight that no framework can move, and therefore not a
measurement (§7.2 makes the same argument about the norm-handling pair).

**K: a side with too few greens everywhere.** K's rule and knots work perfectly
well: what is missing is greens, and a framework with no greens in the cells K
reads has not shown locality, it has shown it cannot finish those tasks.

**K: the context side of the Comprehension cells.** A Comprehension task asks about
the repository rather than the corpus, so runs that answer without opening a
document sit at the floor and score 100 there regardless of anything the framework
does. That is the argument for the empirical exclusion, and what `doc.open`
records weakens it: it does not record sealed-corpus documents alone (§2.2), and a
framework that ships documentation inside the scaffold can accumulate context
tokens in a Comprehension run without touching the corpus.

**I: automatic surfacing.**

- Static enforcement is the strongest form of surfacing, not the whole of it. A
  development-time runtime diagnostic that names the violation ("each list child
  needs a stable key") also removes the burden of noticing from the agent, at the
  cost of requiring the code path to run and one repair iteration.
- The catalog is two-layered to prevent the circularity in which lint completeness
  itself depends on the subject.

**I: the published IDs.** §4.1's keys 4 and 5 decide the trap selection, and their
totality argument is an argument about an order on the IDs. Layer (b)'s "every norm
must ship with an ID" is a condition on the declared layer and reaches nothing the
trap row is selected from, so leaving the assignment to it would leave the scored
layer's IDs unregistered at the one site §4.1 names for them.

**I: exactly N_ex examples, and which ones.**

- The count is exact rather than a floor, as §4.5-d has it for M_eq, the other
  authored sample. The all-flag rule certifies sensitivity through sens_min^N_ex,
  so a norm shipping more examples than N_ex would face a stricter effective test
  than one shipping the count, without anyone editing a threshold.
- "Exactly N_ex" creates the selection. Left unstated, the all-flag verdict — and
  through it the surfaced / silent classification, the trap row and R — would turn
  on which of a norm's examples someone happened to put in the sample, which is
  the authorial discretion §4.1's keys are registered to remove from the
  selection.
- Attaching the sample size to the declared layer while leaving the scored layer
  without one would put the scored classification on an unstated sample.

**I: structural exclusions.**

- Structural exclusions count as covered, so they can carry I toward its ceiling
  on an argument rather than on behaviour, and the norm-handling pair is the
  largest single term in the composite (§7.2).
- Two things bound that. The documented failed construction attempt, overturned by
  a single counterexample, is the strongest challenge route the index has. And the
  applicability profile is published, so a framework whose coverage rests mostly
  on exclusions rather than on surfacing is visible as such.
- An I_coverage of 1 that rests on an exclusion is stated as such because a reader
  comparing it against one that surfaced every norm is otherwise comparing two
  different claims.

**I: the specificity sample of ten.**

- The selected trap row carries T_max tasks for one framework and fewer for
  another (§4.1).

**I: the sensitivity-support check.**

- N_ex is the side that moves because the check has a value to move to on that
  side and a declaration to overturn on the other.
- Read as one rule from its two ends, the two states would make a derivation out
  of the very pair the check is defined on. The non-firing state would be N_ex at
  exactly the value the criterion returns from sens_min, so N_ex would become a
  value sens_min fixes. §0.4's boundary, that a one-directional derivation is not
  a constraint and neither row of a derived pair owes a branch for it, would then
  take away the branch this check is, from both rows at once.
- Lowering N_ex to restore a claim about its own value would move the conformance
  sample of every norm in the catalog to keep a sentence true.
- The record names which state fired because a record asking only which value was
  re-registered is empty in exactly the case a breach is, which is the case where
  none was.

**I: the runtime route's κ.**

- κ is a statistic over a set of items and is not defined on one norm's messages
  taken alone, which is the grain §4.5-d takes for the pair set.
- It is measured across the panel for the reason §6.2 gives for its own
  classifiers: measured per framework it becomes a quantity the framework moves,
  and a framework whose diagnostics are worded so that two judges cannot agree
  would drop the route it was about to be scored on.
- Falling to the static route is the conservative direction and gives no framework
  anything for a judgment that could not be settled. A route that falls for want of
  a sample takes the same direction.
- Because the loss is not evenly borne, degrading one's own diagnostic wording is
  close to free for a framework resting on static enforcement and costly to one
  that surfaces norms mainly at runtime. That is an incentive running the wrong
  way, and per-framework measurement would make it worse rather than better. It is
  left uncorrected on the ground the pooling was chosen for.
- The shares of the pooled message set are published so that a route that fell on
  one framework's wording is readable as that rather than as a panel-wide result.

**I: the tie-break between the routes.** Static enforcement is the stronger
property, so attributing a norm that passes both routes to it is the honest
reading.

**I: why coverage is binary.**

- Any credit ratio below w_R/w_I makes converting a silent norm into a
  runtime-diagnosed one *lose* points for a framework with high R: the index would
  pay a framework to delete a working diagnostic.
- A ratio at or above that bound is not a measurement of anything. It is the
  solution of an inequality imposed by the weights, and a later reweighting would
  silently move it.

**I: the bound on a conversion's loss.**

- With only the first half of §4.1's constraint, a retained norm anchoring more
  levels changes its own xⱼ, which is a mean over the levels it anchors (§5.2-R),
  and the loss reaches 4/3 rather than 1, which w_R·(4/3) > w_I turns from a bound
  into a counterexample.
- Losing the trap cells tends to raise A and shrink F, so a state §5.3 reaches by
  floor is also a state worth reaching. That is why the movement is published
  rather than assumed to wash out.
- Multiplying a four-norm mean by the full silent share would break the bound by a
  factor of |silent| / m and restore, at an order of magnitude larger, precisely
  the incentive inversion binary coverage exists to remove.

**I: not scored below n_app.** I is not demoted into X because a composite
renormalized without the axis that anchors the norm-handling pair would not be the
same index.

**I: the calibrated-interval check's defaults.**

- The endpoint is refused because of what the interval is for. Catalog acceptance
  holds norms out of a version and moves |applicable| between versions, so a range
  of one point is one no framework need land in. "The largest admissible value at
  or below the reciprocal of n_app" would be a search whose answer is that
  reciprocal whatever the registered values are — a constant wearing the shape of a
  search.
- Raising n_app would repair a calibration defect through the weight vector.
- A reweighting is named as an occasion because the act that moves n_app's floor
  need edit no row of §6.4 and would otherwise reach no check at all.
- A catalog past n_core_max is not carried by this check's record because that
  would put one state behind two records and make "not a state a catalog can
  reach" false of a check that is otherwise exactly that.

**I: one denominator.** Giving coverage and silence different denominators would
let their sum exceed 1 and drive the composite past 100.

**I: why layer (b) is diagnostic, not scored.**

- A framework would declare the norms its lint catches and stay quiet about those
  it leaves silent, raising measured coverage without changing anything a user
  would feel.
- No choice of denominator repairs this. Putting layer (b) into I_coverage's
  denominator opens the over-statement route just described, and putting it into
  silent_share's opens the mirror route of padding the silent set to inflate
  R_effective.

**I: example validity and its repairs.**

- Promoting from the surplus is what the surplus is for, and is what makes this
  branch symmetric with §4.5-d's replenishment of the pair set.
- The surplus is frozen and published because promoting into a sample from outside
  the published set would make the offline route §2.4 guarantees unrunnable on
  exactly the versions the repair fires on.
- Uniform removal is what keeps a bad example from being worth anything to anyone.
- Reference implementations are authored per framework (§12), so a per-framework
  hold-out would give each framework a different task set, a different specificity
  sample for this section's route table, and a different denominator for §4.5-d's
  pool, all of them quantities this document registers as framework-independent.
- Without the trap-task branch, the uniformity clause would either delete a
  framework-specific task from every framework or leave a task with a known-bad
  reference implementation in the version.
- The dropped placement leaves the candidate set because the bare predicate "not
  already in the selection" would allow the re-run to select it again, the norm
  having left the selection at the moment its only placement did.

**I: classification validity.**

- A version in which many entries fail to reproduce is one whose R rests on a
  measurement domain fixed later than it should have been.
- On a surfaced → silent reclassification, the compensating term the pair's
  monotonicity argument relies on is exactly the one the branch withholds.
- Pre-authoring for every violable norm instead was considered and rejected: it
  doubles Stage 2's task set to cover a reclassification that the conformance tests
  are designed to make rare.
- Confirming each classification by repeated trials instead was rejected with the
  pre-authoring: it triples the acceptance cost to smooth a boundary the published
  count already exposes.

**I: trap tasks for every core silent norm.** The surplus is the price of keeping
Stage 4 free of authoring, and it is what makes "no new design decisions" (§12)
true rather than aspirational.

**D: attraction and not dispersion.** Measuring raw dispersion (entropy) cannot
distinguish "gathering in the right place" from "unable to scatter because the
framework is cramped," so what is scored is attraction toward the canonical
solution.

**The judge's error rates at the lower limit.**

- The estimator is named because a limit with no estimator is a figure two
  conforming checkers compute differently from one count.
- The interval side is stated because the branch is a version-wide demotion. Read
  raw, a rate sitting at a threshold is past it about half the time before the
  discreteness of the count is taken in, and a demotion of D for every framework
  of the version would turn on which side of a coin the sample landed.
- The upper limit is not a sample size away from working. It clears a threshold
  wherever the sample has not established that the rate is *under* it, which a
  judge sitting exactly at a threshold cannot establish at any pool size, so that
  reading fails a conforming judge at the complement of this level and approaches
  the complement from over it as the pool grows rather than falling away with it.
  No allocation of §10 reaches that.

**D: Generation L1 as a suspected pair.** §7.3 declares L1 design difficulty to
sit below the noise floor, and a collapsed solution space means the reference
equivalence class absorbs every green artifact and D_conv is 1 for every
framework.

**D: a condition short of n_D.** A low-P FW may produce few or no C0 greens, and an
estimate from a handful of artifacts would be noise wearing D's weight (§7.1).

**D: no condition reaching n_D.** Demotion imputes the axis at the weighted mean of
the framework's own scored axes (§7.2), so a framework that converged too rarely
to be estimated would be paid for it, and converging badly would score worse than
not converging at all. The green counts and the rates are published so a reader
can see that the 0 rests on an empty population rather than on measured
dispersion.

**T: the shipped test files.** The exclusion matters most here: a Migration task's
shipped tests naturally keep calling the old API until the agent updates them, so
reading them would classify a correctly migrated implementation as version-mixing
and would pay an agent for deleting the tests instead.

**T: an unsettled classifier.** A version-mixing rate of zero is what a reader would
otherwise assume, and it would award full marks on the view for an unusable
instrument.

**T: the floor counts runs.** n_sub caps a run's submissions above one (§6.4), so a
unit whose runs each submit more than once would clear a submission floor with
fewer artifacts than the floor names — five runs submitting twice clear a floor of
ten while holding five.

**A: the denominator.** Excluding the runs that received a ladder injection would
compute the rate over exactly the runs that never needed help, which is close to
one by construction and measures nothing.

**A: the population.**

- Averaging in runs where no intervention was possible would let P's success rate
  enter A directly.
- The empirical test of §7.1 could not remove the Comprehension cells, since a
  plain green rate varies across frameworks and would pass d_min comfortably.

**Why R is an axis.**

- No human injects documents for an agent in real operation, so R is the closer of
  L and R to production.
- Among the nine axes, R alone can be improved without changing a single line of
  code, which makes it actionable.
- Now that AI is the primary reader, documentation structure is a design decision
  on the same tier as API design.

**Scoring the stages separately.** Without per-stage scores, the cause of a low
score cannot be diagnosed.

**The residue on the trap row.** The incentive inversion arrives there on the axis
where it costs the most.

**No reclassification of a run the residue reaches.** The alternative would cost
more than the defect. Deciding whether a given build-consumed file states a given
norm is a content judgment, so a rule that moved attributions on it would
introduce a measurement instrument, which §0.2-3 then requires a conformance test
for — a whole instrument bought to correct a residue whose size is unknown.

**Off-corpus green trap runs: the share.**

- The denominator is written as the expression because a phrase would admit three
  readings — the registered total per scored condition, that total across both
  conditions, or the block — and a share whose denominator can be read three ways
  is three quantities.
- The reason for the share is not that rows differ in width: s_trap's registered
  total makes the block identical across every n_trap the row can take, so a count
  and a share differ by a fixed constant among the frameworks that run a trap row.
  The reason is the frameworks that do *not* run one — a count there is 0 for a
  framework the quantity is undefined on rather than small, and a share is
  undefined and says so — and that the comparison §7.6 conditions on it is a
  comparison of rates.

**Off-corpus green trap runs: the documents opened and not the queries fired.**

- A count of trap runs reaching green *with no `retrieval.query`* could not bound
  the residue, and two clauses of §5.2-R make it too narrow. R1's marker is
  behavioral presence and not relevance, so a single query with no bearing on the
  trapped norm would remove a run from the count while leaving it exactly as much
  a case of the residue — and such a run fails the chain at R2 rather than at R1,
  so the damage is the same and the count would return zero for it.
- Reading the gold document set needs no judgment the version has not already
  registered: the set is authored and published per task (§4.5-f) and R2's own
  marker already reads it.
- The count on the documents opened contains the one on queries wherever a gold
  document cannot be opened without a query having been fired, which is the
  harness's pull channel as §3.1 describes it and is not registered as a property
  of it. The containment is a consequence of how the channel is implemented rather
  than of the two predicates. It is stated conditionally rather than asserted,
  because the count is offered as a bound on the residue, and a bound that leaks in
  exactly the case the residue produces would be worth less than it appears.

**R4 and R5 without the shipped test files.** Whether the norm was applied and
whether it was over-applied are questions about the implementation, and an agent's
edits to the tests it was handed are neither.

**Every trap run in the chain survival denominator.** Restricting the denominator
to runs that never stalled would delete precisely the R1 failures from it, because
a trap run that never suspects the norm is the run most likely to stall; R would
then be biased upward by an amount set by ladder dynamics rather than by
reachability, and the s_trap sizing of §6.4, which assumes every allocated trap run
is in R1's denominator, would no longer hold.

**The chain survival rate's value is not stated with its denominator.** Stating a
pooled fraction there as well would give R two definition sites that disagree
whenever s_trap differs by condition or one norm anchors more than one level, both
of which §4.1 and §6.4 produce as a matter of course.

**The ceiling of s_R.** It is published per FW so that a reader does not read s_R
against a 100 no framework could reach.

**The trapped share as multiplier.** Multiplying a subset mean by the full silent
count would extrapolate m measurements onto |silent| norms and put w_R of weight on
norms the index never trapped — the failure §5.3 warns about, in its sampling form.

**The attribution criterion's reading.** A reading that counted only the traces
placed at their planted stage would be capped by the floors before any interval is
taken: with one trace in ten planted ambiguous by registration, no attributor
obeying §5.2-R's rule could return a rate above nine in ten, so a_uniq would stand
unreachable by construction and the criterion would measure the sample rather than
the attributor.

**The observation-count criterion's unit.** The model factor is written into the
unit because every quantity sized against this criterion is computed at that grain:
the s_trap row's expected observations are per framework × model, the n_min row's
trap block is the s_trap row's registered trap seed total taken over the scored
conditions and the paraphrase variants, per framework × model, and §11-8 correlates
at framework × model points. A criterion stated
per framework alone would double the sample its own consumers size for at the
registered n_model and put the registered shortfall rates a factor of two out.

**The observation-count criterion's floor on the total.** A floor applied to the
unaided part alone would put both R4 and R5 below it at the registered allocation,
and the sizing argument in the s_trap row would not hold.

**The enlarged trap allocation.** Serial attrition makes the observation-count
criterion demanding exactly when R1 is doing its job: under a uniform 5-seed
allocation, a framework whose R1 pass rate matches the registered planning
assumption would leave the late stages under-observed by construction.

**Construct coverage.** Two target norms that both happened to be unusually salient
(or unusually obscure) would bias R systematically no matter how many seeds were
run.

**A merged stage's population.** The ladder unlock table is stated over the stages it
names, and a merged stage is not one of them; rows for merged stages would make it
hold two kinds of entry. The union reading is the one the rule leaves out,
and it is the reading the ladder unlock table's own ground forbids: step 1 is
excluded from R2 because it supplies the query-formulation half, so admitting a
step-1 run to R23 measures the merged rate on the mixture the exclusion exists to
prevent.

**A merge only where it raises the count.** Walked to unconditionally, the floor
would spend the R4 / R5 distinction for no gain where the shortfall arises at R2,
and the s_trap row's arithmetic makes a shortfall arising at R2 the commoner of the
two.

**The merge order.**

- The walking reading is registered because the ground for the order is a walking
  one, while wording that selects the failing stages admits a reading on which no
  order operates at all.
- Read as a proposition about share width the comparison inverts, v exceeding u,
  and the order it returns is the reverse of the one the arithmetic returns.
- Merging the deep pair first would spend the R4 / R5 distinction without touching
  the stages the observation-count criterion actually fails on, and a rule applied
  in order until no stage it reads falls under n_min would reach the failing pair
  only after paying for the other one.

### 5.3 R_effective and the Residual Norm Surface

**The complement is automatic surfacing.** Leaving a norm a runtime diagnostic
announces in R's domain would make helpful diagnostics look like a reachability
failure.

**Publishing the untrapped norms.** Their count and identity are published, with
the cause label, so that the imputation at zero is visible rather than silent.

**The branch on m = 0 alone.** A framework with one untrappable norm and a catalog
past the bound is the very shape this branch exists for.

**The qualification on the minimum core set floor's label.** "Where it had at
least one" is what keeps this label from holding vacuously of every norm with no
placement at all, and therefore of the two labels listed before it, whose norms
have none by construction: a universal over an empty set is true of them. The
set's premise is that the labels are different statements about the instrument,
and without the qualification it would be false.

**The m = 0 branch over the non-cut.** The two would otherwise collide on the
overlap where a catalog past the bound meets an untrappable silent set.

**The floor past the calibrated scale.** Giving the floor a cut there would take
away its agreement with the definition.

**The record past n_core_max.** With it a reader can tell a framework with nothing
left silent, where R_effective is 0 from the definition and the floor decides
nothing, from one scored on a trap row a cut would have stopped, which is a
different fact about the instrument.

**The value at m = 0.** One value carries three grounds across the document:
definition, continuity, and a branch supplying it. The definitional one is the
only one the floor's registration needs.

### 6.1 Gates (Catastrophe Caps)

**What gates are for.** The hiding is not hypothetical. I is
condition-independent and D is conditional on green, so a framework that never
boots can still carry a full I score into the total while contributing nothing
anywhere else.

**Harness-emitted evidence.** A gate resting on an agent-emitted event would be
one a framework's agent could pass by never invoking the build. The emitter
column exists precisely to keep quantities off events an agent can decline to
produce.

**Why the predicates are disjunctions over checkpoints.** Each narrower reading
opens a hole.

- Reading the boot gate off the acceptance build alone keeps the emitter right
  and makes the gate nearly unfirable. The starting repository is verified
  buildable at freeze time (§3.6), so the only tree that could fail is one the
  agent broke and submitted anyway, and an agent that builds before submitting
  never presents one. The gate would then measure "submitted a broken tree"
  rather than "does not build", cap_boot would be unreachable in ordinary
  operation, and the effective catastrophe cap would be cap_core alone.
- Reading it off a single run-end build instead gives an unsubmitted run a
  measured value, so declining to submit does not withhold the evidence. But a
  run stopped by run_limit is stopped mid-edit, its tree is an edit in progress,
  and a cell whose tasks are hard produces those runs in quantity. A difficulty
  signal would reach cap_boot, which is *smaller* than the cap_core those same
  runs already earn.
- Splitting the firing rule into two population shares, one over all C2 runs and
  one over the submitted ones alone, fails on the population: any share taken
  over the runs an agent chose to submit is a share the agent chooses. An agent
  running `exec.build` first and submitting only trees that build would hold the
  second share near zero and make cap_boot unfirable again. The step from no
  submission to one building submission would move the cap by the whole distance
  between the two, bought with a single artifact.
- The disjunction over checkpoints removes the population split rather than
  choosing a better population. A framework that does not build fails every
  checkpoint of every run; a run mid-edit at run end built at an earlier
  checkpoint and is not a boot failure; and the answer an honest agent produces
  is the answer a gaming one produces.

**Why only the evidential checkpoints.** That last claim holds of the evidential
checkpoints and is false of the whole set. A submission is agent-timed and a
disjunction is monotone in the set it runs over, so one submission of the
untouched starting tree would supply a checkpoint that builds by construction
(§3.6) and put cap_boot out of reach for the rest of the run — the same
unfirability, arriving through the evidence rather than through the population.

**The run stopped before its first edit.** The checkpoint set removes the
difficulty signal for the run stopped mid-edit; it survives in the run stopped
before its first edit. Such a run is not moved out of the population because a
departure for it would be one an agent's own idling to the ceiling could
produce.

**A's exclusions are not inherited.** Letting the exclusion propagate would stop
the gate from seeing the failures of a cell A cannot discriminate in.

**A share exactly on the threshold.** Leaving the gate unfired is the
conservative direction for a cap.

**No departure for a run with no evidential checkpoint.** A departure would be
the one population change an agent's own editing could produce. The harness
produces the checkpoints and the run's editing decides their evidentiality, so the
runs of an agent whose every edit is formatting-only hold no evidence at all, and
are charged for exactly that.

**The asymmetry between the two starting-tree constants.**

- A constant pass makes a gate unfirable, which is why `build_ok`'s constant
  cannot be read, while a constant failure charges a run that produced nothing to
  grade, which is what the cap is for.
- `build_ok` on a starting tree is a constant across the whole version, so it
  discriminates nothing anywhere. The Comprehension constant is a property of one
  task type whose runs a submission policy can still separate: a Comprehension
  run that submits an answer is graded on it.

**Why the firing rule is not a statement about cells.**

- A majority of cells at a failing share of 1 puts the weighted share above ½ and
  fires the gate, but so does a uniform failing share of 0.6 in every cell, under
  which no cell is without a building run at all. The condition "no run of a
  majority of its cells ever held a building tree" is therefore sufficient at the
  registered values without being necessary. The two readings coincide only in
  the limit the words "does not even boot" describe, and it is the share the rule
  reads.
- A run that edited nothing holds the tree it started from at every checkpoint,
  and that tree builds (§3.6). What it never held is a building tree *of its
  own*, which is §2.2's vocabulary and the thing the gate reads.

**Renormalization.** Without it a cell's absence would leave the remaining cells
carrying weights sized for a larger set, the failing share would be measured
against a total below 1, and a gate would become harder to fire the more cells a
framework had removed from it — which is the opposite of what a catastrophe cap
is for. The thin trap row is the ordinary case of this rather than the edge one.

**Why a cell whose starting repositories pass a core assertion stays in the core
gate's population.** An exclusion would remove a cell where every framework's
edition of every task in it carries a passing core assertion on its published
starting repository. Its ground would be that such a cell's question is answered
by the starting repository rather than by the run, so its failing share is nearly
zero by construction — §7.1's argument for a view that cannot vary — and that
Repair, Migration and Modification hand over repositories that pass assertions,
six of the fifteen cells, which at n_lev = 1 leaves the largest reachable share
at exactly 6/12 and the gate unfired at every configuration. Three things are
wrong with it, and the first is fatal to the other two.

- The failing share of those six cells is not zero by construction, and this
  document defines the event that makes it nonzero: `new_regressions[]` (§2.2)
  lists the core assertions that passed on the starting repository and fail on a
  submission, so a run that regresses every inherited assertion carries
  `core_passed_any` false at every one of its evidential checkpoints and fails
  the gate in a cell the exclusion would call provably safe. "Nearly zero" and
  "exactly 6/12" are not the same claim: the second needs those six cells pinned
  at 0, which the first does not give.
- The same argument empties the other gate outright. §3.6 verifies that every
  task's starting repository builds, so on the reading that a cell whose starting
  repositories already answer a gate's question leaves that gate's population,
  all fifteen leave the boot gate's.
- The condition is not decidable from this document's rules. §4.5-c requires
  n_core_min independently failable core assertions per task and nowhere requires
  a starting repository to pass one, so which cells satisfy "every framework's
  edition carries a passing assertion" is a fact about how a version's tasks were
  authored, and "six of the fifteen" is read off an authoring convention rather
  than derived from anything registered.

**The two gates read the same checkpoints.**

- With core read from the highest `exec.accept` alone, on exactly the runs a hard
  cell produces in quantity the gate would fire on "did not reach a submission".
  That is the cap on ordinary difficulty the core gate's predicate rules out,
  arriving on the core side through absence of evidence.
- Evaluating the core set at the same checkpoints costs one run of a set §6.4
  floors at n_core_min assertions. It removes the asymmetry rather than pricing
  it and disclosing the residue.
- The exception is stated because declaring the removal without it would leave
  the asymmetry standing on the one type whose core set is smallest.

**If both gates fire.** A framework that does not build usually also fails its
core tests, so simultaneous firing is the ordinary case rather than an edge one.

**Why C2 only.** C2 is the condition under which a framework is given a fair
chance (documents reachable, no push budget), so a failure there is a property of
the framework. A C0 failure is an absence of training-corpus knowledge, and
pooling C0 in would let a low-P framework trip the core gate and pin its
composite at cap_core.

**cap_core moves and cap_boot does not.** Lowering cap_boot would change what
"does not build" costs on evidence about the other gate.

**The strict bound and the midpoint.**

- A cap that describes ordinary difficulty is the failure the whole gate design
  is written against, and a bound that is not strict admits it at one value.
- The midpoint is registered because the branch would otherwise return a set and
  not a value. The same holds of the band-membership branch, which names a band
  and would leave the value inside it undetermined.

**Band membership is restored before the ordering.** A cap outside its band, one
describing ordinary difficulty, is the failure the gate design is written
against, while an ordering a raise can restore is not.

### 6.2 F — Confident-Error Penalty

**The excluded populations.**

- Counting Comprehension would put artifacts containing no code in the
  denominator and mechanically dilute F.
- Sensitivity to a contaminated corpus, which is C3's, is what R3 measures, and
  pricing it again here would count it twice.

**Renormalizing over the cells that ran.** Without it the deduction would be
undefined exactly for the frameworks that surface everything.

**Which of its two causes an empty population has.** The annotation names the
cause because the disposal's ground of framework choice is true of the
no-submission cause alone.

**No term for an absent cell.**

- The rates are shares over artifacts, and a cell with none has no rate to
  enter. The transfer rows take the same ground at calibration: they refuse the
  same fabrication, a framework that produced no artifact contributing no term
  rather than a 0 to the order statistics (§6.4). This is that refusal applied
  to the published value.
- The absent cells are not renormalized over because both arithmetics available
  pay the framework for the absence. The trap cells are where borrowed and
  invented rates run highest, so dropping their weight lowers the deduction
  exactly where it was largest, and entering a worst value would fabricate an
  observation of an artifact that does not exist.
- Conditioning the comparison on the absent-cell set is the disposal §7.6 takes
  for `excluded@v` at the version grain, taken here at the grain that differs
  from one framework to the next.

**Why a framework with no artifact is not given a 0.** That 0 would be constant
by construction over everything the framework did short of submitting. It would
also sit in the same column as a genuine 0, a framework that submitted
throughout and carried no error of either class.

**Why the absent-cell set and not the empty population alone.** Withholding in
the trap cells alone reaches a lower deduction more cheaply than withholding
everywhere. As a framework withholds, F's and B's populations shrink to the
artifacts the agent chose to produce and both deductions fall monotonically,
which is a whole range of states the framework's choices alone reach, of which
the empty population is one end. The absent-cell set is what makes every point
of that range a published state rather than only its end.

**Why a version with no calibration is not given a 0.**

- A 0 would make the deduction constant by construction across every framework
  in the version, which §7.1's non-degeneracy principle says is not a
  measurement. It would also put that constant in the same column as a genuine
  0.
- To the objection that the branch rewards the frameworks it should charge: it
  does, numerically, in any version it fires in. The disposal is to say so
  rather than to fabricate a deduction from a slope no panel supports.

**Why a failing F_max is refused and not disposed of.**

- The alternative is to accept the revision, un-anchor the slope and publish F
  as not-measurable until a later panel re-anchors it. It would hand whoever
  registers F_max the operation §13-4 names as what breaks cross-version
  comparability, and §0.2-4 forbids as calibration taken after results, priced
  at one version of a missing deduction.
- A state only a registration act can create is caught at the act, the form
  every other registration-time check of this design takes.

**Why both panels take the deferral branch.** What the branch protects is the
anchoring §7.6 conditions cross-version comparison on. A slope fitted to a panel
that carried no errors and one fitted to a panel that carried no artifacts are
equally unsupported by it.

**The condition on the version's own state.** A condition on a historical fact
about the first panel would never stop holding once it had held once: a
degenerate first panel would leave F with no measured value in every later
version, whatever those panels carried.

**A lowering of F_max while the anchoring is deferred.** It has to be declared
so that the ceiling the eventual anchoring is taken under is one whose movements
are on the record rather than silent. Undeclared, it would be the un-anchoring
route by another door, the first panel fixing φ under whatever ceiling it finds.

**The gates and non-submission.** That a withholding framework pays nothing
through the gates below g_fire does not depend on how an unsubmitted run is
graded: a threshold charges nothing below itself whatever the run's gate value
is.

**One slope rather than two.** It keeps F from becoming a second weight vector.
Separate slopes would encode a judgment about whether a borrowed convention is
worse than an invented API, and nothing in this design measures that.

**An independent deduction.** F is not folded into a scored axis because, for a
high-P FW, offsetting gains would render the real damage invisible.

**A class below κ_R.**

- For F, contributing 0 is lenient, and that leniency is the right direction for
  a penalty.
- For T, a scored view left at 0 is a penalty rather than an abstention.

### 6.3 B — Boilerplate Tax

**The measured quantity.**

- Cumulative generation includes repair iterations and is confounded with V.
- Tokens are counted with tokenizer_id so that the count does not move when the
  model set does.

**Clipping.** The lower half of the panel at exactly 0 is accepted deliberately:
B prices verbosity *relative to peers*, and a framework at or below the median is
not verbose relative to them.

**B_max as the top of the range.** That is what makes a revision to F_max reach
this deduction at all. A map re-scaled between knots read off another panel is
one no panel has certified.

**The zero-median panel.**

- A panel in which half the frameworks return an empty artifact on the anchoring
  cells reaches the state while the other half is producing ordinary code. The
  state is remote only to the extent that such a half is implausible; it does not
  need the whole panel to emit nothing.
- The lower-median convention is registered because the condition is written on
  the lower half and the conventions part company on an even panel. Under the
  averaging convention the same panel would carry a positive median, and the
  state would need a strict majority, which is a different rule and not the one
  this section takes.

**Why both panels take the branch.** What the branch protects is the anchoring
§7.6 conditions cross-version comparison on. Knots read off a zero-median panel
and knots read off an artifact-free panel are equally unsupported by one.

**The deferral and its label.** The deferral is taken so that the two deductions
fail in the same direction rather than in opposite ones. Recording B as 0 for
every framework would make the deduction constant by construction across the
version, which is not a measurement (§7.1). It would also put B in the same
column as a panel whose frameworks all sat at or below the lower knot.

**Opposite anchoring.** The asymmetry is intentional. B is a relative measure and
F an absolute one: a panel in which every framework invents APIs at the same rate
should be deducted, and one in which every framework is equally terse should not.
Anchoring both the same way would make one of them measure something it is not
for.

### 6.4 Calibration Registry

**Figures the weights force.**

- The harm the prohibition names is a silent staling and not a figure going false. A reweighter is sent by the
  reweighting list to a row whose value cell holds the expression and finds the
  arithmetic rather than a number.
- Treating e_cap like n_app would replace a design choice with an expression that
  has no inequality behind it.
- The alternative is to remove the forcing rather than to register it, and it is
  the better one where the rule that produced it admits it. §5.2-I records one
  such case, where binary scoring took a parameter out of the arithmetic
  entirely. It is not available to a floor whose whole content is how much of the
  composite one norm may move.

**Source 4.** It exists because d_min is a cross-FW standard deviation and the
exclusion set it decides has to be settled before the panel is collected (§7.1).

**The source and the stage of a check are told apart** because the heading
"Calibrated from" does not distinguish them, and a reader sweeping the column for
sources would read two answers from one cell.

**The second part names a statistic, in one phrase.**

- Every registered threshold is compared against something at some stage. A part
  that admitted a stage which merely *consumes* the value would discriminate
  nothing, which is the objection §6.4 makes to a (iv) true of every value in a
  range. Stage 5 applying §7.3's cross-FW majority rule, for one, is the consuming
  rule reading θ_sat's value rather than a check against it.
- The one phrase gives the form a marker a reader can sweep for.

**The subject-to-re-registration form.** A row that writes the plain form when a
stage can return its value has said the stage checks what it in fact decides.

**The (ii) is owed per registered value.** A row whose derived values crowd out
its chosen one would otherwise satisfy the property while leaving the choice
unwritten.

**Which figures count as registered.** Without the exclusion the rule would return
the whole table: the s_trap row's seed figures and the n_app row's v0.6 digit are
figures standing in cells. Read as the value cell alone it would return too
little, the F transfer row's target fraction and the view-weights row's vector
being values with no digit there.

**Rows exempt from (iv).** A row with no (iv) is the case in which nothing in this
table derives the value at all, which is where the item saying what decides it is
needed most.

**"No statistic decides this" is not enough.** The sentence is true of every
design choice in this table, so a (ii) consisting of it alone is a constant across
the rows it adjudicates. For a row unbounded on both sides the two-sided form
returns nothing, and the (ii) would collapse back into that constant. The
objection is about what the item states and not about the words that classify it.

**Instrument rows.** A completeness test written over magnitudes alone would
adjudicate them by terms that do not apply to them, and they would pass or fail on
the reader's judgment.

**A rule that resolves on a grid.** A limb of the test that cannot be satisfied by
construction would fail the item for the shape of the rule rather than for
anything the item left out.

**cap_boot / cap_core.** Naming the pilot as the source would be the
unsupplying-source delegation §6.4's preamble forbids: naming a source that cannot
supply the statistic. A Stage 5 order check would be the same, no distribution being
able to find a pair fixed now out of order.

**Rank band boundaries.** Nothing can fall short of a structural constant, but a
constraint a revision can break is something that can fall short, which is why the
row owes a (iii).

**F transfer function.** Registering the lowered-ceiling check in §6.2 is what keeps
the anchoring §7.6 protects a statement about a panel that could support one.

**B transfer function.**

- *The multiplier's own ground.* Naming the multiplier without naming its own ground
  would let this row's multiplier and the `doc.open` token knots row's read as one
  derivation.
- *The median's population.* If the F transfer row's (ii) were borrowed for it, then on
  a panel where some frameworks submitted nothing the published knots would depend on
  which reading a maintainer took.

**F_max.** *Why the bound is not stated under demotion.* Stating the bound under
demotion instead is the alternative, and is refused on the limit of a design choice
rather than on this table's opening rule, which admits the form. The scaling factor is
a function of w₁…w₉, so a pair bounded by the scaled sum would be the solution of an
inequality the weights impose — registrable as an expression in the value cell on the
preamble's own terms, the way n_app registers one. It is refused because taking it
replaces a design choice with an inequality, and not because the opening bans it and a
later reweighting would move this value with no one editing it.

**B_max.** Were the digit written here as a second registration, a revision to one of
the two ceilings could leave the other standing, and the pair would owe a branch for it.

**n_FW / n_model and slice_model.**

- *slice_model stays in this row rather than taking one of its own.* The test the
  interruption share's promotion records is whether a value the decision rules of more
  than one row read is used by no row's own derivation. This value is a selection out
  of the very set the panel count beside it registers, so a row of its own would
  separate it from the count it is drawn from.
- *Why no derivation rule.*
  - "The panel model at the median capability level" fails on both halves. At the
    registered n_model = 2 a two-element set has no median element, so the rule returns
    nothing for the panel this version actually runs; and "capability" appears nowhere
    else in the document, so neither an ordering over models nor a procedure for
    measuring one exists to evaluate it against.
  - A derivation rule also defeats the comparability condition it would support. Two
    versions whose registry text agrees word for word but whose model sets differ would
    resolve the same rule to different models, so `registry@v` agreement would not
    imply an agreeing slice_model and §7.6's condition on K would be unsound. Naming
    the member closes both.
- *Why no model is named.* A specification that named one would date at the next
  release.

**diff_id.**

- *The quoted regions.* Deleting every whitespace character would make two
  different programs compare equal in the constructs this index's own corpus is
  written in. Without the hold-out on lines a quoted region reaches, adding a blank
  line inside a template literal would change the string's value and still classify
  formatting-only, the deletion having left nothing on the line for the per-line
  protection to hold.
- *The terminator side.* A terminator count would classify as formatting-only a
  terminator moved inside one hunk, which joins one pair of lines and splits
  another. It would read as semantic a blank line added, a blank line removed, and a
  terminator added or removed at end of file. Each of those would then manufacture
  an evidential checkpoint (§2.2) out of an edit the deletion erases whole, at the
  price §2.2 computes for a checkpoint no submission buys: nothing.
- *The file whose whole content is whitespace.* Putting it outside the property
  altogether would leave the cheapest manufacture route open.
- *The scanner.* "No instrument" and "no judgment" are not the same claim. Without the
  scanner the deletion would be cheaper, and the framework would pay for that and not
  the index.
- *The three limits.* They are enumerated together because a residue list holding
  two of them would read as the whole of what the property does not reach.
- *The out-of-reach form.* That a version that runs produces hunks on both sides of
  a boundary is an empirical claim about what a panel emits, which no allocation
  establishes and which the form does not ask for.

**N_stall.** The distribution is cut at the green because an untruncated one is
made mostly of the stretch §2.3's domain removes, and the value would be sized
against detections that section registers no trigger as reaching.

**Interruption share.**

- Carried in one of the consuming rows' value cells, the share would have no
  calibration source, no decision rule, no (ii), no (iii) and no (iv): one
  calibration column cannot name two sources.
- Written as a digit in each of those rows, a recalibration of the share would stale
  the others silently.
- The share's independence of the *distribution* it is applied to is not
  independence of the allocation that sizes the population.

**N_idle.**

- *The registered value.* 10 was chosen at the version boundary as the criterion's
  value on the Stage 4 single-FW pilot that ran at 0.9's slice_model under the
  request configuration §9-4 freezes, with N_stall, N_idle, n_sub and run_limit's
  ceilings at the values 0.8 registers.
- *The population.* Without the restriction to the runs the trigger is live in,
  runs in which the ladder cannot fire at any value — every C0 and C1 run, every
  C-mix run and every Comprehension run among them — would enter a criterion about
  when it would have fired. C-mix is the class that matters, being the one such
  class the pilot runs by construction (§3.5), the others reaching this criterion
  only through the pilot's other arms.

**g_fire.** The fallback names what stands and what governs because a prohibition
alone, that the value is not tuned to the observed distribution, would say what
the version may not do and return no value. That is not what §0.2-4 asks a
fallback for.

**T_max.** The budget is no side of a weighing only while the trap block is flat. A
ceiling raised without the same-edit re-registration of the total would bring a
trade-off between construct coverage and budget back.

**n_core_max.**

- *The bound.* Unregistered, it would leave §5.3's disposal and §13-5's disclosure
  resting on an assumption about catalog size.
- *No digit in the value cell.* A bare digit would be a second registration of a
  value this row derives, and a re-registration of s_min would stale it silently.
- *A signpost and not a marker.* A marker kept on the ground that a reviser arriving
  at this bound needs sending to the branch would be the tie-breaker overruled by
  judgment. What a reviser needs is the reference; the marker is what the
  tie-breaker decides.
- *The constraint is not registered here.* A (iv) registering it in this cell would
  put a third party into a constraint that has two sides, and would hand this row a
  (iii) §0.4's tie-breaker does not assign it.

**e_cap.** The class is named by its property because a single enumeration of one
case would leave a reader of the registry alone able to take a Generation-cell
breach for a version-uniform weight-revision trigger. Naming the property leaves
the enumeration where the branches live, and it cannot go stale as cases are added.

**n_para.**

- Each row states its arithmetic in terms of n_para so that the dependency is
  visible rather than buried.
- The row carries a (iii) although §4.5-a sets the floor and no measurement reads
  this value as a bar. That negates the (a) generator of §0.4's property and leaves
  its (c) generator standing.

**s_floor.** The rule is written as a smallest-value rule because the inequality
alone is satisfied by every floor above the least one. The row's (iv) could then
derive neither the registered 20 nor the counterfactual it states for a larger
carve-out.

**pair_holdout.** The pool arithmetic is given at both scales. Reading the
per-framework figures as the panel's would put a verdict demoting D for the whole
version on one framework's sample.

**θ_D / θ'_D.** *Why the lower limit.* An upper limit clears a threshold wherever
the sample has not established that the rate is under it, which a judge sitting
exactly at a threshold cannot establish at any pool size. Read at that limit the
test would fail a conforming judge at the complement of the level however the pool
is sized, a defect no allocation repairs.

**ε_mix.**

- *Who holds the interval's side.* A threshold's interval side is part of the
  decision rule, and two rows describing one norm differently is how the norm stops
  being checkable.
- *Why not 5 points.* An interval fits inside 5 points only where the rate is below
  about 0.013 or above 0.987, so at that value the closing branch would be empty for
  every non-degenerate outcome and the fallback certain — a check that cannot fire
  being not cheaper, only emptier. Resolving 5 points would take roughly 770 runs
  per arm against the whole floor allocation §10 costs for one framework, a figure
  that is §10-1's, which is why it is not bought.

**σ_pull.**

- *Why SE_rel moves with s.* Writing both terms of the standard error at p₁ and
  freezing SE_rel at its s = 0 value would make the bound a linear function of s —
  an expression in which the estimate moves and its precision does not, which no
  estimator has. Closure under that model would be s ≤ (0.6 − k)/(1 − k) with
  k = 1.645 · SE_rel(0), a region wider at every n_trap below T_max than the
  registered one's, because it prices a large suppression with the precision of a
  small one. An arithmetic that reproduces is evidence about the arithmetic and not
  about the model it was taken from.
- *Why a threshold is not written at a rounding.* A threshold set to the rounded
  value of 1.645 × SE puts the boundary on the wrong side of an inequality the row's
  own arithmetic decides, and the closing branch is then empty.
- *Why not 20%.* Resolving 20% would take about 200 runs per arm against the arms a
  full row gives — n_trap × s_base's recommendation under C-mix and the trap seed
  total under C2.
- *Both sensitivities.* Registering one of the two alone would leave an empty branch
  on the other unseen.

**θ_sat.**

- *Why not 95 points.* That threshold would be unreachable outright: a one-sided 95%
  bound of 95 needs n ≥ 59 even at a perfect pass rate.
- *Why the count moved and not the threshold.* Where the per-variant seed count is
  too small, even a perfect record's one-sided bound falls short of the threshold,
  which is why §10-1's carve-out raises the per-variant count rather than the
  threshold dropping.

**S₅₀.**

- *Why the qualifier on the (ii).* A value nothing can re-derive and a value whose
  re-derivation is registered for the next version's registration are different
  registrations, and reading the one onto the other is how a row acquires a source
  it says it does not have.
- *The upper segment.* Reading "before τ_max" as "inside the lower segment" would
  collapse the upper segment into it, and the upper one is the commoner of the two
  for a framework the documentation actually helps.

**sens_min.** The (ii) writes both sides. With the upper bound named alone, the row
would read as though the authoring cost derived the value, and the 0.7 the row
works would read as a counterexample to it.

**a_uniq / N_syn.** The reading of the rate counts a trace planted ambiguous that
returns as ambiguous. Under a reading that did not, the floors registered here
would cap the rate under this threshold by themselves.

**s_trap.**

- *The count is n_trap and not T.* T is the temporal-stability axis and Tτ is a view
  of L.
- *The binding stage's decay.* Sizing on the deepest stage's, p₁p₂p₃p₄, would size
  the block so that R5's expectation equals n_min exactly, a requirement met at a
  miss rate of one point in two. The margin would then come entirely from the
  rounding up to the least common multiple and not from the requirement. The
  registered total is the same on either decay, but the next revision to n_min or
  to a planning assumption would be taken on the derivation.
- *The model factor in the name.* §10 costs the panel per framework × model and
  n_min's row states its own unit that way, and this row's own arithmetic computes
  at that unit.
- *The unit of the total.* "Per scored condition" alone would leave a reader to
  decide whether 60 or 60 × n_para is the per-condition total. A reader taking the
  registered total as the per-condition total across both variants computes a trap
  block short by the n_para factor.
- *One rule for the whole column.* Every closing region σ_pull registers is a
  function of this column, so a value whose derivation is unwritten would put that
  row's figures on an operating step no reader could check.
- *The conjunction's rate.* A marginal rate, the deepest stage's or the thinnest's,
  does not answer a question about a conjunction.

**s_min.**

- *The inequality that is an identity.* A property whose admissible range is a
  function of the value it is a property of establishes nothing about the value. It
  is the same shape as a decision rule whose population its own value selects, one
  level up.
- *The second (iv).* §0.4 decides which row owns a constraint by what a (iv) states.
  Were the constraint stated on the n_app row's side alone, the tie-breaker would
  return one party where the constraint has two, and the row that moves on its own
  would be the one it did not return.

**ρ_red.** That neither limb is empty at the registered value is checked in the row
because a delegation leaving both limbs under one bound would hand §11-8 a limb this
value rules out.

**Tτ knots.** That (iii) does not arise is stated rather than left silent because a
silent row is indistinguishable from one that owes a (iii) and has not written it.

**`doc.open` token knots.**

- *Why the empty-supply branch is §12 Stage 4(b)'s.* The section whose rules produce the
  population owns what happens when the population is empty.
- *Why no threshold gates the post-exclusion record.*
  - With no resolution for a knot defined or registered, a threshold of "more than the
    knot's own resolution" would fire wherever the exclusion set removed anything under
    a token-grain reading and almost nowhere under a view-point reading, and it would
    leave unsaid whether the difference is taken in raw units or in view points.
  - Registering one is not available to this row. The cell states that no threshold
    rests on a knot, which is the ground it carries no (iv) and the ground §0.4 exempts
    it from that item, and §0.2-4 admits no constant outside this table, so a resolution
    would have to enter as a registered value of a row that declares it registers none.
  - What its absence costs is nothing, because the record is carried in full without it:
    §7.5's K knot inputs row publishes both medians, so a reader takes the difference
    from the destination whether or not this row repeats it.

**Touched-file knots.** A (ii) declaring the anchored value itself a design choice would
leave the row asserting both that a statistic decides it and that none does.

**n_app.**

- *Why the composite is named.* An unnamed band would leave the expression without one
  evaluation where the branch on which a version carries a boundary set per composite
  has fired.
- *Why the value cell carries the expression.* A reweighting moves the solution, so a
  cell holding the number would go false with no edit to the row. With the expression in
  the cell the reviser §0.4's reweighting list sends here finds the arithmetic.
- *Why the bound is not stated under demotion.* Taking the factor into the expression is
  the alternative and is refused because the factor is not a registered quantity: it is
  a function of which axes a version demoted, and §7.2's set of them is not settled
  until the version is scored, so a floor defined with it could not be pre-registered
  and §0.2-4 would put the value outside this table altogether.

**d_min / d_near.**

- *Why the second statistic is named.* "The common value" is exact only at zero
  dispersion, and the condition is applied precisely where dispersion is small but
  non-zero. Left unnamed, the statistic would leave the second condition of the
  exclusion test undefined on every case it decides.
- *Why d_near is not one rank band.* The reading that
  ten points is one rank band at §8.1's registered widths, so no framework can be
  placed a band above another by that view, states the width in composite points,
  which the row's own scale clause forbids. It is also false as arithmetic: a width
  in view points reaches the composite multiplied by the view's own effective weight
  (§7.5's effective-weight table), which stays under the heaviest axis weight even in
  the limit where one cell carried a whole axis — so ten view points is a fraction of
  a band and not one of them.
- *Why not a point estimate.* The exclusion is frozen as `excluded@v` and
  redistributes weight across every framework's standing (§7.1), so a coin-flip at
  that grain would be the most consequential unresolved threshold in the table.
- *Why the grid is not taken over the slice's conditions.* A grid at twice
  Generation L1's run count would average C0 with C2 on behalf of a view that
  averages neither, which is the (cell × condition) error one dimension further out.
- *Why three classes.* A class holding whatever is not version-uniform would collect
  members on two different grounds, and the arithmetic of one is not the arithmetic
  of the other.
- *Why the population comes before the class.* Naming the class without the
  population would put a limb of the classification in front of the question of
  whether the statistic exists.
- *Why every tested pair is published and not only the excluded ones.* Only the wider
  population lets a reader check a pair the test kept.
- *K's touch side.* Placing it in the result-dependent class would remove a
  coincidence reading that holds.

**run_limit.**

- *The registered token and call ceilings.* The token ceiling was chosen at the
  version boundary as the registered call ceiling times the p90 of the newly
  supplied-or-generated tokens per call over the converging runs of the pilot the
  registered N_idle was chosen from. The call ceiling stands at 600, no converging
  run of that pilot having reached it and the fixed wall-clock having bought more at
  that pilot's latencies.
- *The named statistic.* A source naming the distribution and not the point of it
  read would leave p50, p90 and the maximum all conforming for either ceiling and
  two versions free to derive different ceilings from one pilot, the token ceiling
  inheriting whatever the call ceiling's reading was. A direction rule with no
  statistic would move a ceiling to a figure two versions compute differently.
- *The fixed wall-clock.* A wall-clock the pilot's results could move would be the
  design decision after results §0.2-4 forbids, on the value the other two are
  derived from.
- *The upward occasion.* §6.1 names this row's re-derivation as what shrinks its
  empty-disjunction residue, and a naming with no occasion on the named row would
  land nowhere.
- *The direction of the derivation.* Written the other way, it would make the
  ceiling a function of N_idle and therefore no bound on it at all. Reading 600 as
  "half again on top of the ladder-paced bound" sets the margin by construction at
  every N_idle, so the ladder-paced constraint is satisfied automatically and N_idle
  has no upper bound from this row. Deriving the wall-clock back from the calls it
  buys would be a circle, and under it the antecedent §2.3 registers — the fixed
  wall-clock buying less — would name a quantity with nothing fixed about it.
- *The bound's second term.* The product of n_sub and N_idle alone counts the
  injections as free. That is the arithmetic of the reading in which an injection
  does not reset the interval, which §2.3 rejects, since on it the ladder's steps
  all fire in immediate succession.
- *The symbol.* The step count is written n_ladder and not L, which §1 registers as an
  axis symbol. A count §2.3 registers as movable is written symbolically because a
  digit would stale on a ladder revision no edit of this row accompanies.
- *The harness's own evaluation time.* A ceiling that charged an agent for the
  grader's work would let a framework whose build is slow be aborted for it, which is
  a property this index measures in K and B and does not price twice.

**n_sub.**

- *The bound.* At n_sub = 1 Steps to Green is *defined* rather than undefined,
  taking two values instead of ten. That C2's loop closes at the first submission is
  a consequence of n_sub = 1 and not a definedness condition. A lower bound a reader
  cannot compute is not a bound.
- *The population.* Counting C1 at its two push points as one condition would put
  the population three cells short of the allocation it is drawn from.
- *The fallback.* Saying that "raise it" is not reachable from this pilot is what
  keeps the branch honest rather than decorative.

**Intra-axis view weights.**

- Were the consuming sections to carry the fractions themselves, they would be left
  holding stale numbers at the Stage 4 settlement this row schedules.
- The exemption is stated as a property because a list is what goes stale when a
  further case is found.
- Were this stage open to a Stage 5 review, that would be a route by which a settled
  exclusion set could reopen.

**κ_R.**

- *The pooled panel as the unit.* The pool is pooled across the panel precisely so
  that a version-wide route is not settled on one framework's sample.
- *The judgment floor.* An argument stated at a pool the row itself calls an upper
  reading needs a floor under it. Without one the destructive branch of consumer
  (2) would be taken on a point estimate whose standard error the version had no
  rule about.
- *Why the point estimate and not a one-sided bound.*
  - Every other judged threshold names its interval side, so the choice is stated.
  - Judging on a one-sided lower bound would raise the effective bar by an amount
    that runs from about 0.8 at the judgment floor to about 0.76 at the largest
    registered pool, the bar being 0.7 + 1.645 · SE and SE falling as the pool
    grows. It rises for every consumer at once, this being one parameter and not
    five; the size of the rise differs.
  - A bound raising the bar uniformly would fire the light branches on sampling
    noise to buy protection the destructive ones already have from the size of
    their pools. The destructive consequences are therefore taken on measured
    disagreement rather than on sampling noise because the pool is large, and not
    because the estimator is a bound.
- *The split's criterion* is stated so that a reader can re-derive the split from
  the five sections rather than take the row's word for it.

**s_base.** Being sized against s_base and being an arm whose width is s_base are
not the same dependency, which is why both are named. The three denominators
differing, a single ratio written for all three would be false of one of them.

**h_min.** Both sides of the (ii) are written because the row's (iv) is a
grid-membership argument every value on that grid satisfies.

**n_core_min.** What the floor secures is §6.1's core-gate distinction on the type
with the smallest core set, and a raise that deletes that type secures it by
removing the case it was written for. A deliverable a floor is placed on is a
deliverable authoring can fail to supply. Without the (iii) naming §4.5-e, a revision
that deletes a task type would reach no branch at all.

### 7.1 Normalization and Weights

**One owner for the rate maps.**

- Stating the multiplication both here and at a definition site would let the two
  drift apart.
- The clamp on H's headroom share lives with the map that needs it, so "two maps,
  owned once" stays true of the one signed view.

**Absolute knots.** A panel percentile is a step function of 1/n_FW, and freezing
it would freeze that noise. The price is B's price: clipping has to be specified,
and it is.

**The view's condition set and not the cell's.** The two sets can part where a cell
runs more than one condition: pass@1 is measured under C0 while a Generation cell
runs C0, C1 and C2, so a mean over the cell's conditions would call for terms the
view never produces.

**A floored unit at its raw value.** Read the other way, a cell scored 0 would be a
point value sitting in a mean of token counts and file counts, which is not a
computable expression.

**The median in the second test.** A "common value" is exact only at zero
dispersion, and is therefore undefined on precisely the cases the second test
decides.

**The second condition.** Without it, excluding a pair on which every framework
scores 0 would make the index stop counting a task nobody can do.

**The conjunction over a pooled view's conditions.**

- A statistic per condition and one exclusion is not a decision until something
  says how they combine.
- Keeping the pair on a split verdict is the same conservative direction the
  interval rule and the floors take, and a view showing dispersion in one
  condition is a view that can vary.
- The asymmetry of the exclusion is what makes the conjunctive reading the right
  one rather than the cautious one. An exclusion removes the cell's runs from D's
  pool in every condition, so a verdict taken on one condition would drop the
  observations of the condition that showed the variance, which is the outcome the
  rule exists to prevent.

**The slice as the test's data.**

- The slice is run by the same frameworks the spec publishes its composition to,
  so a scaffold tuned to lift one suspected pair off its floor lifts it in the
  slice too. With every framework's cell value published, a pair kept alive by one
  outlier is visible as exactly that.
- The pilot data have to be cross-FW. d_min is a standard deviation across
  frameworks, which a single-FW pilot cannot produce and reference implementations
  cannot produce at all, being static artifacts that emit no run.

**A Stage 5 disagreement.** If it reopened the exclusion, "confirm" would be
re-deciding after results, which §0.2-4 forbids and which §9-4's freeze does not by
itself prevent, since that clause bites only after results are *published*.

**The floors before the test.** If the units a floor zeroed entered the variance, a
shared failure would be read as an absent instrument and dropped, which is exactly
what the second condition refuses.

**The two grains of "run".** Defining the untested state on the cell alone would
leave every pair whose view is measured under no condition the slice runs on that
cell carrying no label at all.

**An axis with every view excluded.**

- Using demotion for a version-wide construct failure would impute an axis for
  every framework at its own mean and call that a measurement.
- The case is expected to stay hypothetical: it takes a view no framework can move
  in any cell it is measured in. Leaving it undefined would make "the weight is
  renormalized over the cells that remain" an instruction with no remainder.

**The emptied trap cell.** A trap cell §4.5-c's floor empties is the sharpest form
of what the section permits. The level admits a trap task, the index could author no
gradable one for it, and what the framework loses is a measurement never taken
rather than one that could not vary.

**The weights' freeze at Stage 4.** A freeze at *publication*, which §12 places at
the end of Stage 5 — after the panel results are visible — would leave the axis
weights open at a point §0.2-4 forbids any design decision at, while the view
weights beside them are already fixed a stage earlier.

**Two weight tables.** Reading a group subtotal from one table while quoting a share
from the other would mix the nominal and the marginal weights.

**Measurement cost and weight.** The cost is deliberately not proportional to the
weight. The trap row consumes the share of the run budget §10 registers — the
largest any one row takes — to produce an axis whose weight is among the smaller
ones. What is expensive is *per-stage diagnosis* — knowing whether a framework fails
at noticing, at finding, or at applying — not the scalar. R is a diagnosis-driven
axis whose scored contribution is held modest precisely because R_effective decays
as coverage rises (§5.3); paying diagnostic prices for scoring weight would invert
that.

### 7.2 Published Values

**The size of X.** The distinction between a failure of the instrument and a
failure of the framework is the whole reason the set of axes that can be demoted
is this small.

**The short unit.** What scoring the short unit 0 prevents — a framework raising
the axis by failing its harder cell outright — is acute for K's touch side, which
has two cells.

**One divisor.** Applying 100/(100 − w_P) and then π to a sum already missing both
P and a demoted axis would over-renormalize.

**Imputation.** The choice is made because the alternative — a fixed default —
would score a framework on a number no measurement of it produced.

**Scaling AOI-core's penalties by π_core and not by π.** Under π, a framework with
a high error rate would gain the dilution from having a measurement of its own
fail, which is what the scaling exists to prevent.

**The registered ceiling.** §7.1 and the F_max row both say the published range is
the clamp's guarantee. A guarantee that was really a theorem elsewhere would be
conditional on that theorem's premises surviving every future revision.

**The bound on the pair.** With the inequality between w_I and w_R reversed, an FW
with few applicable norms and most of them trapped exceeds w_I (§7.1 gives the
worked case).

**The rescale and the two renormalizations.**

- The difference between the rescale and the per-FW renormalization §5.3 rejects
  matters. That one would drop R's weight *for a particular framework* and spread
  it over that framework's other axes, counting its coverage once in I and again
  in the redistribution.
- The rescale is the same remedy the spec already applies to
  *measurement*-induced unattainability, where D or L is demoted and the
  composite renormalized (§5.2-D, §5.2-L). Having a remedy for unattainability
  caused by a failed measurement and none for unattainability caused by the
  design would be an internal inconsistency.

**The stamp's fields.**

- A stamp that named only some of the component groups would leave the rest to be
  taken on trust.
- A single per-version demotion set could not express a demotion made for one
  framework. `demoted={…}` being a per-FW field is deliberate rather than an
  oversight.
- Without `excluded@v`, two versions can share every other component and still
  score the same traces differently.

**The scope of the two disposals.** §2.3's calibration annotations are a case of
the second disposal. Written without its scope, the second disposal
is refuted by the enumeration it accompanies: a reader applying "a measured
quantity is not in the stamp at all" as a general law would conclude that two of
the fourteen fields, `demoted={…}` and `excluded@v`, do not belong there. They do.
A rule meant to settle the next such claim by comparison rather than by
rediscovery has to say which claims it settles.

**No field for a registered value.** §6.4 is published with the version, and a row
is a finer and more honest object to condition on than a field that would only
ever mean "some row changed".

### 7.3 P Residual

**Clearing the bar in both wordings.** That a task can fail the verdict on the
spread between its wordings is deliberate. An L1 pool task must clear the bar in
both wordings for "documents remove knowledge deficits" to be a property of the
task rather than of a phrasing.

**The annotation's grain.** A task-level annotation could not say at which
framework a task is retrievability-limited.

**The majority's denominator.** A majority over all measured frameworks would
count a framework whose evidence the same rule has just set aside.

**A task decided on no evidence stays in the pool.** That is conservative for a
rule whose operation is removal.

**A majority taken on the scored panel.** Each framework holds a share of a
decision that then moves what every framework's diagnostic is computed on,
exactly as it would for a non-degeneracy exclusion. The difference is in what
rests on it: no scored value moves on this pool, where `excluded@v`
redistributes weight across every standing. The exposure is therefore bounded by
the diagnostic's own reach rather than by the data source.

**Why the three rules are ordered.** The L1 pool holds two tasks (§4.1), and
unordered the rules collide on the commonest outcome: any event that empties the
pool also triggers the substitute.

**The terminal branch.** Without it, §12's claim that Stage 4 only ever selects an
existing branch would be false here.

**The substitute's pool.**

- The two empty cases are opposite because the operations are opposite. Branch
  (1) removes a task and branch (2) admits one, so each empty case resolves
  toward the smaller claim.
- The excluded tasks are included because excluding them from the substitute as
  well is what would leave it with the empty population the substitute exists to
  avoid.
- The cross-FW majority is carried into branches (2) and (3) because S_C1 is a
  framework-and-task statistic and it decides a version-level, cross-FW-uniform
  object. With no reduction, a panel whose frameworks straddled s_floor on one
  task would leave the pool's membership undefined.
- A tie matches branch (1)'s treatment in the direction that keeps the
  substitute's denominator honest.

**The order of ratio and average.** It is fixed because the two diverge exactly
when the denominators differ.

**The clamp.** It is load-bearing rather than defensive, as the s_floor
exclusion is. §5.2-L explicitly contemplates documents making things worse, and
S_C0 > S_C1 would otherwise put P_L1\* above the scale it claims.

**What counts as an instrument here.**

- First-failed-stage attribution is as much an instrument as any judge, and
  a_uniq as much its threshold.
- A criterion of "a conformance test of something that *produces a scored
  quantity*" would not admit the list. The L1 saturation test would drop out,
  P_L1 being a diagnostic. So would R's stage-attribution test, since per-stage
  merging never changes the chain survival rate or its weight (§5.2-R) and
  a_uniq therefore grades the per-stage diagnostic rather than the scored total.

### 7.4 Three-Way Variance Decomposition

**The trap row's intervals.**

- Tasks that share an anchoring norm have correlated errors (§4.1), which is why
  R's intervals are computed on the distinct anchoring-norm count.
- Where the count is 1, the report says so rather than printing an interval that
  assumes four independent observations.
- Publishing m lets a reader see which intervals rest on how many. A framework at
  m = 1 is reported as interval-not-computable rather than as having a tight one.

**Where a floor imposed a 0.** Such a value is an outcome of a population size
rather than an estimate from a sample. It is not given a zero-width interval,
which a reader would otherwise read as a precise measurement.

### 7.5 Auxiliary Views (Unscored Diagnostics)

**The walk over the declaring sections.** The sweep §0.4 registers for bare
destinations cannot reach the case where no sentence names the row at all. The
sweep and the walk are different operations and neither substitutes for the other:
the sweep finds a destination stated at this section instead of at one of its rows,
and the walk finds a row nothing states a destination to.

**Effective context consumption.** The grain is stated because two other rows carry
adjacent quantities at other grains.

**Trap-row effective weights.**

- Publishing the pairs key 5 settled is what makes the disclosure checkable rather
  than merely stated.
- Publishing the shares lets a reader check how far R's weight has drifted toward
  the levels a given FW's norms happen to admit.

**L diagnostics: AOI(0) beside H.** The pairing lands in this row rather than in the
effective context consumption row, whose quantities are `doc.open` token totals and
which carries none of these. The segment slopes this row publishes are computed from
the same grid values.

**Judged-instrument agreement: the row's name.** The row is named for the judgment
rather than for the classifiers because two of the five are not classifiers.

**exec.test invocations.**

- The row keeps its name because a reader looking for the self-testing figure looks
  for this name, and renaming the row would move every reference that names it.
- The two directions are stated because a row whose heading names one direction
  reads as though the other were a defect. Both quantities are published so that a
  reader comparing two frameworks can see which trade each made.
- A binary `hint.given` share does not separate a panel pointed at entry points from
  one handed corrected versions, hence the break-out by ladder step.
- Publishing three exclusive shares instead of the two break-outs and their union
  would lose the union a reader actually compares across frameworks.
- Both channels are carried because the one-shot window forbids both. The `exec.*`
  share alone would publish half of a prohibition as though it were the whole of it,
  and `exec.test` alone inside that half would leave pre-submission builds, the
  commoner form of verification, outside the figure §3.5 reads.

**Agent steps and unhinted phase.**

- The post-boundary agent steps are disclosed here because §2.3's green boundary
  leaves that stretch uninterruptible and no ladder charge prices it.
- The pilot framework's identifier and the tool-latency distribution are
  published since one framework's tooling is what re-derives the call and token
  ceilings the whole panel runs under and, through §2.3's pair constraint, the
  pacing of every framework's ladder. That is a confound of the same kind this
  row publishes the step distribution for, and one no other row carries the
  identity behind.
- The abort breakdown is published since the wall-clock ceiling is primary and
  the other two are what it buys at a framework's own tool latencies. The same
  registered ceiling ends a slow framework's runs earlier than a fast one's, and
  §10-2's equality of the numbers is not an equality of what they buy (§6.4).
- The step unit counts working-tree reads, so a framework whose scaffold spreads
  code over more files consumes the interval faster and reaches the ladder
  sooner, which costs it in R1 and A. Publishing the step distribution and the
  achieved length of the unhinted phase makes the size of that dependence
  visible.
- The items' numbers are labels, and an insertion appends rather than renumbers,
  because that is what keeps §2.3's and §6.4's references by item number from
  staling.
- Item (1): that no *detection* reaches both criteria is a fact about a point in
  a trace and settles nothing about a run, so the two shares are still not
  exclusive. Each share's denominator is published because the population moves
  with the trap row's cell count and a share resting on a handful of runs is
  otherwise invisible as one.
- Item (2): without the liveness restriction "fired in every run" would be
  unreachable by construction, the version's scored runs including the C0, C1
  and Comprehension runs no value of either trigger fires in.
- Item (4): k is published so that a value settled on a handful of runs is
  visible as one.
- Item (5): whether the value under the bound came from the criterion or from a
  repair is named because the two are different findings about the version.
- Item (6): without this record a version could take the success side of a
  constraint with nothing published to distinguish the result from one the
  criterion reached alone.
- The censored mass is the submission and green rates row's because that row
  holds the cell's other submission-side populations.

**Micro API-error rates.**

- Each version names its own anchoring event because that is what makes "held
  fixed across versions" and §7.6's same-event condition checkable from any two
  versions' own publications.
- Whether each deduction was measured or published as not-measurable is what a
  reader comparing two versions' composites has to see.
- The state is carried and not the label alone, since the names differ in what a
  later panel has to supply before the anchoring can be taken.
- The absent-cell set is what a label on its own could not give a reader. A
  framework withholding in the trap cells alone — the cells §6.2 records as
  running the highest borrowed and invented rates — is visible as having done
  so, rather than reaching the same published deduction as a framework that
  submitted throughout and erred nowhere in them.
- φ does not land here because a row publishing the slope would be a second
  publication site for a registered value, which is what §0.4 forbids a
  consuming section to become.
- That B's records stand in a row named for F's micro rates is stated because
  the name is what a reader searching for them has to go on. The anchoring of a
  slope or a knot pair is an event a reader has to be able to see.

**Threshold-boundary discontinuity.**

- The binding value on the attainable grid is published beside the composite
  pair because that pair alone cannot recover it.
- The three floors are here as well as the guards because a 0 in place of an
  imputation makes the step larger, not smaller, and disclosing only the guards
  would leave the bigger discontinuity unpublished.
- The composite at a full row, beside the one at the framework's own n_lev and
  the pair with and without the row, makes the whole range of the discontinuity
  visible rather than only its endpoints.
- Publishing the gap is what keeps §13-6's disclosure checkable.

**D judge FN / FP rates.**

- The verdict is pooled across the panel because a version-wide demotion needs a
  panel-sized sample. The per-framework rates stand beside it so that a reader
  can see whether one framework's artifacts carried the pooled figure.
- The per-level breakout within Generation is there because Generation L1's
  collapsed solution space (§7.3) makes its pairs the easiest to judge. A
  Generation figure pooling L1 with L2 and L3 would hide the rate on exactly the
  cells D still scores after an L1 exclusion (§7.1).
- The Generation-only rates are what make the gap between the distribution the
  judge is graded on and the one it is used on checkable.
- The removal and replenishment counts are published because the judge is
  validated on the agreeable pairs, and a reader weighs the rates against how
  many pairs that filter removed.

**Effective-weight table.**

- The basis of E is stated because leaving it implicit makes two entries look
  inconsistent.
- The bound is written as e_cap · k · u because it is a product of three things.
  The registered e_cap and the smallest multi-task k are both 2, so an
  expression such as e_cap²·u agrees with the two-task bound by coincidence. At
  an e_cap of 3 it would give 55.17 against a true bound of 36.78.
- F and B stay out of E because folding F_max or B_max into a cell's effective
  weight would price a penalty ceiling as though it were allocated weight.
- A rule written for one fixed multi-task cell would be undefined on the cells
  this norm is most often tested against, §4.1 admitting a two-task trap cell.
- Cells are counted by n_lev and not by n_trap because reading the two symbols
  as one would make every cell count in this row and in §7.6 a count of tasks
  where the aggregation counts levels.
- The breach condition is a conjunction of n_lev and n_trap because that is what
  the arithmetic depends on.
- The held-out tasks are published because the shares alone say a cell shrank
  and not why. From §4.1's matrix and the surviving shares a reader could
  reconstruct neither the difference nor its cause.

**L1 saturation rate.**

- The framework dimension is published because a task-level figure gives the
  outcome of §7.3's majority and not the values it was taken over, so a reader
  could see which tasks left the pool and not why.
- Both variants' rates are published, and not only S_C1⁻, because one variant's
  rate cannot show a spread. A saturation failure carried by one wording —
  paraphrase difficulty rather than knowledge absence — is then visible as one.

**Δ_mix / pull-suppression rate.**

- The realized unhinted-phase length is published so that the window's size is
  visible rather than argued.
- Which arm realized the maximum is published because the disclosures §3.5
  attaches to the comparison apply to different arms. Without the identification
  a reader cannot tell which of them applies to the version in front of them.
- Each state is published as itself, since a reader who cannot tell them apart
  cannot tell an unmeasured framework from an unmeasurable check.
- The pilot framework's identity is published because the choice is
  pre-registered at Stage 2 precisely so that it can be read against the result.
  The record that no pilot value was re-derived stands beside it because it is a
  fact about the same framework slot.
- The closing region and the grid step are published with the zero-bound-only
  state so that a reader can see what the check certifies there.

**Inter-axis correlation.** Publishing the two-sided interval alone would leave
the decision quantity outside the publication set. The lower end of a two-sided
95% interval is a one-sided 97.5% bound, so a reader could not recover the
number the consolidation rule fires on, and a firing would be checkable only on
the index's own arithmetic — the state §7.2 describes for a rule whose
precondition the stamp cannot express.

**Norm coverage profile.**

- The false-positive bound and its n are published as a pair because the form is
  the owned object and the n is what a version supplies to it. A bound published
  without its n cannot be checked against the form.
- The bound is published because the reference implementations are frozen and
  published (§9-4, §2.4), so a route tuned to pass exactly them clears the test
  at a real rate this sample cannot detect. A reader comparing two frameworks'
  coverage is comparing two claims the test bounds only that loosely.
- The breach record asks for the refusal as well as for the re-registered value.
  An item asking only which value was re-registered would be empty on every
  breach it exists to record, a breach being the case where none was.

**Trap coverage and s_R ceiling.**

- This is the diagnostic that makes the gap between silent_share and
  trapped_share visible.
- The per-FW entry on a catalog past n_core_max is what separates a framework
  with nothing left silent, where R_effective is 0 from the definition and the
  floor decides nothing, from one scored on a trap row a cut would have stopped.

**Push bundle gold coverage.**

- The grain is per task and framework because a coverage figure pooled over
  frameworks cannot support the annotation §7.3 reads it for: the gold set is
  shared, while the documentation that has to rank against it is each
  framework's own.
- Without §3.1's separation of procedure from content, the FW dimension of this
  row would return the same value at every framework by construction, and the
  annotation would have nothing to be taken per framework on.

**Non-degeneracy evidence.**

- The cross-FW median and its distance from the top are published because §7.1's
  top-of-scale condition is decided on them. Without them, §11-9's state in
  which the dispersion clears the floor and the median sits far from the ceiling
  could not be reproduced from the published evidence.
- The two further quantities are marked because a column that mixed them
  silently would read as though they were members of the result-dependent class.
- A × the trap cells is published here because a reader comparing an excluded
  trap pair against a result-dependent one needs both figures in one place.
- The realized denominator is published as well as the effective n. A reader
  checking whether the cut was binding on a result-dependent pair would
  otherwise have the count of frameworks and not the sample any of them rests
  on.
- How much sample each decision rests on is published rather than implied
  because the exclusion redistributes weight across every framework's standing.
- The shortfall record gives the sample each check was run at, and not one it
  was resolved at, because the branch fires exactly where the allocation is
  known not to resolve the check.
- The mode-freeze record lands here because the row already carries the
  effective n behind each decision, and the removal is the largest single move
  the panel size can take.

**Unpriced scaffold prose.**

- The two figures are separated because a single summed figure lets neither
  consumer be checked: a reader could not tell a framework with an empty
  build-consumed class from one whose class carried the whole figure.
- Publishing the volume is what keeps the route visible rather than merely
  admitted.

**Localization over-count.**

- The number of injections localized per touched file makes a rate resting on a
  few heavily-edited files visible as one.
- The formatting-only share is not "the formatter over-count". A print-width
  change is the commonest thing a save-time formatter does, and the
  line-terminator limb of the predicate keeps it out of the class.
- The rescued hunks are published as two shares because the zero reading belongs
  to the first alone. Attached to the sum of the two it would be false, the
  terminator side keeping that sum from ever being zero.
- Both ends of the residue's reading are registered, since a bound carrying
  neither is one a reader cannot tell an informative version from a saturated
  one by. The upper end is exactly the version in which the meaning of that
  share is most in doubt.
- The error observation rate is stratified by outcome so that the pair shows
  where the view's information actually sits.

**Catalog reproduction failures.**

- A version in which the count is large is one whose R rests on a measurement
  domain fixed later than it should have been.
- The challenger's identity is published because §9-6 registers that publication
  as the bound on an incentive one framework has to challenge another's
  scaffold, and an incentive bound with no published destination is not a bound.

**Shipped-test edits.**

- Manifest edits are reported apart because that is what makes the manifest's
  immovability checkable rather than asserted.
- The volume of created test files the discovery rules do not reach is the one
  quantity a reader needs to tell "new tests are not charged" from "new tests
  the manifest happens to find are not charged".
- Charging on an unresolved edge is the strict direction against the laundering
  route. The edge is published because that is the one reinstatement a reader
  cannot reconstruct from the import graph alone.

**K knot inputs.**

- The re-derivation record is what a reader cannot infer from the exclusion
  count alone, since a knot can be re-derived on a thin slice or not re-derived
  at all, and the two are different facts. Without the knot's name the two
  knots' states are indistinguishable in the one place they are published.
- The exclusion count is the one a reader needs most, since a knot set from a
  slice that lost half its units to the floor is a version-wide constant resting
  on a sample the published knot does not show.

**Contamination gap.** The gap is taken per task because Generation L1 holds two
tasks and a cell rate is not any one of them.

**Gate evidence.**

- The population's cell count is published because §6.1's containment arguments
  are arguments about the fraction the cell-weighted share is. A reader checking
  a share against a denominator read off §4.1's matrix would be checking it
  against a count no version is obliged to have.
- The checkpoints with an undecided hunk are counted so that the residue the
  affirmative form of §2.2's test leaves is visible rather than silent.
- The share of runs holding no evidential checkpoint is the population §2.2's
  restriction moved, and the one a reader needs to tell a run that produced
  nothing from one that produced something that failed.
- The runs a harness fault stopped have their own figure because, folded into
  the rest of the share, a fault would read as a run choosing to produce
  nothing, which is the reading the split exists to keep apart from being
  stopped.
- The non-blank line-sequence limb's share stands beside the quoted-region one
  because joining or splitting non-blank lines is the cheapest re-wrap route on
  the evidential side, and §2.2's "disclosed rather than priced" then covers
  both causes and not one.

### 7.6 Comparability Declaration

**The off-corpus green trap runs as a share.** A bare count would be read across
rows that differ in width between frameworks.

**A's trap-row share is a share of cells and not of tasks.** A range written
against n_trap, which counts tasks, would not describe it: four trap tasks at two
levels give two cells and a share of two in eleven.

**The F and B bullet where the version has no deduction.** A reader given neither
the across-versions condition on the label nor what to write in its place would
have a bullet requiring figures for a deduction the version declined to measure.

**The scope of the claim on non-submission.** The charges §2.2 keeps in the other
denominators are proportional, and the claim written without its scope would
contradict them.

**The gate condition is per gate.** With a ground quantified over every gate, a
framework whose boot gate is not-applicable while its core gate was measured and
passed would be said to have passed none, which §6.1 refutes in the words that
make a cap a per-gate quantity.

**The range of the overstatement.** Fivefold and twentyfold are both taken at
|applicable| = n_core_max and differ only in m, so they are two points of one
section rather than the ends of the range.

**The slice composition beside `excluded@v`.** §13-10 records the slice extension
that makes the two diverge, so the case is not hypothetical.

**A condition per quantity, and not a list of "absolutely defined primary
views".** Such a list would make its members comparable as long as their
definitions and `excluded@v` were unchanged. Every one of them carries a further
condition on a registered value or a stamp field, so the head of the list would be
false of every member it had. No membership test closes that:

- *The primary view of an axis* rests on a term no section of this document
  decides. §5.1's `Views` column carries more than one entry on the L, V, K, T and
  A rows. Under a strict reading of the definite article every member belonging to
  an axis with more than one view leaves, which takes Steps to Green, the error
  observation rate and the regression rate out together. Under a reading off
  §5.1's column every view the non-degeneracy exclusion bullet aggregates over
  cells enters.
- *Read on an absolute scale the version fixes rather than against the panel* is
  true of every view in the document, §5.2-P stating that pass@1 is expressed in
  points on 0–100 like every other view (§7.1). The only things read against a
  panel are the two deductions' anchorings, which are not views.
- K, T's version-mixing rate and, among the six readings, K's touch side would
  satisfy both limbs, and so would pass@1, A's zero-intervention completion rate,
  I_coverage and the R per-stage rates. Only the gates would fall, on not being
  axis views at all.

The per-quantity conditions carry the whole of the bullet's content and a list
would carry none of it.

**The conditions on n_T, n_K and n_D.**

- A reader revising n_T has to reach the condition of each view it floors, so the
  two are stated beside each other.
- §7.2 binds n_K, n_T and n_D under one rule. Closing a class one member at a time
  is what leaves a member's condition unwritten.

**pass@1's clause.** A quantity absent from every condition stated here would be
in a state indistinguishable from having been overlooked.

**Every field of the stamp but the date.** A rule quoting a subset could not be
applied mechanically from the stamp, which is what the stamp is for.

### 8.1 Ranks

**Why attainability is stated.** A rank table whose Closed-loop band no framework
could enter would be a claim the index cannot honor. That is why the conditions
are stated and not left to a reader. What reaching 100 requires is not a generic
best case.

**Why AOI-core's ceiling is spelt out.** It is attained with one of the nine
axes carrying a value the design assigns rather than measures. That is exactly
the property the section states about the top of the scale, and the reason it is
stated. The consequence for AOI-total is worth naming, because its Closed-loop
band is reachable only on a demoted composite.

**Half-open bands.** Composite values are continuous: the pair is rescaled by
(w_I + w_R)/w_I, demotion multiplies by π, and F is a continuous function of a
rate. Bands written as integer ranges would leave a value such as 89.5 in no
band at all.

**Registered boundaries.** An unregistered boundary is one a revision can move
without any row noticing. Reporting an unreachable band as empty avoids
publishing a table whose Closed-loop band nothing can reach.

**A capped composite's band.** The number and the meaning disagree by
construction, which is why the section states the case. The alternative, a band
per gate, was rejected because it would put a categorical outcome on a continuous
scale and make the ranking's ordering depend on which of two incomparable things
happened.

### 8.2 Report Composition

**(4): the annotations.** A bar drawn at the floor configuration without them
states a rate the version did not have the sample for.

**(5): why no panel-relative reading.** "The axis whose weighted shortfall from
the panel's best is largest" is not the reading taken. No item of this report
holds another framework's axis values, so a panel-relative reading states a fact
the items cannot re-derive, and "weighted" names neither §7.1's nominal weight nor
the effective weight §7.2's renormalization leaves.

**(7): why the item is here.** A report composed of items (1) to (6) satisfies
nowhere the obligations of the sections that say "reports state". An obligation
whose destination is unspecified is the defect §0.4's checklists exist to catch,
applied to the presentation layer rather than to a quantity.

**(7): every gate that fired.** A reading that named the capping gate alone would
leave the firings that do not bind in no item of this report.

**(7): why the entry on |silent| does not ask which cause.** The reason is
§5.3's rather than this section's. That section registers the floor as disposing
only where the silent set is empty, and an empty silent set is an empty trapped
set, so a floor disposal is always an m = 0 disposal. The implication runs one way
only: m = 0 is reachable with silence the index could not trap, where the floor
does not fire at all, so the causes do come apart. Asking which of them fired
would be answered by a quantity this item already carries.

## 9. Contamination and Gaming Countermeasures

**§9-3: what the gap is read against.**

- A cell rate over the (cell × condition) unit would leave the quantity undefined
  on the cell this test most needs it for, Generation L1.
- The spread across paraphrase variants is the yardstick because a paraphrase
  changes wording and a held-out variant changes what a memorised answer would
  hit.
- §4.5-e's equal-rate acceptance condition on Comprehension vocabularies exists
  so that this gap means contamination rather than a harder held-out key.

**§9-3: why the rotation runs one way.** §9-1's rotation and the publication
history of the keys are compatible only under a condition neither rule states.

- This test reads the held-out side as the side a memorised answer cannot hit. On
  a variant that was public at an earlier version it would be reading a side
  whose key is in the open.
- "Rotated per version", on its own, reads as a swap between two standing
  variants. Read so, the second version's held-out side would carry a key the
  first version published, and this test would be reading for a memorised answer
  on the one side whose answers are in the open.

**§9-4: the request configuration.** It is sent with every API request because a
server change would move a server default under an unchanged stamp.

**§9-4: the run allocation.** Were it not listed, the constants read by those
rows of §6.4 whose (iv) reads the allocation would be free to move inside a
version whose `registry@v` had not changed.

**§9-4: the violation examples and the answer keys.** They are named because this
clause is the only list of what is frozen and two sections read them out of it.
§5.2-I freezes its conformance sample "with the catalog (§9-4)", and its
published order is what selects that sample. §2.4 publishes Comprehension answer
keys on the rule that everything this clause freezes is published except what it
marks withheld. Each would otherwise rest on a membership this clause did not
grant.

**§9-4: the authored surplus.** If the item stopped at the N_ex, then on a version
where §5.2-I's repair route fires the conformance sample would hold an example
neither frozen nor published, and the offline route §2.4 says an outsider can
re-run would be one the outsider has no example set for.

**§9-6: why the build check is not part of the acceptance condition.** Requiring
it would close the route against exactly the files it is written for. A file the
build consumes fails that check by construction, so "the toolchain consumes it"
would be both the reason for the code classification and the bar for challenging
it.

**§9-6: why the adjudicator is named.** A challenge route with no named
adjudicator would return the same discretion through the back door.

## 10. Experimental Protocol

**The task as the unit (§10-1).** On a trap row placing two norms at one level, a
per-cell reading halves the trap block, and with it s_trap's registered total,
T_max's flatness argument, n_min's delivery, σ_pull's closing regions and §10's
columns at once.

**The carve-out (§10-1).** At 10 seeds per variant even a perfect variant bounds
below θ_sat, which is a check no framework could pass.

**The excluded cell (§10-1).** Without the bound that keeps the floor, reducing
the allocation would delete runs a gate still reads.

**The C-mix fallback's allocation (§10-1).** It is registered in §10-1 rather than
left to the branch that fires it, since a fallback with no allocation is a
commitment with no cost.

**No predicate for the senders (§10-1).** Separate predicates for one set, with
nothing registering that their extensions agree, can differ: a row whose (iv)
reads the allocation without stating a share falls out of the narrowest of them.

**The under-resolving record (§10-1).** A version-level record saying only that
some check was under-resolved is one no reader can weigh against the value it
produced.

**run_limit (§10-2).** It is named because a ceiling that differed between
frameworks would decide `aborted` differently for each.

**The scope of the C1 convention.** Counting the two push points separately
doubles a condition rather than a task, and reading it over the whole matrix
returns a combination count half again the one the cost estimate is built on.

**Both allocations.** Both are given because quoting only the floor understates
the recommended configuration by more than a third.

**The trap row's share.** At either allocation it is the price of the axis the index claims
as most novel.

**Stage 4's two costs.**

- The reason the checks do not fit inside a single-FW pilot is arithmetic rather
  than ambition.
- A total over the two additions would be a mixed-unit total, adding a panel-wide
  figure to a per-point one. That is the one arithmetic error a checklist
  organised by what moves a figure cannot catch, both addends being correct and
  moved by the same revision.

**One paraphrase variant for the C-mix fallback.** A second paraphrase variant
would double its cost and is not taken, Δ_mix being an arm-to-arm rate
comparison rather than a robustness view.

## 11. Pre-Registered Checks (Former Open Issues)

**What closing certifies (§11-5).** A certificate reading "at most σ_pull of
retrieval" over every closing version would be false of every state but the
ordinary closure.

**The pilot slot (§11-5).**

- Constraining the pilot on n_trap would select the framework this check is run
  against. "Not constrained by n_trap" is not the same as "unconstrained", so what
  does select the slot is registered rather than left open.
- Leaving the pilot unnamed would put the one framework this version-level check is
  decided on outside the pre-registration §0.2-4 requires of everything else the
  check reads.
- Naming the reserve at Stage 2 is what keeps the substitution from being a choice
  made after a result.

**The record of an unmeasurable slot (§11-5).** Recording that the pilot slot itself
was unmeasurable is what makes the per-parameter records readable as consequences of
one cause rather than as three coincidences.

**The side of each bound (§11-8).**

- "CI lower bound" without a side leaves the effective threshold undetermined, while
  the registry row's sizing arithmetic holds only one-sided.
- Under the lower-bound antecedent the negative limb would be unreachable, ρ_red
  being positive.

**The ground against PCA (§11-8).** Rank falls short only at n_panel ≤ 9, and the
registered panel is one point above that.

**The fallback's branch (§11-9).** A fallback readable as "restore the pair after
seeing the panel" would be the re-decision §0.2-4 forbids.

## 12. Roadmap

**Stage 2: the choices made with the panel.** Their pre-registration depends on
their being made in the stage that owns the ordering.

**Stage 4(a): one registered model.** The rows part (a) resolves read properties
of a model, among them the tokens run_limit counts and the steps N_idle reads.

**Stage 4(a): the repairs.** A repair firing where a re-check failed would read
as a repair firing on its own failure.

**Stage 4(a′): apart from (a).** Listed under (a), these checks would invite
exactly the reading §5.2-D corrects — a version-wide demotion decided on one
framework's pairs. Separating them keeps the heading a statement about the sample
rather than only about the clock.

**Stage 4(b): why the slice exists.** d_min is a cross-FW standard deviation and
a single-FW pilot cannot produce one.

**Stage 4(b): the C0 arm.** It is not decoration. What a C2-only slice could not
compute is D's statistic on C0 for the pair the test was written for, and not the
quantity whose dispersion decides the exclusion.

**Stage 4(b): settling, checking and freezing.** One word carrying all three
would let a value fixed now stand in a list of this stage's products, and a reader
checking whether a weight is a slice output against this clause would get the
answer the §6.4 row denies.

**Stage 5: the panel size.** The §6.4 rows §0.4's registry-value entry for it
enumerates are functions of it.

## 13. Open Questions (Living)

**Why item 5 is disclosed.** It is the substantive claim the pair encodes, and a
reader doing the arithmetic will find it.

**Item 7: why a third class and not the code class.** Sending a documentation file the build turns out to need to the
code class instead would make the removal set shrink monotonically toward empty
and would lose §3.1's closure of the third channel without anything recording it.

## Appendix A — Design Decisions Not Taken

Recorded because reviewers reliably ask for them; each was considered and
rejected.

- **A Correctness axis.** Correctness is an outcome, not a failure mechanism. It
  already enters the design twice: as the observation lens of every axis (the
  green condition in V, K, and D) and as the catastrophe gates (§6.1). A separate
  axis would double-count success and hide which mechanism failed.
- **Entropy-scored D.** Raw dispersion cannot distinguish convergence on the
  canonical solution from inability to deviate; D scores conditional attraction
  instead (§5.2-D), and entropy survives only as a diagnostic.
- **External popularity instruments.** Star and download counts are weak,
  gameable proxies; the index instruments popularity behaviorally as P_L1, with
  its own conformance test (§7.3).
- **Process-forward weighting.** Weighting discovery and first-pass
  implementation above convergence would contradict the premise that agentic
  loops make convergence speed dominant (§7.1); the convergence group therefore
  carries the largest weight.

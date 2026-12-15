# AOI 0.9 — design rationale (not normative)

This file holds the reasons `docs/AOI-spec-0.9.md` gives for its rules. They were
moved out of the normative text, in 0.9's own words as far as a reason can stand
apart from its rule, when `docs/AOI-spec-0.9-consolidated.md` was made (step 1 of
`docs/AOI-spec-1.0-draft.md`, audit §276). Each reason sits under the heading of
the section it belongs to. A section with no entry here either gives no reason
beyond its rules or has not been consolidated yet, in which case its reasons are
still in the consolidated text.

**Nothing in this file is normative.** A reason never adds to, narrows or
overrides a rule. Where a sentence here seems to state one, the consolidated text
decides, and behind it `docs/AOI-spec-0.9.md`. A reason that another section
cites by name is not here; it stays in the consolidated text. This file carries
no revision history. The consolidated text carries none in the sections already
consolidated; the sections not yet consolidated are 0.9's verbatim.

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

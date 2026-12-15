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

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

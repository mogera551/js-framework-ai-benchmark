# What 0.9's own Stage 4 found — the carry-forward record

**Opened 2026-11-23 (audit §241). 0.9 is adopted and canonical (audit §236).**

**Closed 2026-12-17, when 1.0 was adopted (audit §287).** What is open goes on in
`docs/AOI-spec-1.0-carry-forward.md`, under the same numbers. This file keeps the evidence
and is not added to. The instruments' list at its end is carried there whole.

This file records what 0.9's own Stage 4 found after adoption, as evidence the
next version starts from. Nothing here amends 0.9: **an adopted edition is not
edited on results its own pilot produced**, which is the rule
`docs/AOI-spec-0.8-carry-forward.md` states for 0.8 and applies here unchanged.
Every verdict 0.9's Stage 4 reached stands under 0.9's text as it is.

What 0.9 carried at drafting time is not restated: holes #15 and #16 are in
`docs/AOI-spec-0.9-draft.md` under "Carried to the next version", with the map
for the next attempt, and the holes and items 0.9 did not open are under "Not
opened" in the same file. Item 4 below adds 0.9's Stage 4 evidence to hole #16
without restating it.

An item leaves this file when a version's body carries it. An item a version
declines is recorded here as declined, with the reason, rather than deleted.

---

## 1. Hole #25 — C-mix's document set has a ceiling and no floor

**Found 2026-11-19 at p25 (audit §240); registered as a hole by the user on
2026-11-23 (audit §241).**

§3.5's normative sentence asks for "a generic entry-point document set
truncated to τ_mix (registry §6.4), machine-verified to contain none of the
trap-target norms, frozen and published per version". It bounds the set from
above and says nothing about how much of τ_mix the set fills. §3.5's
motivating sentence describes the regime C-mix is for: "Real agent setups
typically combine a few thousand tokens of standing push (entry-point files,
project instructions) with pull. C-mix quantifies the distance between C2 and
that regime".

The set Stage 3 froze (`corpus/c-mix.json`, five documents) is **324 tokens**
on the harness's tokenizer, 4% of τ_mix = 8,000. The harness takes it whole
document by whole document up to τ_mix, so nothing is truncated and the
truncation clause never acts. The ledger shows what reached the model, as
prompt tokens per API call (input + cache read + cache write, over calls, on
the API's tokenizer), on p25's Generation arms:

| Arm | calls / run | prompt / call |
|---|---|---|
| C2 | 3.29 | about 3,520 |
| C-mix | 3.33 | about 4,100 |
| C1 at τ 8,000 | 3.40 | about 15,370 |

C-mix sat about 600 tokens above C2, where C1 sat about 11,900 above it. **What
0.9's Δ_mix measured is the distance between C2 and C2 plus 324 tokens of
standing push**, not the distance to the regime the motivating sentence names.
The verdict stands — Δ_mix = 0 points, inside ε_mix under Wald and Newcombe
alike (`corpus/c-mix-check-0.9.json`) — and the instrument is as §3.5 writes
it; the hole is in what the text asks of the set.

What a version taking it up decides — a map, not a proposed text:

- **A floor, or a construction rule, for the set.** Either a minimum share of
  τ_mix the frozen set must reach, or a Stage 3 procedure that produces a set of
  the size the motivating sentence describes. Either one makes the truncation
  clause operative, and then the harness's whole-document rule (the procedure
  §3.1 applies to the C1 bundle) decides where the set is cut, so the
  concatenation order the file declares starts to matter.
- **Or narrow the motivating sentence** to the regime the set does reach.
- **The contamination check scales with the text.** "None of the trap-target
  norms of any framework" is checked against the union of the panel's targets
  and re-run after Stage 4 entry's re-selection (`tools/check-c-mix.mjs`); a
  set about twenty times larger is that much more text in which a norm can
  occur.
- **Who writes it.** The set is meant to be "the kind of standing context a team
  writes for its own repository" (`corpus/c-mix.json`'s own reason for not
  drawing on the corpus); this repository has one author, which is the
  constraint 0.8's Stage 4 record (`corpus/stage-4-0.8.json`) names for the
  classifier and blinded double-judgment tests.
- **What a re-run costs.** Only the C-mix arm reads the set. p25's comparison
  arms (C1 at 8,000 and C2 on the Generation tasks, C2 on the Trap tasks) do not,
  so a re-taken check needs a new C-mix arm (80 runs at four Generation and four
  Trap tasks) and the comparison arms only where the version, the model or the
  harness's request configuration moved.

---

## 2. The C2 firing rate at slice_model is far under the planning assumption the pull-suppression check is sized at

**Found 2026-11-19 at p25 (audit §240).**

The σ_pull row sizes the pull-suppression bound at the s_trap row's first
planning assumption, p₁ = 0.4, and states that at p₁ = 0.2 the closing region at
a full row is empty, "so a pilot whose trap rows fire well under the first
planning assumption … cannot close this check whatever it observes".

At slice_model (`claude-opus-5-5`), retrieval.query inside the opening N_idle =
10 invocations on the selected Trap tasks under C2:

| Pilot | Runs | Fired |
|---|---|---|
| p21 (0.8's knobs) | 8 | 0 |
| p25 (0.9's values, s_trap 15) | 60 | 1 (t-shout-box, seed 14) |

The realized p₁ is 1/60 at p25. The arm had a denominator, so at the end of the
arm §3.5's order recorded **not-closable**, the closing region at p₁ = 1/60
being empty, and the version closed on Δ_mix alone. At this model, firing
depends on the cell: on the Generation tasks under C2, t-saved-notes at v2
searched in 5 of 10 runs and at v1 in none, and the 68 clean-pull runs of p20,
p21, p23 and p24 searched in none.

This is the same kind of evidence as 0.8's carry-forward item 5 (u₀ and v₀):
a planning assumption set before any run at the version's model, which the
model's own runs sit far from. A version that takes up item 5 should take this
one with it, since p₁ sizes both the s_trap row and the σ_pull bound.

---

## 3. Hole #14 bore on 0.9's Stage 4 once — p21 and p22 read for 0.9 by argument

**Decided by the user on 2026-11-23 (audit §241).**

Hole #14 (a stand-in state for every row that reads pilot runs) was not opened
at 0.9. §2.3's stand-in branch covers the knob rows; θ_sat's row and §5.2-R's
observation-count criterion have no stand-in state. p21 (the trap arm, 8 runs)
and p22 (L1 saturation, 100 runs) ran at slice_model under 0.8's knobs (N_idle
30, token ceiling 2,000,000), and their read-outs are `corpus/r-observations-0.9.json`
and `corpus/saturation-0.9.json` (audit §229). The two values that differ
from 0.9's acted on no run:

| | p21 | p22 |
|---|---|---|
| Conditions | C2 (Trap) | C0, C1 |
| Most invocations in a run | 5 | 6 |
| Hints | 0 | 0 (the ladder does not fire under C0 or C1) |
| Most tokens in a run | 13,556 | 204,189 |

No run reached N_idle = 10 invocations without a submission, and none came
within a factor of four of 920,100 tokens. The user decided to read both as
0.9's on that ground, rather than re-run 108 runs (about $10) whose outcome the
argument already fixes. The traces still stamp 0.8's knobs.

For hole #14's next attempt, this is a candidate for what the stand-in state
says: **a run at other values is admissible to a row where none of the
differing values could have acted on it**, and which values can act is a
property of the row and the run — N_idle acts only where the ladder is live
and a run went that many invocations unsubmitted; a ceiling acts only where a
run reached it.

---

## 4. Hole #16 at 0.9's own Stage 4 (evidence for the draft's carried item)

**p24, 2026-11-18 (audit §238); the reading was decided by the user on
2026-11-19 (audit §239).**

At 0.9's registered values, p24's p90 is 1,499.8 tokens per invocation and the
wall-clock buys 761 invocations at the p90 latency (4.73 s).

- Reading A, "that call ceiling" as the call-ceiling candidate: 761 × 1,499.8
  = **1,141,348**, above 920,100. No converging run was truncated, so (iv)
  raises nothing and **920,100 stands**. This is the reading the user chose.
- Reading B, the registered call ceiling: 600 × 1,499.8 = **899,880**, below
  920,100 — a lowering inside 0.9 that would turn p24 itself into a stand-in run
  against the new value, which is hole #15's paradox.

`tools/measure-run-limit.mjs` publishes both (`from_p90` is reading B,
`at_the_candidate_call_ceiling` is reading A, `corpus/run-limit-0.9-stage4.json`);
the instrument does not choose, and the record that applies it says which
reading it used.

---

## 5. A K knot whose slice median is zero forms no scale, and the (iii) branch covers no median, not a zero one

**Found 2026-11-23 at p26, part (b) (audit §242); read for 0.9 by the user's
decision the same day (audit §243).**

The `doc.open` token knots row sets x_floor at 0 and x_cap at "twice the pilot
slice's cross-FW median over the K context cells". Its (iii) names §12 Stage
4(b)'s branch for the state "where the slice supplies no median". At
slice_model, p26's 400 runs opened a document twice, both in one run
(t-tally-board, angular, C2, v2, seed 5), which is a Generation L1 run and
outside the K context cells. Every framework × cell unit of the four K context
cells therefore has a median of 0 tokens, the pooled median is 0, and twice it
is 0 = x_floor: §7.1's bounded-linear map has no scale. A median was supplied,
so the branch the row names does not fire on its words, and no text covers the
state.

How 0.9 read it (audit §243): under the (iii) branch, the provisional 0 / 20,000
standing and the knot recorded as not re-derived. On that scale every framework
scores 100 on all four K context cells, the non-degeneracy test excludes all
four pairs, and the family the exclusion set leaves for §7.5's K knot inputs
row is empty (`corpus/slice-0.9.json`). The touch knot re-derived normally
(pooled median 2 touched files, 1 / 4).

What a version taking it up decides — a map, not a proposed text:

- **The branch for a median that forms no scale** (x_cap ≤ x_floor): the (iii)
  disposal 0.9 read into it, a floor on x_cap, or a state of its own. The
  touched-file knots row has the same exposure in principle — a pooled median
  of one file gives x_cap 2 against x_floor 1, a scale of one step — though not
  the degenerate case, since x_floor is 1 there.
- **Whether the view measures anything at the version's model.** The search
  tool returns document IDs, and a document reaches the context only when the
  agent opens it; at slice_model it almost never did. A K context view at zero
  for every framework is the scale's own best and discriminates nothing, which
  is the same evidence as item 2's firing rate, read from the context side.
  The two should be taken up together.

---

## 6. κ_R's state is a measured agreement below the threshold, and no agreement was measured

**Found 2026-12-01, when 0.9's Stage 4 was checked item by item (audit §249);
read for 0.9 by the user's decision the same day (audit §250).**

The κ_R row writes its (iii) as "The state is a measured agreement below this
threshold", and names five procedures that consume it, each owning its branch
for that state: (1) §5.2-R's R4/R5 judgments, (2) §5.2-I's runtime-diagnosis
route, (3) §4.5-d's out-of-class pairs, (4) §6.2's borrowed / invented
classifier, (5) §5.2-T's version-mixing classifier.

At 0.9 no agreement was measured for any of them. The procedure needs two
independent judges blinded to each other, and one author cannot supply them —
the ground 0.7's Stage 4 record gave, and 0.8's kept. §6.2's classifier and
§5.2-T's are not carried at all. Those records said the tests could not run and
stopped there; which branch each consumer then takes was first written at
audit §249.

The text covers the unmeasured case for one consumer only. §4.5-d: "Below κ_R
the version has no validated out-of-class class", and every pool task with a
pair set registers that branch as the one that applies, so D is demoted for
every framework. For the other four the text has the branch for a measured
shortfall and nothing for no measurement.

How 0.9 read it (audit §250): an agreement that was not measured is not an
agreement at or above κ_R, the reading §4.5-d registers for (3). Each consumer
takes its below-threshold branch:

| Consumer | Branch | What it does at 0.9 |
|---|---|---|
| (1) R4/R5 | §5.2-R: a version missing the agreement criterion drops straight to the floor without walking the merge order, and records that criterion's own shortfall | **R's stage configuration is {R1, R2–5}** |
| (2) runtime route | §5.2-I: unsettled, every norm falls to the static route alone | nothing moves: no route of either kind passes for any pair (0 of 120), every norm is silent on every framework |
| (3) out-of-class | §4.5-d | D demoted for every framework (registered in the manifests) |
| (4) F's classifier | §6.2: a class below κ_R is a diagnostic only and contributes 0 to the deduction | F's deduction is 0 |
| (5) T's classifier | §5.2-T: unsettled, T scored from the migration success rate alone, annotated in §7.5's judged-instrument agreement row | **T is the migration success rate** |

(1) and (5) change what is scored. (1) is the heavier: at slice_model the trap
row ran unaided and green at the first submission (p21: u = v = 1, every stage
clearing the observation-count criterion at the registered s_trap), so the
counts would have supported every stage, and the floor gives up the R2–R5
distinction on the ground of a criterion one author cannot measure.

What a version taking it up decides — a map, not a proposed text:

- **Whether the unmeasured state is the below-threshold state by definition**,
  or a state of its own. One sentence in the κ_R row's (iii) would settle it
  and reach all five consumers at once, where 0.9 reached four of them by
  analogy with the fifth.
- **Whether one author can field the agreement at all.** Each procedure needs a
  second judgment independent of the first. If a version admits an instrument
  as the second judge (a second classifier, a model judging blind), that is a
  change to what "blinded double judgment" means, and the judge would carry a
  conformance test of its own.
- **Whether the agreement criterion should send R to the floor.** The floor
  exists for stages too thin to rate; the agreement criterion is about whether
  R4 and R5 are judged reliably, which bears on those two stages and not on R2
  and R3. A version could scope the drop to the stages the criterion is about.
- **Which records carry the branches.** §7.5's judged-instrument agreement row
  is where the measured κ and the state go; with no κ measured, the row carries
  the five states and the branch each took, and the version stamp carries D's
  demotion (§7.2).

---

## 7. §4.4's removal at a file boundary has no encoding in the injection record format

**Found 2026-12-02, when V's error observation rate was given its input (audit
§255).**

§4.4 registers an injection that removed code as "the pair of surviving lines
it was removed from between", localized by a hunk inserting between them. A
removal at a file boundary is registered differently: the span is "the
surviving line on the side that does [exist] together with the file boundary
itself", and "a hunk inserting at the head of the file localizes a removal from
the head, and one inserting at the foot localizes a removal from the foot".

`schema/aoi-injections-0.6.schema.json` records a span as `line_start` and
`line_end`, both at least 1, and nothing else. A removal inside a file fits
that format. Its span is the two surviving lines, and an insertion between them
falls inside a two-line span, so the general intersection rule decides it
(`tools/lib/localize.mjs`).

A removal at a file boundary does not fit. A record spanning line 1 alone
cannot say which of two kinds it is:

- a removal from the head, which an insertion at the head localizes;
- a line planted at line 1, which an insertion at the head does not localize,
  because it is upstream ("an insertion upstream of the span is its own hunk
  whose starting-repository side is the insertion point, and it intersects no
  span below it").

Whichever reading is applied to every record, the predicate is wrong for the
other kind. The second kind exists at 0.9. t-repair-todo's i-02 is an import
planted at line 1 of `src/lib/todo.ts`. Under the boundary reading, an agent
that adds an import at the top of that file would localize it. No 0.9 record
is a removal: all eight are single-line edits. So the predicate applies the
general rule, and the boundary clause decides nothing at 0.9.

What a version taking it up decides — a map, not a proposed text:

- **A marker in the record format**, such as a field naming the side of a
  removal (head, foot or between). The predicate could then apply §4.4's clause
  exactly where a record says the injection removed code. The records are
  frozen with the tasks (§4.5, §9-4), so the marker moves the format's version.
- **Or a rule that needs no marker.** A boundary removal could be registered by
  a span that reaches a sentinel line: line 0 for the head, or the file's line
  count plus one for the foot. The current schema forbids both, since its lines
  start at 1.

---

## 8. Two trace deviations that scoring corrects: Comprehension's boot gate, and the harness's own build named as an agent event

**Found 2026-12-03, by the check of scoring's inputs that followed audit §255.
Both are the harness's deviations from the text, and neither loses anything: the
text's rule decides both, and scoring applies it. They are recorded here because
a version that moves the harness should move them, and because a reader of the
traces needs to know the fields are not what §6.1 says they are.**

**Comprehension carries no boot gate, and the harness records one.** §6.1 says:
"Comprehension runs carry no boot gate … `gates.boot` is recorded as
not-applicable and those runs leave the boot gate's population … Their
checkpoints carry `build_ok` as not-applicable for the same reason … Of those two
only the submission is evidential." `schema/aoi-trace-0.7.schema.json` allows
`not_applicable` in both fields. The harness writes booleans everywhere, and it
builds and grades the tree at run end whatever the type, so a Comprehension run's
recorded `gates.core` reads the core suite's verdict on the reference tree it was
handed. All 100 Comprehension runs of p26 record `build_ok` true and
`core_passed_any` true at run end; a run that never submitted would too, where
the text has it take the starting tree's constant, which for this type is a core
set with nothing to grade, and fail. Scoring leaves the Comprehension cells out
of the boot population, and reads their `gates.core` from the submission's
`exec.accept.core` alone.

**The harness's build is emitted as `exec.build`, the agent's event type.** §2.2's
event table gives the agent as emitter of `exec.build` and `exec.test`, and its
prose says the harness's build is its own and "the agent's `exec.build` events are
diagnostics beside it and decide nothing". The harness pushes an `exec.build`
after every snapshot for its own build. The agent's tools are `read_file`,
`write_files`, `submit`, `submit_answer`, `search_docs` and `open_doc`, so it can
emit neither type, and every `exec.build` in a 0.9 trace is the harness's. Scoring
must not count them as the agent's: §7.5's pre-submission agent-emitted `exec.*`
share is zero by construction at 0.9, and not a measurement.

What a version taking it up decides:

- the harness writes `not_applicable` for a Comprehension run's `build_ok` and
  `gates.boot` and marks only its submission evidential, which §6.1 already
  states;
- its own build gets an event type of its own, or none, since the checkpoint
  entries already carry the build verdict. Either is a schema change.

## 9. Two readings §259's fix leaves open: an angular component that relies on zone, and a hydration task's page module

**Found 2026-12-07, in the fix audit §259 records. Both are readings a starting
repository leaves open and a core set does not accept; neither bore on a scored
run at 0.9, and a version taking them up decides how the core set accepts them.**

**Angular's core mounts run zoneless, and the scaffold's application runs on
zone.js.** Every angular mount configures `provideZonelessChangeDetection()`; the
frozen scaffold's `src/app/app.config.ts` configures
`provideZoneChangeDetection({ eventCoalescing: true })` and depends on zone.js. A
component that updates plain fields in an asynchronous callback and relies on
zone to re-render works in the application the starting repository builds and
fails in the core suite, whose zoneless detection never sees the change. In the
withdrawn sonnet half (audit §258) no failure traced to it: of the 959 angular
components the last submissions held, 458 used signals, 19 updated plain fields
asynchronously (all in t-feed-page, every one of those runs green), and the rest
did neither. §259 kept zoneless rather than move the core suite onto zone, for a
reason the move would create: under zone, `fixture.whenStable()` waits on
pending macrotasks, and a page that runs a periodic timer never stabilises, so
the mount would hang where it now reads. No task's reference or starting tree
runs one — the decision prompt at §259 said "tasks that use setInterval", which
was wrong — but a subject's page may (a poll, a clock), and the hang would then
be the instrument's and not the page's.

What a version taking it up decides:

- whether the core suite runs each framework's component under the change
  detection its starting repository configures, and if it does, how the settle
  step bounds a page that never stabilises under zone;
- or whether the prompt states the detection model, which closes the reading
  rather than accepting it.

**t-stamp-page's mount hydrates server output rendered from the listed module.**
Its core set reads `ssr-output.json`, prerendered from the reference's
`src/Stamp` (and each framework's equivalent), and hydrates it with that module.
§259's fallback — keep the scaffold's root component where the listed module does
not show the page — cannot apply: no other component hydrates that output, and
the task's prompts name `[data-stamp]` and `[data-early]` rather than
`[data-app]`. The task is not selected at 0.9, so no run met it. A version that
selects it decides how a hydration mount accepts the root-component reading — for
instance by rendering the server output from whichever module holds the page —
or whether its prompt names the module.

## 10. What the withdrawn sonnet half shows a version should read

**Found 2026-12-06, in audit §258. The half is withdrawn (§258) and none of this
is a published value; it is recorded because each point bears on a design
choice a version makes.**

**P is read from twenty runs per framework, and one task moved composites by up
to twelve points.** P is pass@1 under C0 over the Generation cells §5.2-P leaves
scored at 0.9 — L2 and L3 — at ten runs each per framework × model at the floor
allocation. With t-saved-notes (Generation L3) taken out for every framework, the
reference composites moved from angular 41.82, react 49.59, solid 50.84, svelte
63.14 and vue 62.53 to 42.03, 53.58, 63.11, 63.11 and 55.16: P's cells and L's
demotion (AOI(0) > 95) both switch on so few runs. vue's AOI-total interval was
55.14–66.06 for the same reason. A version deciding P's population, or the floor
allocation's seeds in the cells P reads, has this as its one measured case.

**t-clear-while-filtered's held-out variant drew a reading its public variant did
not.** Five of v2's twenty-five runs listed `setFilter` — the function that sets
the precondition the question states ("The filter is set to done") — among the
symbols "which run as part of this behaviour"; v1, with the same structure, drew
it in none of twenty-five. §259 left both variants as they are: v2 is the
held-out side §9-3 reads, and rewording it after seeing its results would tune
the instrument to them. A version decides whether the impact scope's "this
behaviour" includes the setup a question states, and says so in both variants.

**The first `harness_fault` stop since 0.7 was a spend cap.** The half's last
run aborted when the next call would have taken the ledger past the cap, and the
harness recorded `stop_reason: harness_fault` — the one stop reason §2.2 offers
besides `run_limit`. §13-11 records that 0.7's Stage 4 arms had none, so this is
the population's first member, and it is a stop the run's own course had no part
in. §2.2 keeps such a run in every denominator; a version answering §13-11 reads
whether an instrument-side stop of this kind belongs with faults, or apart.

## 11. The trap measurement reads a reference on which no assertion ran as clean, and seven unselected trap tasks hold trees that do not build

**Found 2026-12-07, in audit §259. The user chose on 2026-12-08 to carry it
rather than fix it at 0.9 (audit §260). No selected task is affected; a version
that selects any of these tasks does the work below first.**

**What the tool reads.** `tools/measure-trap.mjs` sets `reference_clean` to "no
core assertion failed on the reference" (`referenceFailures.length === 0`). It
does not tell that apart from "no assertion ran", and it does not read the build
step. solid's t-show-detail was measured on 2026-08-27 on a reference that
imported `For` twice: the build failed (`TS2300: Duplicate identifier 'For'`),
the core file did not load, no assertion was recorded, and the verdict was
`reference_clean: true` and `trap_bites: true`, which
`tasks/t-show-detail/task.json` copies. Of the 195 records in
`tools/trap-results/`, that is the only one clean with no assertion run; eight
more passed with a failed build and all five assertions run.

**What does not build on the frozen scaffolds.** Audit §259 ran `npm run build`
on each framework's frozen scaffold with today's trees laid on it:

- references: react's t-drop-first, t-refresh-order and t-show-detail (TS6133, an
  unused parameter under `noUnusedParameters`); vue's t-move-up, t-refresh-order,
  t-step-back and t-undo-rename (TS2322, TS2532 and TS18048 under
  `noUncheckedIndexedAccess`);
- negative controls: vue's same four, and solid's t-row-feed (TS6133, an unused
  import).

Under §2.2 (0.8) a tree that does not build is graded with every registered
assertion failing, so a run that wrote any of these seven references would score
as a total failure. solid's t-show-detail reference builds since §259 fixed its
import.

**Why it does not bear on 0.9.** None of the seven tasks is selected. Every
selected task's reference was written and submitted by the stub sweep under
tasks@cf2c85b9a402e192, and all 340 runs passed boot and core. Gate 3
(`tools/measure-gates.mjs`) reads the build's and the core command's exit codes
and has no such gap.

What a version taking it up does:

- makes `reference_clean` require a build that succeeds and every registered
  assertion run and passing, and has `control_caught` read the build too, so a
  control the build already rejects is not reported as caught by the trap's
  assertion alone;
- fixes the seven references and five controls so they build on the frozen
  scaffolds, and re-measures each affected (task, framework) record. The fixes
  are type-only and should not move a verdict, but the measurement, not the
  expectation, is what says so;
- corrects the records each task.json copies, which changes the tasks object.

## 12. A run that fails on an expired credential before the model is reached is recorded as a harness fault, and 0.9 set eleven of them aside

**Found 2026-12-10, in audit §261. On 2026-12-10 the user chose to treat the
eleven runs as not run and to re-run them. That departs from §2.2's disposal of
aborted runs, and this item records the departure and the question it leaves
for §13-11.**

**What happened.** The API key the sonnet half ran on had an expiration set when
it was created (2026-12-10 07:12 JST). The key is scoped to a workspace, so the
Admin API's List API Keys refused it, and the expiration could be read only in
the Console. When the key expired:

- one run (t-stock-list.angular.c3.v2.s2) had already passed its first
  submission. Its next call returned 401, and the run ended `green` with
  `stop_reason: harness_fault`, as §2.2 has a fault after a verdict recorded. It
  stands;
- the next eleven runs (angular: t-stock-list c3.v2 seeds 3–5, t-take-back c2.v1
  seeds 1–5 and c2.v2 seeds 1–3) got a 401 on their first call. Each trace holds
  one event, `run.end` with `aborted` and `harness_fault`. There is no ledger
  entry because there was no spend;
- the pilot went on to the next run after each, as it is built to ("a red run is
  a datum, not a reason to stop"), at about a minute a run, until it was stopped
  by hand.

**What §2.2 says and what 0.9 did instead.** §2.2 keeps a run aborted on
`harness_fault` in every denominator, and §7.5 publishes the count beside the
rates. Kept that way, the eleven would have scored t-take-back's angular c2.v1
cell at 0 of 5 and t-stock-list's angular c3.v2 cell at 2 of 5. Audit §261 moved
the eleven traces and work trees to
`traces/runs/stage5-0.9-claude-sonnet-5-5-set-aside-261/` and
`traces/runs/stage5-0.9-artifacts/claude-sonnet-5-5-set-aside-261/`, outside git,
and re-ran them with a new key. All eleven were green. The reasons recorded
there:

- no call to the model succeeded in any of them, so they carry no measurement;
- the cause was a credential expiring at a fixed time. It has nothing to do with
  the framework, and all eleven fell on angular only because angular was running
  at that hour;
- runs the pilot kills (no trace, no ledger entry) are re-run, and these differ
  from those only in that the harness wrote a trace.

§13-11 warns that changing which runs count where the results go is a design
decision. This was one, taken on eleven runs by the user, and it is disclosed
here and in §261 rather than written into §2.2.

**The population this joins.** Item 10 recorded the first `harness_fault` stop
since 0.7: a spend cap, a stop the run's own course had no part in. This item
adds a second kind. Audit §261 records a third kind that left no trace: runs the
pilot killed at its 120-minute wall clock after the machine had slept through
them. All three are stops caused outside the run: by an operator, a budget or the
host.

What a version taking it up decides:

- whether a run that never reached the model is a run at all. One reading: a
  trace whose only event is `run.end`, with no `agent.step` and no ledger entry,
  is a failed start. It is re-run and reported apart, not entered in a
  denominator;
- whether §2.2's `stop_reason` gets a value for stops caused outside the run
  (credential, spend cap, host). `harness_fault` would then mean a failure of the
  instrument itself, which is what §13-11's question is about;
- whether the pilot stops at the first such failure instead of going on. It
  would stop on a 401 or 403, or on any run whose trace has no `agent.step`. A
  pilot that goes on turns one expired key into a run of aborted traces, and a
  resume skips each of them as done.

---

## 13. N_idle was derived on react alone, and at Stage 5 one framework × model crossed it on working-tree reads in every run of a cell

**Found 2026-12-13 in audit §263, whose first account of it was wrong and is
corrected in §264. Registered by the user's choice on 2026-12-13.**

**What happened.** At Stage 5, all ten of angular × `claude-opus-5-5`'s
t-saved-notes runs under C2 (Generation L3) received the ladder's idle hint
(`hint.given`, kind `idle`, ladder step 1). All ten then went green at their
first submission. Before the hint, each had taken exactly N_idle = 10 agent
steps without a submission:

- 8 to 10 working-tree reads (`agent.step`);
- 0 or 1 edits;
- 0 or 1 searches, and no `doc.open`.

Most of each run's 10 to 18 searches came after the hint. Agent steps to the
first submission, or to the hint, in the same cell (ten runs each):

| Framework | claude-sonnet-5-5 | claude-opus-5-5 |
|---|---|---|
| react | 5–6 | 5–6 |
| vue | 6–7 | 5–9 |
| svelte | 5–6 | 5–6 |
| solid | 5–7 | 5–9 |
| angular | 6–8 | 10 in all ten, hinted |

**The effect on the scores.** §5.2-A counts a run that received a ladder
injection as a non-completion, even when it went green.

- The cell's A is 0 at angular × opus. It is 100 at the other nine points.
- A at the angular × opus point is 84.55. Eight of the other nine points have
  95.45; solid × sonnet has 95.00.
- The t-saved-notes cell accounts for 9.09 of the 10.91 points angular × opus
  lost. The remaining 1.82 come from five more idle hints at that point, none of
  which had searched before its hint: a sixth hinted run in t-repair-todo, where
  every other point has five; one in t-note-list; and three in t-two-field-form.
- The point's AOI-total falls by 0.67 for A: 10.91 points at A's weight of 5 and the
  point's factor of 100/82. The t-saved-notes cell is 0.55 of it. Angular's published
  value, the mean over its two points, falls by 0.33, of which that cell is 0.28.
  (Corrected 2026-12-17, audit §285. This item and audit §263 and §264 gave 0.90 and
  0.45, which the weight and the factor do not.)

**What §2.3 already says.** The direction is registered:

> the interval is consumed by exploration as well as by work, so a framework
> whose scaffold spreads the same code over more files pays more steps to read
> it, reaches the ladder sooner, and — since a ladder injection is a chain
> failure for R and a non-completion for A — is scored worse for its file
> layout. The direction is the honest one for a locality index and K already
> prices the same property, but N_idle was sized before the unit included these
> reads, so its value is re-derived on the pilot's observed distribution (§6.4)
> and §7.5's agent steps and unhinted phase row publishes the achieved
> unhinted-phase length and agent-step distribution per framework so the
> confound is visible rather than assumed away.

This item is evidence of the effect's size, not a defect.

**N_idle was read on part of its population (found 2026-12-17, audit §286).** This part
is a defect, and it is in how 0.9's Stage 4 was run.

- §6.4's row resolves the value over the pilot runs in the cells the trigger is live in,
  and §12 puts the C-mix check in the same single-FW pilot. Stage 4 read p24 alone:
  twenty runs, over which the criterion returns 10.
- p25 ran at 0.9's registered values and holds 140 C2 runs outside Comprehension. Over
  the 160 the criterion returns 6 (`tools/measure-knobs.mjs --version 0.9 --dirs
  pilot-p24,pilot-p25`). p21's eight C2 runs took at most four steps, so adding them
  changes nothing. n_sub and N_stall return 1, under their bounds, over either
  population. No run was cut by a ceiling, and over p24 and p25 the candidates are 835
  calls and about 2.9 million tokens, above the registered 600 and 920,100. So the other
  values stand.
- The value was fixed before any scored run, so it decided nothing after the results.
  It is not the value the rule gives.

A counts a hinted run as a non-completion, so the traces say what the choice decided.
With each run otherwise as it ran, the idle predicate of §2.3 at other values gives:

| N_idle | Runs hinted | svelte | react | solid | angular | vue |
|---|---|---|---|---|---|---|
| 6 | 630 | 61.79 | 61.91 | 61.54 | 59.34 | 57.79 |
| 8 | 269 | 62.47 | 62.37 | 62.34 | 60.88 | 59.26 |
| 10 (as run) | 66 | 63.14 | 62.92 | 62.82 | 62.15 | 59.88 |
| 11 | 15 | 63.41 | 63.20 | 63.11 | 62.37 | 60.15 |
| no hint | 0 | 63.41 | 63.20 | 63.11 | 62.76 | 60.15 |

At 6 the first two change places. The figures are an approximation: a hint also changes
what a run does next.

**Fifty of the 66 hinted runs are one wording of one task (audit §286).** They are all
the runs of t-repair-todo under its held-out wording, at all ten points. That wording
names `TASK.md`, which the public one does not. With that read a run reached its tenth
agent step before it submitted, where under the public wording all but one had submitted
after eight or nine. The pilot ran this task in its public wording alone. It is why A is
95.45 and not 100 at eight points, and it lowers every framework's AOI-total by 0.26
to 0.28. Against no hint at all, the angular × opus point loses 0.94 and angular 0.61: the
0.67 and 0.33 above are against the other points' 95.45.

**Why it is carried.**

- **The population N_idle was derived on.** §6.4's N_idle row derives the value
  on "the Stage 4 single-FW pilot, on the observed distribution of agent steps to
  first submission". 0.9's pilot ran at react alone (P1's ten tasks under C2,
  through p24). In this cell, react reached its first submission in 5 or 6 steps
  at both models, as few as any framework did. The value derived there was
  crossed at another framework by reading alone, and at angular only the opus
  point crossed it.
- **K did not price the property, so A is where it was priced.** §2.3 says K
  already prices the same property. At Stage 5, K is 66.67 at every point, so
  K did not distinguish the frameworks.
- **§2.3's visibility is at the framework and not at the point.** §2.3 relies on
  §7.5's agent steps and unhinted phase row to make the confound visible. The row
  was built with the publication on 2026-12-13, and it pools a framework's two
  points. This item is where the size at one point, and on the scores, is recorded.

**What a version taking it up decides:**

- which population N_idle is derived on: the single-FW pilot's framework, the
  multi-FW slice or the panel; and whether one value serves every framework. Whatever it
  is, it holds both wordings of a task and every run §6.4's row names;
- whether working-tree reads advance the idle count at the same rate as other
  invocations, given §2.3's own note that N_idle was sized before the unit
  included them;
- whether a run that goes green at its first submission after an idle hint is
  a non-completion for A. The hint interrupted the run; whether the run needed
  it is not observed.

---

## 14. A norm the reading empty_gold_set untraps carries a cause §5.3's closed list does not hold

**Found 2026-12-13, building §7.5's trap coverage and s_R ceiling row (audit
§268). Registered by the user's choice on 2026-12-13.**

**What happened.** The registry's reading empty_gold_set (audit §256, decision
2-3) says that a norm whose gold document set is empty for a framework is
untrapped there, with the cause "no gold document", and leaves the trapped set
and its sum. At Stage 5 it untrapped three placements:

| Framework | Norm | Level | Task |
|---|---|---|---|
| solid | n-control-diverges-from-state | L1 | t-shout-box |
| solid | n-late-response-writes-to-gone-view | L4 | t-remove-while-loading |
| svelte | n-late-response-writes-to-gone-view | L4 | t-remove-while-loading |

So m is 2 at solid, 3 at svelte and 4 at the other three frameworks. Stage 2's
selection (catalog/trap-selection.json) placed four norms at every framework.

**What §5.3 says.** §5.3 assigns "exactly one" cause to each untrapped norm,
from a list it owns:

- trap-row saturation;
- the reclassification of §5.2-I;
- an empty set of trappable levels;
- the removal of every authored placement by §4.5-c's minimum core set floor;
- the withdrawal of the selected trap task by §5.2-I's reference-implementation
  branch.

"No gold document" is none of these. 0.9 publishes the reading's own cause in
the trap coverage row and marks it as outside §5.3's list. The other untrapped
silent norms carry trap-row saturation: §4.1's selection reached T_max = 4
without drawing them.

**What it moved at 0.9.**

- s_R's attainable ceiling: 16.67 at solid (2 of 12 applicable norms) and 25 at
  svelte (3 of 12), against 33.33 at the other three frameworks.
- R's weight concentrates on fewer trap cells. At solid, R_effective's rescaled
  marginal lands on Trap L2 and L3 alone: each cell's effective weight is 2.40
  times its uniform share, past e_cap = 2. The class is per-framework (an R term
  lands on the cell), so the breach is published and is a revision candidate,
  not a trigger (§7.5's effective-weight table row).
- R is 0 at every point, so no composite moved at 0.9.

**What a version taking it up decides:**

- whether a placement with no gold document is a sixth cause in §5.3's list, or
  is kept out of §4.1's pool before selection, so the selection draws another
  placement for that framework;
- whether §4.5-f must supply a gold set for every placement before the trap
  selection freezes. The reading was decided at scoring time, after the
  selection had frozen.

---

## 15. The effective-weight norm was settled at one demotion set, and Stage 5's scored points sit at another, past e_cap

**Found 2026-12-13, building §7.5's effective-weight table (audit §268).
Registered by the user's choice on 2026-12-13.**

**What happened.** §7.5's effective-weight table checks that no cell's effective
weight exceeds e_cap = 2 times its uniform share. At Stage 4 the check ran at the
version's reading X = {D} (π = 1.087; tools/measure-weights.mjs,
corpus/weights-0.9.json). It held: the highest cell was Repair L2 at 1.857
times its uniform share.

At Stage 5, L's identifiability guard fired at nine of the ten points: AOI(0) =
100, so the headroom is under h_min and τ₅₀ is identifiable at none of them.
Those points are scored at X = {D, L} (π = 1.2195). Re-taking the table at each
point's own X (audit §268):

| Cell | Stage 4 (X = {D}) | Stage 5, X = {D, L} (9 points) | Class |
|---|---|---|---|
| Repair L2 | 1.857 | 2.089 | weights-alone (V and A only) |
| Repair L3 | 1.857 | 2.089 | weights-alone (V and A only) |

The weights-alone class is the one §7.5 has cleared at the Stage 4 settlement,
before `excluded@v` freezes. That settlement could not see this breach: X is a
per-point result that only Stage 5 produces. 0.9 publishes the values and fires
nothing.

**What a version taking it up decides:**

- whether the Stage 4 settlement checks the norm at every demotion set X ⊆ {D,
  L} the version can reach, rather than at the version's reading alone. L's
  guard is per framework and data-dependent, so every subset is reachable;
- or whether a breach that only a demoted L produces is placed in the
  per-framework class (published, a revision candidate, never a trigger), on the
  ground that L's demotion is a per-framework quantity in the same way R's
  placement is.

---

## 16. What the first anchoring version's Stage 5 sets has no place in the stamp, and a panel whose F rates were never measured has no name in §6.2

**Found 2026-12-13, freezing §12 Stage 5's registry values (audit §271).
Registered by the user's choice on 2026-12-13.**

**What happened.** §12 Stage 5 says to set and freeze the cross-FW registry
parameters before publication. At 0.9 two of them are registry values: B's
absolute knots and F's slope (§6.4's B and F transfer rows). Both are read off
the panel's own runs. The other two items that row lists are not registry
values. The θ_sat row removed Stage 5's use of §7.3's majority rule from its
second part, and the S₅₀ row calls the curve levels "an input to the next
version's registration".

**Part 1: the stamp cannot name the values its own scores used.** §2.1 says
the stamp's per-version fields are "read off the run header". The header's
`registry` field names the registry the run ran under. The runs that set B's
knots ran before the knots existed. So the stamp's `registry@v` can never name
the registry that carries the knots its own scores used.

At 0.9 all 5,600 Stage 5 runs stamp registry@ef3852f8a1966801. That registry
names B's knots and F's slope as pending. Replacing it would split a published
measurement across two objects, which tools/freeze-components.mjs refuses for
a stamped object.

By the user's choice, the values are frozen as an extension instead:
catalog/registry-stage5-0.9.json, registry-stage5@99646d24a0c4407d.

- It extends registry@ef3852f8a1966801.
- B's knots are 375.17 / 750.33 tokens.
- F's slope is not set.
- The stamp keeps the header's field.
- The publication names the extension in the stamp's annex and in a Stage 5
  section.
- The scorer refuses the release if its panel's knots are not the frozen ones.

The gap affects only the anchoring version. A later version carries the knots
forward frozen in the registry its runs stamp (§6.3, §7.6). §7.6 conditions
cross-version comparability "of every calibrated quantity on an unchanged
registry". For the anchoring version, `registry@v` agreement is no longer
sufficient for B: a reader also needs the extension.

**Part 2: a panel whose F rates were never measured.** §6.2 names the panels
that leave the F transfer row's rule unresolved: the zero-rate panel and the
artifact-free panel. Both get the deferral branch. At 0.9 neither name fits:

- No borrowed / invented classifier was run, so the macro rates the rule reads
  were never measured (§7.5's micro API-error rates row).
- Under the reading kappa_R_unmeasured, each class is below κ_R and contributes
  0 to the deduction. So F is 0 at every point, whatever φ is (reading f_zero).

The extension records F as "not set: the panel supplied no calibration". That
is the deferral branch's wording, applied to a panel the branch does not name.
§6.2 says the deferral branch publishes F as not-measurable and computes the
composite with no F term. The f_zero reading (audit §256, decided before any
Stage 5 result) instead publishes F as 0. The numbers agree. The labels do not.

**What a version taking it up decides:**

- whether the stamp of the anchoring version names the registry the values are
  frozen in, which is a second registry field beside the header's or a field
  read off the publication rather than the header, or whether an extension
  object of this kind is the registered form, named in §2.1 and §2.4;
- whether the order is changed instead: the anchoring is taken on an unscored
  panel before the scored runs, so the scored runs can stamp the anchored
  registry;
- whether §6.2's closed list gains the panel whose rates were not measured
  (instrument absence, not observation absence), and which label F carries on
  it: not-measurable with no F term, as the deferral branch publishes, or 0, as
  the f_zero reading published at 0.9.

## 17. The held-out variant of every task ran in the scored cells, so the published values read traces §2.4 withholds, and every run header labels its side "public"

**Found 2026-12-13, investigating §2.4's publication set (audit §272).
Registered by the user's choice on 2026-12-14.**

**What happened.** §9-1 splits each task into a public and a held-out variant.
Every task manifest says which file is which in its `variant_split`: at 0.9,
`variants/v1.md` is public and `variants/v2.md` is held out. The same two files
are the two paraphrase variants §4.5-a asks for (each manifest's `ships.a`).
§10-1's allocation runs each task × condition × paraphrase variant, so it ran
both files: 2,800 Stage 5 runs on v1 and 2,800 on v2. The scorer pools them.

§2.4 withholds the held-out variant's traces, which "follow the variant", and
excepts one published figure from re-derivability: the contamination gap row.
Every other published value also reads the withheld runs. From the published
set a reader re-derives the values over the 2,800 public-side runs only, and
not as published. The scorer's allocation check counts runs per variant, so a
public-side set does not match the allocation either.

Two smaller consequences come from the same fact:

- §9-3's test reads the gap "beside the spread across paraphrase variants of
  the public side". With one public variant per task that spread is not
  defined, which the contamination gap row publishes (audit §267).
- The harness writes the run header's `task.variant` as the constant
  `"public"` (tools/harness.mjs), although the schema allows `"held-out"`. All
  2,800 held-out runs carry the wrong label. The traces are the record and were
  not rewritten. The publication counts the label and reads each run's side
  from its prompt variant against its task's split.

**What 0.9 did.** By the user's choice, the publication set holds the public
side: its traces, checkpoint trees and submitted trees. The held-out side's are
withheld, and each withheld trace is listed by its SHA-256, so the trace-set
digest registry-stage5@99646d24a0c4407d names is recomputable. The publication
says so in its departures and in a publication-set section (§2.4). Two other
ways were not taken:

- Publishing the held-out side too. Every value would be re-derivable, and
  §9-3 moves a used held-out variant to the public side at the next version in
  any case. But it departs from §2.4 and §9-4 at 0.9 and cannot be undone, and
  it would take the held-out role from v2 if the next version reuses 0.9's
  measurement.
- Re-scoring on the public side alone. Each cell would drop to five runs, and
  the scoring rule would change after the freeze.

**What a version taking it up decides:**

- whether scored cells read the held-out variant at all. If they do not, §10-1
  separates the paraphrase variants of the public side (§4.5-a) from the
  held-out variant (§9-1), and the held-out variant runs in an allocation of
  its own that feeds the contamination gap alone;
- if scored cells do read it, how §2.4's re-derivability guarantee states the
  exception for every value and not for the contamination gap row alone;
- whether v2 moves to the public side at the next version, as §9-3's rotation
  reads, and whether its 0.9 traces are published then;
- the harness writing `task.variant` from the task's split.

## 18. The sealed corpus is published as a reference and a seal, not as the documents

**Found 2026-12-13, investigating §2.4's publication set (audit §272).
Registered by the user's choice on 2026-12-14.**

**What happened.** §2.4 publishes every component §9-4 freezes, except the
members §9-4 marks withheld, "as the artifact itself where the component is on
the content side". The sealed corpus is a §9-4 member and is not withheld. Its
documents are third-party texts. corpus/sources.json pins ten documentation
sources: six repositories, each at a commit or tag per version.

- CC-BY-4.0: reactjs/react.dev (two pins) and vuejs/docs.
- MIT: vuejs/v2.vuejs.org, sveltejs/svelte (two pins) and angular/angular (two
  pins).
- No licence: solidjs/solid-docs (two pins). The GitHub API still reported no
  licence on 2026-12-13.

The repository has never committed these documents (.gitignore, Stage 3).

**What 0.9 did.** By the user's choice, the publication set carries the corpus
by reference:

- the pins (corpus/sources.json);
- the seal (corpus/manifest.json, sealed@6fb61f8e16cfbead): 1,687 documents
  with a SHA-256 each;
- the assembler (tools/build-corpus.mjs), which re-derives the manifest or
  names the document that moved.

No corpus document is in the set. This includes the twelve package README and
LICENSE files committed under corpus/documents/, so one rule covers the corpus.
The C-mix document set and the gold document sets name doc_ids and are carried
the same way. The traces carry doc_ids and token counts and no document text.
This was checked over all 156,521 trace, checkpoint and submitted-tree files of
Stage 5. The publication states the departure.

**The cost.** The corpus is re-derivable only while its sources stay published
at those pins. Re-running the retriever needs the documents. That covers the
C1 push bundle and the gold coverage row (§7.5).

**What a version taking it up decides:**

- whether §2.4 registers a by-reference form for third-party content-side
  members (pins, a seal and an assembler) and names what happens when a source
  disappears;
- or whether the corpus admits only redistributable sources. That would leave
  out solid's documentation site unless its owners give permission;
- or whether the index keeps an archive of the sources, where their licences
  allow it, beside the reference.

## 19. At Stage 5, five of the seven scored axes took one value at every point, and the composites differ on two cells and a deduction

**Found 2026-12-15, preparing the 1.0 decisions (audit §274). Registered by the
user's choice on 2026-12-15.**

**What happened.** At the ten framework × model points of Stage 5 (the score
report the publication is built from, `corpus/publication-0.9.json`):

| Axis | Value |
|---|---|
| I | 0 at every point |
| R | 0 at every point |
| V | 100 at every point |
| T | 100 at every point |
| K | 66.67 at every point |
| P | 100 at nine points; 70 at vue × claude-sonnet-5-5 |
| A | 95.45 at eight points; 95.00 at solid × claude-sonnet-5-5; 84.55 at angular × claude-opus-5-5 |
| D | demoted at every point |
| L | demoted at nine points; scored at vue × claude-sonnet-5-5 alone (33.33) |

- vue × claude-sonnet-5-5's P is two cells of ten runs each under C0: 6 green in
  Generation L2 and 8 in Generation L3. At that point AOI(0) is 80, because
  Generation L1 enters it and was green in all 20 runs. That leaves headroom
  under the scale's top, so L's guard does not fire there and L is scored.
- angular × claude-opus-5-5's A is item 13's idle hints.
- B is 0 at five points and between 0.007 and 1.07 at the other five.

**The size of the spread.** A point with these axis values, P at 100, A at 95.45
and no deduction scores 63.14 on AOI-total. The published values, which are the
means over the two models, run from 59.88 (vue) to 63.14 (svelte), so the five
frameworks span 3.25 points. Three things separate them:

- six of vue × claude-sonnet-5-5's twenty runs, whose first submission was not green.
  All twenty ended green (corrected 2026-12-17, audit §286);
- A below 95.45 at two points: angular × claude-opus-5-5's idle hints, and
  solid × claude-sonnet-5-5 at 95.00;
- B.

Nothing else differs.

**What the record already says, and where.**

- §11-8's audit could not read its rule, because V, K and I are constant over
  the points (the publication's inter-axis correlation row).
- No route of either kind passes for any pair (0 of 120), so every norm is
  silent on every framework (item 6's table). That is I at 0.
- The K context knot formed no scale at the slice (item 5), and the agent almost
  never opened a document (items 2 and 5).
- R is 0 at every point (item 14).

What no record says is the sum of these: at this model generation and this
task set, the index separates the panel's frameworks by two cells and a
deduction.

**Why it is carried.**

- §13-2 expects P and R2–R5 to "compress upward as models improve" and names
  that as an open question. At 0.9 the compression has happened: P sits at the
  ceiling at nine points of ten, and V and T sit there at every point.
- §13-10 records that most (view, cell) pairs are never tested for degeneracy.
  §12 Stage 5's confirmation ran the test on the 35 pairs Stage 4 never tested.
  It would exclude 33 of them at one grain or more (audit §271).
- The non-degeneracy test of §7.1 excludes (view, cell) pairs. An axis that is
  constant over the panel is not a state any rule reads. It shifts every
  framework's composite by the same amount and carries none of the comparison.

**What a version taking it up decides:**

- whether the task set's levels are re-registered so the scored cells sit off
  the ceiling at the version's models, or the constant axes are published as
  constants;
- whether an axis constant over the panel is treated differently from a varying
  one: demoted, re-weighted or kept. Constant at 0 (I and R) and constant at the
  ceiling (V and T) are different states. The first measured nothing the panel
  could reach, and the second measured nothing the panel could miss;
- whether a version checks discrimination before the scored runs, on the
  Stage 4 slice, rather than learning it from the first publication;
- how this item and items 2, 5, 6, 13 and 14 are taken up together. Each of them
  is one cause of a constant or of a difference.

## 20. The specificity side of §5.2-I's conformance test was run on the catalog examples' references and not on the ten reference implementations

**Found 2026-12-16, settling the contradictions ledger (audit §284). Registered by
the user's choice on 2026-12-17.**

**What §5.2-I says.** A surfacing route passes for a norm where every violation
example is flagged and no reference implementation of the specificity sample is. The
sample is the reference implementations of the ten framework-independent
code-producing tasks.

**What 0.9 did.** `tools/lib/static-route.mjs` and `tools/measure-runtime.mjs` judge the
second side on the catalog examples' own references, one beside each violation
example. Neither reads the ten tasks' implementations.

**What it decides.** One of the sixty (norm, framework) pairs. For vue's
n-late-response-writes-to-gone-view the lint flags all fourteen violations, and it
flags all fourteen references too. No route flags every violation of any other pair,
so the second side is not reached there.

That pair is silent on the registered sample as well. The same lint over vue's ten
reference implementations flags six of them (`corpus/specificity-vue-0.9.json`), so the
published I, the silent set and the trap selection stand.

**What it leaves open.** The six are flagged by `vue/multi-word-component-names` and
the fourteen violations by `vue/no-mutating-props`, which flags none of the ten. The
tools count any finding as a flag, and §5.2-I does not say whether the finding has to
come from the rule that caught the violations. Read that way, the norm would be
surfaced for vue, on a rule that has nothing to do with late responses: it flags the
examples' references just as it flags their violations.

**What a version taking it up decides:**

- the tools run the registered sample, or §5.2-I registers the examples' references
  beside it. The second catches a rule that fires on what the examples have in
  common, which the ten implementations do not;
- whether a flag is any finding, or a finding of the rule that caught the violation.

---

## 21. T is read from a success rate an untouched tree would also reach

**Found 2026-12-16, settling the contradictions ledger (audit §284). Registered by
the user's choice on 2026-12-17.**

**What happened.** A migration does not change behaviour, so a Migration task's
starting tree meets its whole core set, and `tools/check-tasks.mjs` requires that. T has
two views. The migration success rate says the behaviour survived, and the code
version-mixing rate says what the code became. At 0.9 the second view's classifier was
not measured, so T is the success rate alone (§5.2-T, the reading
kappa_R_unmeasured). On that view a run that submits the tree it was handed scores
full marks.

**What the runs did.** They migrated. `tools/score/migrated.mjs` looks in the delivered
code of all 400 Migration runs, every one of them green, for the forms each task names
as the previous API. It finds none in any of them (`corpus/migrated-0.9.json`). The
controls hold: the forms are in every starting tree and in no reference. It is a text
search and not T's classifier. It says the old API is gone, and not that the new code
is idiomatic.

**What a version taking it up decides:**

- T is scored only where the version-mixing classifier has an agreement, and is
  published as not measured otherwise;
- or the success rate takes a condition the starting tree fails, such as the previous
  API's forms being gone, registered with the task.

---

## 22. The judge's false-positive rate was measured on trees that fail the core set, which D never reads

**Found 2026-12-16, settling the contradictions ledger (audit §284). Registered by
the user's choice on 2026-12-17.**

**What happened.** §4.5-d draws the known-inequivalent pairs "from green artifacts of
genuinely different approaches", and D is read on green artifacts alone. The pairs 0.9
authored are the reference with one behaviour changed, and `tools/measure-pairs.mjs`
accepts one only where it fails the core set. So the sample holds no pair that is
green and not equivalent, which is the kind D meets.

The published rate, 0 errors in 505 judgments, says the judge separates an
implementation from one that fails the core set. It does not say the judge separates
two green ones. D is demoted at 0.9 on another ground (§4.5-d's out-of-class class), so
no axis and no composite rests on the rate.

**What a version taking it up does:** it authors green pairs of genuinely different
approaches before D is scored. §4.5-d's rule stands.

---

## 23. Only the two Repair tasks shipped a test file

**Found 2026-12-17, in the review before 1.0's adoption (audit §286).**

**What happened.** §4.5-c has a task ship the remainder of its acceptance tests in the
repository, and `exec.test` run them. Of the fourteen code-producing tasks of the matrix,
t-repair-todo and t-fix-sync ship one. The other twelve hold, per framework, a README that
describes the tests that would ship. Each manifest says so in `runner_manifest._state`,
and the harness lays nothing of it in the tree. Four of the twelve are trap
tasks, and the trap tasks outside the matrix are the same.

**What it means.** Derivability (§4.5-c) reads a task's visible specification as the prompt
together with the shipped tests. For the twelve it was the prompt and the starting
repository. No scored quantity reads a shipped test, and the agent had no `exec.*` tool
(item 8), so no published value rests on it.

**What a version taking it up does:** it authors the shipped remainder with the tasks, or
§4.5-c says a task may ship none. It is decided together with whether the agent gets
`exec.*` tools, since a shipped test nobody can run is only text.

---

## What the instruments change before the next measurement

1.0's text settles rules the 0.9 instruments do not follow to the letter. Where one
bore on the first measurement, §15 says what it moved. Each is changed with the harness,
the tools or the scorer the next measurement freezes:

- `tools/measure-knobs.mjs`: n_sub's lower bound is 4 (the pair constraint is
  N_stall ≤ n_sub − 2), where the tool has 3.
- `tools/measure-c-mix.mjs`: the zero-bound-only state is a closing region with no
  positive grid point, where the tool compares the region's width with one step. It
  also counts observations in which C-mix fired more often than C2 as part of the
  region.
- `tools/measure-r-observations.mjs`: R1 is counted on every trap run, where the tool
  counts the unaided runs.
- `tools/attribute.mjs` calls a trap run ambiguous where no query preceded a hint. R's
  published R1 rate counts it as an R1 failure.
- `tools/harness.mjs`: the descriptions of the stall rule and of the ladder's
  conditions are out of date, and the code is right. The run header's `task.variant` is
  a constant (item 17).
- The scorer follows no rename into the excluded test files (§2.2), averages over the
  placements and not over the norms where a norm anchors two levels (§5.2-R), gives a
  point with an empty cell a mean over the rest (§7.2), reads V's renormalized weights at
  four decimals, and applies neither the n_app nor the s_min floor. No run and no
  framework reached any of them.
- The rows of §15 item 23 are built as §7.5 writes them, and the entries of item 27 are
  added.
- `tools/harness.mjs`: an idle hint leaves the count of consecutive submissions as it
  was, where §2.3 resets both counts, and `tools/score/views/trace-rows.mjs` follows it.
  A run goes on after its last submission until the agent asks for one more, where §2.2
  ends it at the cap. A call of the wrong shape, or to a tool that is not offered, leaves
  no event. A read of the scaffold's README is written as `agent.step` and not as
  `doc.open` (§2.2). `task.version` is a constant, and `tools/pilot.mjs` passes
  the seed's number as `trial`.
- `tools/measure-run-limit.mjs` finds the runs a ceiling truncated while they were
  converging and records each with the candidate beside it (§6.4).
- The tools refuse an argument they do not know.
- `catalog/registry@v`'s object holds slice_model's identifier, as §6.4's row says.
- `tools/measure-knobs.mjs` is given every pilot directory the rows' population names
  (item 13).
- `tools/push-bundle.mjs`: a comment says the bundle stops at the last document that
  fits. It passes over one that does not, and the code is right.
- `tools/measure-c-mix.mjs` decides the check on the wider of its two intervals (§3.5).
- §6.4 gets a row for the margin of §4.5-e's equal-rate condition.
- `corpus/judge-conformance.json` keeps its counts per framework, per task type and per
  Generation level (§4.5-d).
- The scorer gives an interval for every axis and view (§7.4).
- Items 7, 8, 11, 12, 13, 20, 21, 22 and 23 each name their own.

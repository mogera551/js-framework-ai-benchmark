# What 0.9's own Stage 4 found — the carry-forward record

**Opened 2026-11-23 (audit §241). 0.9 is adopted and canonical (audit §236).**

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

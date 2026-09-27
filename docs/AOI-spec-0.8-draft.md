# AOI 0.8 — draft

**Opened 2026-09-26. Base: `docs/AOI-spec-0.7.md`, adopted and canonical.**

0.8's scope is the carry-forward record (`docs/AOI-spec-0.8-carry-forward.md`,
seven items) plus hole #18. Nothing else is opened: ten holes stay open and
eight of them produced no new evidence at 0.7's Stage 4, and 0.7's own drafting
showed what happens when items with no evidence move together — the blocking
findings went 4 → 3 → 4 and the rule that caused it had to be narrowed back out
(audit §190).

**Every item below is a PROPOSAL and stays proposed until it is in the body.**
0.7's drafting found nine proposed texts that did not fit their sites — a
quoted phrase absent from the section, a consumer list two members short, a
positional reference that broke when the block moved. So each item here names
its site by the sentence it attaches to, and that sentence has been read.

**What 0.8 is for.** Six of the eight items are the spec catching up to its own
instruments: the tools already read `run.knobs`, already take the token
candidate at the registered call ceiling, already fill an ungradeable `core[]`
with the task's assertions, already read a trap task's norm off the
negative-control subset. Every one of those is a reading an instrument states
and the document does not. An instrument that has to decide what a section left
open is an instrument writing the spec, and the reading it picked is invisible
to anyone who reads only the document.

---

## Items 1 and 3 — WITHDRAWN FROM 0.8, CARRIED TO 0.9

**Withdrawn at audit §211.** §6.4's (iv) states the lowering case as **“lowering either where the observed distributions show the fixed wall-clock buys less than the provisional figures”** — a condition measured in what the wall-clock buys. Item 3 names the token candidate's multiplier as the registered call ceiling, and that candidate is not that quantity. Name the multiplier the other way, as the candidate call ceiling, and the condition and the destination agree again — but then 0.7's pilot returned 1,095 × 1,865.11 = 2,042,297, **above** the provisional 2,000,000, so the lowering case does not fire and there is no move to register.

**Either way 0.8 cannot register the move**, and resolving it means rewriting (iv)'s condition, which is the kind of edit four items had already been withdrawn for.

**This corrects audit §197 and the decision taken at §198.** That analysis read the candidate against the registered value and never put it against (iv)'s condition. The token ceiling stays at 2,000,000 for 0.8.

**What 0.9 starts from.** Hole #16 is not “which call ceiling is the multiplier” but “(iv) states its condition in one quantity and its destination in another”, and a version taking it decides which of the two the row is about before naming anything.

## Item 1 as originally proposed — §6.4's run_limit row: the token ceiling moves to 1,119,067

**Site.** The registered-value column of the run_limit row: "**60 minutes
wall-clock / 2,000,000 newly supplied-or-generated tokens / 600 tool calls per
run**, whichever binds first".

**Proposal.** The token ceiling is registered at **1,119,067**. The wall-clock
stays at 60 minutes and the call ceiling stays at 600.

**Ground.** 0.7's Stage 4 pilot (p5) ran at the registered values and returned a
token candidate of 1,119,067 — the registered 600-call ceiling times the p90 of
the observed newly supplied-or-generated tokens per invocation. That is below
the registered value, which is the direction the row's (iv) admits. The call
ceiling's candidate was 1,095 against the registered 600, which is upward and
therefore does not move it (audit §197, decided §198).

**What it does not change.** The wall-clock is a scheduling decision and no
statistic decides it. The ladder-paced bound is checked against the call
ceiling, which does not move, so that check is untouched.

**A caveat the row should carry.** The figure is one model, one framework, one
condition and eleven converging runs. §6.4 names none of those as part of the
derivation. The row already says the ceilings are re-derived from the pilot, so
0.8's own Stage 4 re-derives it again; the proposal is to say that the figure a
version registers is that version's pilot's and not a constant.

---

## Item 2 — WITHDRAWN FROM 0.8, CARRIED TO 0.9

**Withdrawn at audit §208, after the whole-document review.** Writing the take-effect rule into (iv) made §2.3's ceiling-falling repair branch unreachable — its first antecedent is the ceiling falling inside a version, which the rule forbids, and the branch itself says the other two are handled by the resolution order. It also put that order and §12 Stage 4(a), both of which re-check the ladder-paced bound against **the new ceiling** inside the version, at odds with a ceiling that does not take effect until the next one. Following those consequences means rewriting §2.3's repair machinery, which is the shape audit §190 recorded for 0.7: a rule written once, reaching everything.

**What 0.8 keeps.** The token ceiling still moves to 1,119,067 (item 1). That move was decided at §198 as an instance — 0.7 keeps 2,000,000, 0.8 registers the candidate — and the instance does not need the general rule written into the row.

**What 0.9 inherits.** Hole #15, with the consequence map this review produced: §2.3's ceiling-falling repair, §2.3's resolution order, §12 Stage 4(a), and the sentence in §12 claiming both sections mean the same thing by “at Stage 4”.

## Item 2 as originally proposed — §6.4's run_limit row (iv): when a re-derived ceiling takes effect

**Site.** The (iv) clause, at "…and \"passes\" is stated of the registered values
and not of every version, **the ceiling being re-derivable downward**".

**Proposal.** Add, in that clause: a ceiling re-derived at Stage 4 takes effect
at the **next** version's registration and not inside the version whose pilot
derived it.

**Ground.** Measured rather than argued (audit §197). With 0.7's lower token
candidate registered inside 0.7 and §2.3's calibration re-taken over the same
traces, all twenty of that pilot's traces become stand-in traces against 0.7's
own register — their `run.knobs` say 2,000,000 — and all three ladder rows fall
out of their own branches into §2.3's stand-in branch, which stands the
registered value and records that the row was not re-derived. **The move
withdraws the evidence that licensed it.** §0.2-4's order — values registered
before the runs that execute under them — gives the same answer, and the row
should state it rather than leave the next reviser to derive it as this one did.

**Reach.** This is a property of any re-derived registry value, not of run_limit
alone. §2.3's ladder knobs are re-derived at Stage 4 too. **Open question for
review: does the clause belong on the run_limit row, or in §0.2-4 where it would
reach every row?** The narrow placement is proposed, because 0.7's non-convergence
came from a rule written wide.

---

## Item 3 — §6.4's run_limit row: name the multiplier in the token candidate

**Site.** The calibration column: "for the token ceiling **that call ceiling**
times the p90 of the observed newly supplied-or-generated tokens per call over
the same runs".

**Proposal.** Replace "that call ceiling" with "**the registered call
ceiling**".

**Ground.** The phrase admits two readings and at 0.7's pilot they fall on
opposite sides of the registered value: the registered 600 returns 1,119,067,
which is downward and moves it, and the candidate 1,095 returns 2,042,297, which
is upward and does not. At the original registration the two coincided, so the
row's own worked example does not discriminate. The registered ceiling is what
this repository's practice already takes — hole #11's figures are written "at
the registered 600-call ceiling" and `tools/measure-run-limit.mjs` computes it
that way — and it is the reading that keeps the registered triple internally
coherent: a token ceiling derived from a call ceiling the row did not register
is a ceiling for a run length no version runs.

---

## Item 4 — §2.2: what `core[]` carries when the acceptance set could not be run

**Site.** The `exec.accept` row of §2.2's event table: "**`core[]` holds one
entry `{test_id, passed}` per independently failable core assertion of the
task** (§4.5-c), so its length is that assertion count and is constant across
the submissions of a run".

**Proposal.** Add: where the acceptance set could not be run at all — a tree
that does not build leaves the core runner nothing to report — `core[]` carries
every one of the task's registered assertions with `passed: false`. The length
is therefore constant in that case too, and `green` is false because an entry
failed.

**Ground.** 0.7's pilot found the harness emitting an empty `core[]` for exactly
that state, on one run of twenty (audit §196). The section fixes the length and
says nothing about the case, so a harness picked one, and two readers then took
the empty list for a green distance of 0: §2.3's distance counted its failing
entries and got zero, and the harness's own stall counter read that as progress
and fired a hint one submission late.

**The alternative, named rather than left implicit.** The section could instead
say the state cannot arise, by making a submission that does not build not an
acceptance at all. That is a larger change — §0.3 already requires the build for
green, and V's Steps to Green and the regression rate read submissions — and it
is not proposed. **Review question: is "every assertion failing" the right
content, or should the entry carry a distinguishable "not run" that consumers
read separately?** The proposed form is the one the harness now writes.

---

## Item 5 — WITHDRAWN FROM 0.8, CARRIED TO 0.9

**Withdrawn at audit §209.** The row states in its own words that it fixes the planning shares — “a planning value is an assumed value … fixed now because §0.2-4 refuses a sizing taken on data that does not exist yet” — and that sentence governs all four of p₁, p₂–p₄, u₀ and v₀. Making two of them provisional cannot be written without rewriting it. The measurement stands in the carry-forward record and 0.9 takes the row with that sentence in view.

## Item 5 as originally proposed — §6.4's s_trap row: u₀ and v₀

**Site.** The two sentences that register them: "**u₀ = 0.5 is registered as the
planning assumption**" and "**v₀ = 0.6 is therefore registered as the second
planning assumption**, which requires that at least a tenth of a framework's
trap runs stop at step 1 rather than going further down the ladder".

**Measurement (audit §202).** 0.7's trap arm at react under C2, eight runs:

| | measured | registered |
|---|---|---|
| u (unaided share) | 0.25 | 0.50 |
| v (at most ladder step 1) | 0.25 | 0.60 |

The ladder step distribution was two runs unaided and six at step 3. **No run
stopped at step 1** — the premise v₀ was registered to secure — and that is why
v equalled u. At those shares the registered total of 60 trap task-seeds
delivers 12 for R2 and 9.6 for R3 against n_min = 20, and would need about 100
and 125.

**Proposal.** Give the row the two-part form §6.4 uses where a value has a
source: u₀ and v₀ are registered provisionally and **re-derived at Stage 4 from
the trap arm's own shares**, with the registered total following from the row's
existing arithmetic. The direction rule is the one item 2 proposes for run_limit:
a re-derivation takes effect at the next version's registration.

**Why not simply register 0.25 and 0.25.** Eight runs at one framework, one
condition and one model is thin evidence to triple a cost line §10 pays for, and
the shares are a property of how often the ladder fires, which §2.3's own knobs
move. Registering the measured figures as fixed would put a number with that
provenance behind the largest single item in §10's cost column.

**Why not leave the row alone.** Because the arm measured both shares at half
their assumptions and the sizing rests on them. A row whose sizing is known to
miss and which says nothing about it is the state §6.4's preamble calls blank
delegation.

**Review question.** The two-part form makes the trap block's size a function of
a Stage 4 measurement, and §10 costs the panel before Stage 4 runs. Does the
row need a ceiling on what the re-derivation may ask for?

---

## Item 6 — WITHDRAWN FROM 0.8, CARRIED TO 0.9

**Withdrawn at audit §209.** The four rows the branch would reach carry a (iii) that says of itself that a (iii) names a branch and does not describe it, and each records having once held a branch's content in full and having been repaired. Writing the state into them reinstates the defect they record. The fifth round also found the widening reaches θ_sat and d_min / d_near, which the draft had not named, and leaves §3.5's closed list of C-mix no-verdict states short one. 0.9 takes hole #14 with that map.

## Item 6 as originally proposed — hole #14: a stand-in state for every row that reads pilot runs

**Site.** §2.3's stand-in branch, which reaches N_stall, N_idle, n_sub and
run_limit's ceilings, and the §6.4 rows that read Stage 4 pilot runs and
register no such state: ε_mix and σ_pull ("the Stage 4 single-FW pilot runs the
check") and the K knot rows ("Stage 4, on the multi-FW slice of the pilot").

**Proposal.** Register the stand-in state once, in §2.3, as a property of **any
row whose value a Stage 4 pilot supplies**, with the record's destination named
there; the rows that read pilot runs reference it rather than each carrying a
branch. A pilot that ran any registered value at a stand-in touches every
population a run at that stand-in would have entered or left, and which rows
those are follows from what the stand-in changes about a run.

**Ground.** Found by the third review of the 0.7 draft (audit §189). 0.7 states
the limit in its own words rather than leaving it to be inferred, which is why
it is a carried item and not a defect.

**Alternative.** Require every Stage 4 pilot arm to run at registered values and
say what a version does when one did not. 0.7's own pilots make this the
cheaper rule than it looks: p5, p6 and p7 all ran at registered values, and
`run.knobs` makes a departure mechanically visible. **Review question: which of
the two?** The first is proposed because the second forbids a state the harness
can still produce.

---

## Item 7 — §13-11: whether a run a harness fault stopped should leave the denominators

**Proposal.** 0.8 carries the question again, in its own §13, **with the
evidence that has accumulated**: across 0.7's three Stage 4 arms — forty-four
runs at p5, p6 and p7 — `run.end.stop_reason` recorded **zero** `harness_fault`
stops. The disposal rule has therefore never fired on a real run since 0.7 made
it recordable.

**Ground for not deciding it.** Taking such runs out was drafted for 0.7 and
withdrawn because every quantity with a denominator reads the disposal and the
reader list did not close (audit §190). Nothing since has closed it, and the
population that would settle it is empty. A rule changed on no instances is a
design decision after no results, which is worse than one after results.

**What 0.8 adds.** The count, and the reader list 0.7's reviews assembled, so
the next version does not rediscover either.

---

## Item 8 — WITHDRAWN FROM 0.8, CARRIED TO 0.9

**Withdrawn at audit §210.** Marking which core assertions carry the norm means shipping the implementation the marking is made against, and that implementation is a §4.5 deliverable that has to be withheld — publishing an implementation that fails the norm publishes the norm. Withholding it contradicts three clauses at once: §9-4 ends its withheld list with **“and no other member is withheld”**, §2.4 says of §4.5's deliverables that **“the harness-held core acceptance set is withheld and the rest are not”**, and §2.4 owes **what is published in place of each** withheld member, which no section supplies for this one. That last is a design decision — what stands in public for an implementation built to fail a norm — and no clause of this document has it.

**What 0.9 starts from.** The subset is real and measured: every selected trap task carries the per-assertion result, and §4.5's enumeration, §9-4's list, §2.4's published-in-place clause and a framework-version pin are the four sites a version taking it must reach.

## Item 8 as originally proposed — hole #18: which core assertions carry a trap task's targeted norm

**Site.** §4.5-c's deliverable: "the **core** tests are held by the harness,
never present in the working tree, and are what `exec.accept` runs (§2.2)".

**The gap.** §5.2-R gives R4 the view "apply it correctly" and R5 "do not
over-apply". Deciding either needs to know whether **the targeted norm** holds on
the run's artifact. The trace does not carry that and must not — an attributor
reading it off the trace would be reading the answer. §4.5-c defines the core
acceptance set without saying which of its assertions carry the targeted norm,
and §4.3 defines the trap without naming that subset. On the synthetic sample
the generator plants it, so the gap only appears when the attributor meets a run
a model produced — which first happened at 0.7's trap arm (audit §201).

**Proposal.** §4.5-c gains, for a Trap task: the deliverable includes the
**norm-carrying subset** of the core assertions — those the task's negative
control fails — recorded per framework with the measurement that established
it, and §5.2-R's R4 and R5 read the targeted norm off that subset and not off
the whole core set.

**Ground.** §4.3 authors a trap so that an implementation which never thinks
about the norm passes everything visible and fails the core set, and
`tools/measure-trap.mjs` measures that claim per assertion rather than per run.
The assertions that catch the negative control are exactly the norm-carrying
ones. Every selected trap task already carries the measurement. Reading the
whole core set instead lets an unrelated assertion decide R4: at 0.7's arm a run
whose norm held while another assertion failed would have been attributed to R4,
and the instrument's controls hold it to the subset.

---

## What this draft does NOT propose

- **A change to R1's marker.** 0.7's trap arm attributed a green unaided run to
  R1 because R1's view is the absence of a query in the unhinted phase and a
  model carrying the norm from training applies it without querying. That was a
  defect in the CALLER — `tools/attribute.mjs` states that survival is the
  caller's question — and it is fixed in the instrument (audit §201). The marker
  itself is left alone: with survival decided first, an unqueried, unhinted,
  non-green run is one that did fail, and "did not look" is the reading the
  section's own view gives.
- **Anything about the four Stage 4 checks 0.7 could not execute.** Catalog
  acceptance, C-mix and L1 saturation want conditions and task types no 0.7 arm
  ran. They are absences of a stage, not holes in a section.
- **The ten open holes outside this scope.** They stay in
  `docs/AOI-spec-0.6-holes.md` with their audit references.

---

---

## Decisions taken on this draft s four review questions (2026-09-26)

1. **Item 2** — the take-effect clause goes **on the run_limit row**, not in
   §0.2-4. Narrow placement keeps the review surface small; the cost is that
   §2.3 s ladder knobs, which are also re-derived at Stage 4, gain no such
   clause. That cost is recorded here rather than left to be discovered.
2. **Item 4** — an ungradeable entry carries **every assertion with
   `passed: false`**. The distinguishable third state is not taken: `passed` is
   a boolean in the frozen 0.7 schema, so it would be a structural change
   reaching every consumer in §2.3, §0.3 and §6.1.
3. **Item 5** — the s_trap row takes the **two-part form and re-derives u₀ and
   v₀ at Stage 4**. The measured 0.25 / 0.25 are not registered as fixed:
   eight runs at one framework, one condition and one model is thin evidence
   to triple the largest item in §10 s cost column.
4. **Item 6** — the stand-in state is **registered once in §2.3** and the rows
   that read pilot runs reference it. Forbidding stand-in arms outright was not
   taken: the harness can still produce the state, and a spec that forbids what
   an instrument can do leaves the instrument s output unclassified.

---

## What each item reaches beyond its own site

Checked against §0.4 s *registry-value list* and §6.4 s declared counts, because
a proposal that moves a value moves whatever that list sends a reviser to.

- **Item 1 (token ceiling).** **CORRECTED while reviewing the body.** The digit **2,000,000 appears THREE
  times in 0.7, all of them on the run_limit row** — the count above said once,
  which came from a line-grep on a document whose rows are single lines tens of
  thousands of characters long, so three hits on one line read as one. No other
  SECTION restates it, which is what the grep actually established. Two of the
  three were live restatements of the registered value: the rejected
  cumulative-context argument divides by it, and the row’s worked example
  multiplies 600 by about 3,300 to reach it. **Moving the registered value left
  both standing at the value it replaced**, and the body now states each as a
  relation rather than a digit (audit §205). But **§0.4 s
  registry-value list has no entry for run_limit s own registered values.** It
  names run_limit only under `n_sub` ( `n_sub` moves … run_limit s own (iv),
  §2.3 s ladder-paced pair constraint… ). So a reviser moving a ceiling is sent
  nowhere, which is the state that list exists to prevent. Recorded as **hole
  #19**. What the move actually reaches: §2.2 s `aborted` disposal (which runs
  end that way), §7.5 s gate evidence row (the ceiling-stopped share), and the
  run_limit row s own (iv). In 44 runs across 0.7 s three arms the token ceiling
  never bound, so the reach is small in practice and unwritten all the same.
- **Item 5 (u₀ and v₀).** These **are** on the registry-value list, which says a
  change to them moves **the trap block s C2 arm — n_trap × s_trap — and
  therefore every closing region σ_pull registers**. The two-part form must
  therefore be drafted with σ_pull s closing regions in view; a re-derivation
  that moves s_trap moves them too. This is the item with the longest reach.
- **Items 2, 3.** Edits inside existing clauses of one row. No declared count
  moves: the s_trap and run_limit rows already carry (ii), (iii) and (iv)
  markers, so §6.4 s declared fifty-one data rows, forty-six (iv)-carrying rows
  and forty-eight markers are untouched — to be re-checked once the body is
  written, since a new bold (iv) anywhere would move two of those three.
- **Item 4.** §2.2 s `exec.accept` row. The 0.7 schema already admits the
  proposed content, so `schema/aoi-trace-0.7.schema.json` stays frozen and 0.8 s
  schema inherits it unchanged on this point.
- **Item 6.** §2.3 gains the registration; ε_mix, σ_pull and the K knot rows
  gain a reference each. Whether a reference counts as a marker for §6.4 s
  declared counts is settled when the body is written, by running
  `tools/check-sweeps.mjs` and re-reading the preamble s own declaration.
- **Item 8.** §4.5-c s deliverable list. §4.5 is referenced by letter elsewhere
  ( §4.5 s deliverables reach a lettered member past `e` ), so adding content
  to (c) rather than a new letter leaves those references intact.

**Verification.** All twelve sentences this draft quotes were checked against
`docs/AOI-spec-0.7.md` and every one is present verbatim once markdown markup
is normalised.

## Departures of the body from this draft

The body is `docs/AOI-spec-0.8.md`. It differs from 0.7 at **nine lines**: the
three header lines, and one line for each of §2.2’s `exec.accept` row, §2.3’s
stand-in branch, §4.5-c’s deliverable, §6.4’s s_trap row, §6.4’s run_limit row
(which carries items 1, 2 and 3) and §13’s item 11. No other line moved.

**1. Item 1’s note went into the registered-value column, not the calibration
column.** The calibration column already holds the derivation; the row is
written per registered value, and a note about which value moved and on whose
pilot belongs beside that value.

**2. Five phrases had to be rewritten at the site, because the prose the draft
proposed moved four of §0.4’s registered sweep figures.** Written out as
ordinary prose the insertions added “two consumers”, “two stages”, “list
above”, “four above” and a “report … carries” construction, which took C2 from
519 to 521, P1 from 69 to 70, P5 from 5 to 6 and R1 from 34 to 35. **The fix is
§0.4’s own: stop writing the countable form rather than restate the
declaration.** The consumers are now named (§2.3’s distance and the harness’s
stall counter), the stages are named (R4 and R5), the two positional references
are replaced, and the “report” wording is dropped. **No declared figure was
changed**, and `tools/check-sweeps.mjs` returns all seventeen checkable
expressions as declared against the body.

**3. Item 2’s clause states the cost of its own narrow placement.** The draft
recorded that putting the take-effect rule on the run_limit row leaves §2.3’s
Stage 4 re-derivations without it. The body says so in the clause itself — “the
rule is written on this row and not in §0.2-4, so §2.3’s own Stage 4
re-derivations do not inherit it” — rather than leaving a reader to notice the
asymmetry.

**4. The trace schema does not advance, and the header says why.** §2.1’s
criterion is whether a consumer written against the old version would read the
new traces incorrectly. Item 4 changes what `core[]` carries in one state, and
a 0.7 consumer reads the filled entry correctly — more correctly than it read
what 0.7’s harness produced. `schema/aoi-trace-0.7.schema.json` stays frozen
and 0.8 names it.

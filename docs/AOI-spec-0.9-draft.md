# AOI 0.9 — draft

**Opened 2026-10-18. Base: `docs/AOI-spec-0.8.md`. Adopted 2026-11-12 (audit
§236): `docs/AOI-spec-0.9.md` is canonical and supersedes 0.8.** It carries
items 1, 2 and 4 and two provisional figures after five review rounds (blocking
findings 1/1, 1/1, 0/0, 0/0, 0); item 3 with question 5-A, and question 5-B,
are carried to the next version (see "Carried to the next version"). What
follows is the record as drafted; the "In the body" section is its current
account.

0.9's scope is **what part (b) of Stage 4 needs in order to run at a registered
configuration**, and nothing else (user's decision, audit §223). Part (b) is
the first time the index compares frameworks, it costs about $560 at
slice_model, and today it would run on choices no version registers: the model
part (a) runs at, the request every call is sent with, an N_idle no version
recorded, a task set 0.8 did not freeze, and ceilings that 0.8's own pilot
moved. Each of those is an item below. The other open holes, and the
carry-forward items that do not bear on (b), stay shut — 0.8's drafting showed
what reviewing items with no evidence together costs (eight rounds for eight
lines, audit §213).

**Every item is a PROPOSAL and stays one until it is in the body.** Each names
its site by the sentence it attaches to, and that sentence has been read. The
body text is not written here: each item carries the design question the user
decides first, with options and a recommendation (the repository's rule for
semantics, frozen artifacts and spec text).

**Decided 2026-10-18, every question as recommended:** 1-A slice_model only;
2-A the request configuration is part of §9-4's harness member, no schema
change; 2-B effort high; 3-A re-take the ladder calibration on the frozen
scaffolds (p10 again, about $25, in November) and register what it returns;
4-A the tolerance form; 5-A a re-derived ceiling takes effect at the next
version; 5-B the token multiplier is the call ceiling the same derivation
returns; 5-C the figures come from the re-take. The proposed texts at the end
of this document follow those decisions. They carry no figures: items 3 and 5
register numbers the re-take returns.

**What §223 changed under this draft.** The frozen scaffolds of
`tools/scaffolds/` mean a run now meets the panel's framework version; before
them every react Stage 4 arm, p10 included, ran at react 19.3.0 (audit §223).
§9-4 already freezes "the starting repository each task is handed over in, and
the declaration of the build outputs and dependency lock artifacts its tooling
writes into that repository", so §223 was the instrument catching up with the
document and needs no item here. It does bear on items 3 and 5, whose evidence
p10 is.

**In the body (2026-11-12; audit §230, own pass §231, review rounds §232 to
§235).** `docs/AOI-spec-0.9.md` is built from the 0.8 text by exact
replacement, every site asserted to occur once. After the fourth review round
**twelve lines differ from 0.8**: the three header lines, §0.4's slice_model
entry, §2.1's map of what `harness` covers, §4.5-c, §6.4's n_FW / n_model row,
the N_idle row, the run_limit row, §9-4, §12's Stage 2 row and §12's Stage 4
row.
The line count is unchanged, and `check-sweeps` returns every declared count as
declared. u₀ and v₀ keep their planning values (user, 2026-11-12). Item 6 has
no body text — the specification names no model (§6.4's n_FW / n_model row);
the panel file carries it. **What 0.9 carries: items 1, 2 and 4, and two
provisional figures.**

**The first round (§232).** Both reviews found, independently, that 0.9
registered figures from a pilot its own item 3 assigned to the next version,
and that item 3's reach was again wider than its lines. **D1-B: item 3 and
question 5-A are withdrawn to the next version, and hole #15 stays open.**
**D2-A: Derivability reaches the whole interface the core set reads — module,
export form, and where in the page it looks — with the tolerance remedy
reaching all three, and requires what the prompt says is handed over to be in
the starting repository.**

**The second round (§233).** One review found the pilot named as run "at the
values 0.8 registers and at 0.9's slice_model", which read literally runs at two
models — 0.8 registers a slice_model too. The other found the figures' status
undecided, and the license cited for them a prohibition: §2.3 forbids carrying
a value across a version boundary from a pilot that did not run at the
registered values, and grants nothing. Read as resolved, the figures met three
sentences: §2.3's stand-in branch (a pilot run at 30 and 2,000,000 leaves 10 and
920,100 standing, not re-derived), §2.3's "a between-version revision to either
row arrives before the version's Stage 4" (0.9's own part (a) resolves them),
and §0.2-4 (the token figure came from a multiplier written after the pilot
ran). Read as provisional — §6.4's registered column is the provisional one —
every sentence holds. **D3-A: both figures are provisional, chosen at the
version boundary from the pilot run at 0.9's slice_model with the three ladder
rows and run_limit's ceilings at 0.8's values, and 0.9's own Stage 4 resolves
them in §2.3's order before its part (b) runs.** **D4-A: question 5-B, the token
multiplier, is withdrawn to the next version with item 3** — at 0.9's
slice_model the call ceiling does not fall, so hole #16 does not bear on part
(b), and the new multiplier's ripples (the lowering trigger, and three
sentences that say the ceilings are what the wall-clock buys) go with it.

**The third round (§234): no blocking finding from either review.** The fixes:
in this document the subject under test is the framework, so §4.5-c says "the
working tree" and "an agent"; the tolerance is bounded — the module is one the
prompt or the starting repository names, and only the export's form and the
place in the page take every reading left open; the handed-over requirement
joins "A starting baseline" as a sentence about the starting repository, not a
constraint on the split; N_idle's cell says 0.9's own Stage 4 confirms or
lowers 10 and cannot raise it (§2.3's upward path is a re-registration at the
next boundary); the figures' pilot is named with the request configuration §9-4
freezes and the token figure with its converging runs; "provisional" leaves the
run_limit cells (it implied 600 was not); part (a)'s insertion leaves 0.8's bold
label alone; and slice_model's glosses in §6.4 and §12's Stage 2 row name part
(a)'s pilot, raised in two rounds. Declined: the historical "the unit changed"
sentences (still true, and 0.9's own Stage 4 re-derives 10), and the
"Provisional (v0.6)" column header (carried through 0.7 and 0.8 with later
values).

**The fourth round (§235): no blocking finding again, from either review.** The
fixes: slice_model's row said "frozen before the slice runs" in three places,
which part (a) running first at slice_model made too late — all now "before any
Stage 4 run", the calibration column's own words, with the post-hoc sentence
extended to part (a)'s values; §0.4's insertion had taken `excluded@v`'s "it",
and moves after it; the interface sentence excludes Comprehension (whose
interface is §4.5-e's answer object) and is written as an obligation; the
module may be named by the starting repository, which the sentence now says
counts beside the visible specification; `harness` covers the request
configuration in §2.1's map, which the header's claim about `harness@v` needed;
the token figure is called a boundary choice and not the calibration column's
derivation; and the header, part (a)'s gloss, §9-4's clause and the rationale
sentence are reworded. Declined: §6.1's and §7.5's "whose feature the scaffold
lacks" for Generation (still true: the files a prompt names are libraries, not
the feature).

**What 0.9's provisional figures require before part (b).** 0.9's Stage 4 part
(a) runs the ladder calibration at 0.9's registered values (n_sub 10, N_stall 3,
N_idle 10, run_limit 60 minutes / 920,100 / 600) at slice_model, on the frozen
scaffolds and the repaired task set, and resolves the rows in §2.3's order; the
pre-registered checks of part (a) run at the same values.

**Departures from the proposed texts**, each recorded:

1. **Item 1** drops the unaided share from what part (a) reads (s_trap is fixed
   now and u₀ a planning value), and drops "recorded as run and read by none",
   which named no destination for the record.
2. **Two run_limit sentences are rewritten for the figures**: the cumulative-
   context reading no longer restates a digit ("as many calls as τ_max divides
   into it"), and the rationale sentence says what 600 and 920,100 each are.
3. **The pilot behind the figures ran under C2 alone**, and the token ceiling
   binds every condition; 0.9's C1 runs at τ_max supplied at most 53,112 per
   run. The prompt cache outlives a run by five minutes, so the token count
   depends on run order (p22's C1 runs: 1,703 to 53,112). Recorded, not changed.
4. **Item 4's evidence names no framework**, as the body names none elsewhere.

---

## Item 1 — Hole #21: name the model part (a) runs at

**Site.** §12, Stage 4 row, the opening of part (a): "**(a) Single-FW**: execute
the pre-registered checks (§11) — catalog acceptance first, …". Part (b) names
its model at "every framework of the panel, at slice_model (§6.4)"; part (a)
names none. Stage 2's row defines slice_model as "the member of that set the
Stage 4 multi-FW slice runs at".

**Evidence.** p1–p7 (305 runs) ran at `claude-haiku-4-5`, outside the frozen
model set. The rows part (a) resolves read model properties, and one of them
reversed at slice_model: the call ceiling's candidate went from 1,095 (upward)
to 251 (downward) (audit §218).

**Proposal.** Part (a) runs at slice_model, as part (b) does — the practice
since audit §215. A pilot run outside the version's model set is evidence no
row of §6.4 reads, and the version records that it ran.

**Question 1-A.** slice_model only, or "slice_model or another member of the
model set"? *Recommended: slice_model only* — the rows part (a) resolves exist
to govern the scored slice, and the slice runs at slice_model.

---

## Item 2 — Hole #22: register the request configuration

**Site.** §9-4's list of what is frozen, at its harness member ("The harness,
the sealed corpus, …"), and §2.1's run header, whose `model` stamp is a name and
a version and whose frozen schema closes it there.

**Evidence.** Until audit §215 the harness sent no thinking and no effort, so
each model ran at a server default. The harness now pins a configuration per
model (`REQUESTS` in `tools/harness.mjs`: slice_model `claude-opus-5` at
thinking adaptive, effort high, 32,000 output tokens, 900 s per call), refuses
a model it does not configure, and records the configuration in each ledger
entry. The harness digest every trace stamps already covers that table,
because it is part of the harness's own text. p9 measured what the setting does
on one cell: at effort medium a call cost about half, and the run did not go
green where high did (audit §216).

**Question 2-A.** Where the configuration is registered.
- **(i) As part of §9-4's harness member** — the request each model is sent
  with is frozen with the harness, the harness must send it rather than inherit
  a server default, and an override such as `--effort` is a measurement lever
  no scored run uses. No schema change: the harness digest in every trace
  already identifies it. *Recommended.*
- (ii) As a field of §2.1's run header — every trace carries its configuration
  explicitly. The schema is closed, so this advances it to a new version, which
  0.8 avoided.

**Question 2-B.** Whether effort `high` is registered as the value. *Recommended:
yes* — it is what every slice_model arm since §215 ran at, and p9 showed medium
changes what a cell measures, not only what it costs.

---

## Item 3 — Hole #23: a criterion that resolved on a pilot goes somewhere

**Site.** §6.4's N_idle row: "| N_idle (agent steps without a submission before
the ladder fires, §2.3) | 30 | Stage 4 single-FW pilot, on the observed
distribution of agent steps to first submission | …", and the carry-forward
record's list of rows.

**Evidence.** The criterion resolved at 13 on 0.7's pilot (haiku) and at 14 on
0.8's (p10, slice_model); no version registered, carried or declined either,
and 0.8's §6.4 is byte-identical to 0.7's.

**Proposal.** A version's carry-forward record carries a line for every row its
pilot read — the rows that stood and the rows that resolved — and the next
version either registers a resolved value or declines it with a reason (§12,
or §6.4's preamble).

**Question 3-A.** What 0.9 does with N_idle = 14.
- (i) Register 14 from p10 as it stands.
- (ii) **Re-take the ladder calibration on the frozen scaffolds first** (p10
  again, about $25), and register what it returns. p10 ran at react 19.3.0
  (audit §223), and 0.9's registered values are what part (b) runs under.
  *Recommended* — a small arm against the evidence base of a $560 one, and it
  re-derives item 5's figures from the same traces.
- (iii) Decline, with the reason recorded, and keep 30.

---

## Item 4 — Hole #24: the interface a core assertion reads is part of what must be derivable

**Site.** §4.5-c's first constraint: "**Derivability**: every core assertion must
follow from the visible task specification — the prompt together with the
shipped tests — so that "repair it to green" is a solvable instruction rather
than a search against a hidden oracle."

**Evidence.** 0.8's task set broke this constraint without the constraint
naming the way: all 147 react, solid and angular mounts imported the subject's
component by name, and no prompt or shipped test said so; at slice_model the
first submission failed whole on `export default` in 29 of 30 C1 runs of
t-note-list (audit §220). §221 made every such mount read either export form,
guarded by `check-tasks`; the re-taken saturation arm went from 1/28 to 40/40
(audit §222).

**Proposal.** Derivability covers the interface the core set reads from the
subject's tree — the module and the form of its export — and where the visible
specification leaves a form open, the core set accepts every form it leaves
open. That is the form §221 applied; the task set it produced becomes 0.9's
frozen task set.

**Question 4-A.** *Recommended: the tolerance form above* (what is applied and
measured). The alternative — the prompt states the export form — changes every
prompt and every paraphrase variant, and would need its own check.

---

## Item 5 — Holes #15 and #16, carry-forward item 1: run_limit at slice_model

**Site.** §6.4's run_limit row: the registered column, "**60 minutes wall-clock /
2,000,000 newly supplied-or-generated tokens / 600 tool calls per run**,
whichever binds first", and (iv) at "…and "passes" is stated of the registered
values and not of every version, the ceiling being re-derivable downward: …".

**Evidence (p10, audit §218; carry-forward "After adoption").** API seconds per
invocation at p90: 14.36, so sixty minutes buys **251** invocations, under the
registered 600 — (iv)'s lowering case. The token candidate is 600 × p90 =
1,491,911 at the registered call ceiling, or 251 × p90 = **624,116** at the
candidate. §2.3's ladder-paced bound at 251 caps N_idle at 18; the criterion's
14 is inside it. The costliest cell part (b) runs, t-due-dates, used 78 API calls
and 409,820 (p8) and 476,154 (p10) newly supplied-or-generated tokens on its
two green runs — input plus cache creation plus output, the count
`tools/measure-run-limit.mjs` takes — inside either pair.

**Question 5-A — hole #15, when a re-derived ceiling takes effect.**
*Recommended: at the next version* — 0.8's pilot derives, 0.9 registers, 0.9's
runs execute under it — which is §0.2-4's order. 0.8 tried writing this and
withdrew it (audit §208) because the sentence made §2.3's ceiling-falling repair
unreachable inside the deriving version; the body text has to keep that repair
reachable, so it is written against §2.3's resolution order and §12 Stage 4(a)
together.

**Question 5-B — hole #16, the multiplier.**
- (i) The registered call ceiling of the deriving version (600 → 1,491,911) —
  what the carry-forward record decided while the call ceiling was not moving.
- (ii) **The call ceiling the same derivation registers (251 → 624,116)** —
  the two ceilings are both "what the wall-clock buys", and once the call
  ceiling moves, a token ceiling sized for 600 calls describes a run the
  version no longer allows. *Recommended.*

**Question 5-C.** Whether the figures come from p10 as it stands or from the
re-take of Question 3-A (ii). *Recommended: the re-take*, for the same reason.

---

## Item 6 — the model set moves to the 5.5 generation (decided 2026-11-10)

**Site.** The panel's model set and §6.4's n_FW / n_model row, whose slice_model
is "a named member of the version's model set, registered in this row as an
identifier", set with the panel and "frozen before any Stage 4 run".

**Decision (user's B, audit §227).** 0.9's model set is `claude-opus-5-5`
(slice_model) and `claude-sonnet-5-5`, in the places `claude-opus-5` and
`claude-sonnet-5` hold in 0.8's — the panel's own ground, one frontier model and
one a tier below in one lineage, carries over unchanged. At unchanged tokens a
slice_model call costs 0.666 of what it did (the 5.5 models read their cache at
0.05x input), and the re-takes items 3 and 5 already wait on are where the
change lands: p10 and p13 run once, at the new slice_model. What moves with it:
p12's θ_sat verdict is slice_model's and is re-taken; every figure items 3 and 5
register comes from the 5.5 re-takes; item 2's request configuration is
written for the 5.5 models (pinned at their predecessors' — adaptive, high,
32,000 — in `tools/harness.mjs`, where `claude-opus-5-5`'s server default
effort is medium). The panel file is moved before the re-takes run, so that
each is at the version's slice_model when it runs.

---

## Waiting on p13

**u₀ and v₀** (carry-forward item 5) are not opened yet. p13 ran — the trap arm
at slice_model on the frozen scaffolds, with §3.1's removal applied — and
returned u = 0.5 and v = 0.625, both at the registered planning values. **They
are not evidence** (audit §224): the four unaided runs are exactly the two sound
tasks' and the four hinted runs exactly the two tasks that were not handed the
tree their prompts promise (t-reload-key's service, t-remove-while-loading's L4
starting tree). The arm is re-taken on the repaired tasks — proposed beside
November's p10 re-take — and this item is decided on that.

**Re-taken (p21, audit §229)** at `claude-opus-5-5` on the repaired tasks: u = 1
and v = 1, eight of eight unaided and green at the first submission. At the
registered 60 every stage clears (R1 240, R2 48, R3 38.4 against n_min 20), so
the planning values u₀ = 0.5 and v₀ = 0.6 are conservative and not binding.
**Open question (u₀, v₀):** whether 0.9 keeps the planning values or registers
what the arm measured. Eight runs at the ceiling measure the arm's floor, not the
share a weaker model of a later version would show, and a share of 1 would
size the trap arm at its minimum.

**What §224 adds to item 4.** The same Derivability gap had a second shape: a
prompt naming a file under `src/lib/` as already in the tree, whose content the
core set reads, while the run was handed the bare scaffold (three Generation
tasks and a selected trap), and an L4 trap whose pair spec had lost its
starting tree. Both are repaired in the task set, and `check-tasks` holds both;
whether item 4's sentence should name the handed-over tree as well as the
export form is a question for the body review.

**What §227 adds to item 4.** Two more shapes, both in t-due-dates, the cell
that carried most of part (b)'s quote. A value the core set fixes — the day the
page treats as today — which the prompt says is "fixed in `src/lib/plan.ts`"
and no starting tree held: repaired by handing it over, and held by a
`check-tasks` rule (a value the core set fixes and the reference defines
reaches the subject). And a marker the prompt puts on the row while the core set
reads it only below the row: decided as the tolerance form this item proposes —
the core set accepts both placements the prompt leaves open. Every t-due-dates
run before them, of every model, failed that one assertion at every
submission. The body sentence names the interface a core assertion reads; these
are two more members of it: the values it fixes, and where in the page it
looks.

## Proposed texts

Each is written against the 0.8 sentence quoted as its site. Bold marks the
inserted words as the body marks a revision's own; "(0.9)" dates the clause as
0.8 dated its own.

**Item 1 — §12, Stage 4 row.** Replace "**(a) Single-FW**: execute the
pre-registered checks (§11)" with:

> **(a) Single-FW, at slice_model (§6.4) as part (b) is** — **named at 0.9:
> the part named no model while the rows it resolves read properties of one —
> run_limit's latencies and tokens, the steps N_idle reads, the unaided share
> s_trap rests on — and a pilot run at a model outside the version's set is
> evidence no row of §6.4 reads, recorded as run and read by none** —: execute
> the pre-registered checks (§11)

**Item 2 — §9-4.** Replace "The harness, the sealed corpus," with:

> The harness — **together with the request it sends each model of the
> version's set: whether the model thinks, at what effort and under what output
> ceiling, sent on every call rather than left to a server default, which a
> server change would move under an unchanged stamp; a lever overriding it
> measures the lever and no scored run uses it (0.9)** —, the sealed corpus,

**Item 3 and question 5-A — §12, Stage 4 row, after the clause "…**the order
being normative there and this stage being where it is executed**, which is
what §2.3 and §6.4's run_limit row both mean by "at Stage 4" and which this
clause named a stage for without naming a step inside it."** Insert:

> **What the order returns governs the next version and not the one whose
> pilot ran it (0.9)**: every value it resolves, every ceiling it re-derives
> and every value a repair of §2.3 places is a candidate of that version; the
> version's registered values stand for its own runs; and the next version
> registers each candidate or declines it with its reason, the record of this
> part carrying a line for every row the order read — those that stood as well
> as those that moved. **§2.3's repairs therefore act on candidates, which is
> what keeps them reachable**: the ceiling that falls is the candidate ceiling,
> the ladder-paced bound is re-checked against it, and the N_idle a repair
> lowers is the candidate N_idle — 0.8 drafted the take-effect rule without
> this and withdrew it, because a ceiling that could not fall inside the
> version left the ceiling-falling repair with no antecedent (audit §208).

with two consequential edits, which the ripple map §208 left names: §2.3's
repair record, "where either constraint's repair fires and lowers a registered
value" → "**where either constraint's repair fires and lowers the value the
order carries for a row**"; and §6.4's run_limit (iv), "the ceiling being
re-derivable downward" → "the ceiling being re-derivable downward **for the
next version (§12)**". §12's sentence that §2.3 and the run_limit row mean the
same by "at Stage 4" stays true and is not edited: the order is still executed
there.

**Question 5-B — §6.4's run_limit row, calibration column.** Replace "for the
token ceiling that call ceiling times the p90" with:

> for the token ceiling **the call ceiling the same derivation returns** times
> the p90

(iv)'s "the token ceiling to that ceiling times the p90", which follows "the
call ceiling moving to what the wall-clock buys", already reads this way and
is left as it is.

**Item 4 — §4.5-c, Derivability.** After "…so that "repair it to green" is a
solvable instruction rather than a search against a hidden oracle." — the
§4.5-c occurrence; §2.2 restates the constraint in nearly the same words by
naming §4.5-c, and stays true without an edit — insert:

> **The interface the core set reads from the subject's tree is part of what
> must follow — the module it imports and the form of its export — and where
> the visible specification leaves a form open, the core set accepts every
> form it leaves open rather than one of them (0.9)**: 0.8's task set read every
> react, solid and angular component by its named export while no prompt or
> shipped test said so, so a subject that wrote the default export failed every
> core assertion at once and repaired nothing but the guess at its next
> submission — a guess vue's and svelte's single-file components never face,
> which made it a framework-dependent charge on every quantity that reads a
> first artifact.

**Figures, after the re-take.** §6.4's run_limit registered column (call and
token ceilings) and N_idle's registered value, each with the re-take named as
its source.

**The re-take returned them (p20, audit §229)** — p10's arm again at 0.9's
slice_model `claude-opus-5-5`, on the frozen scaffolds and the repaired task
set, twenty runs, every one green at its first submission:

| Row | 0.8 registered | p10 (claude-opus-5, 0.8's pilot) | **p20 (claude-opus-5-5) → 0.9** |
|---|---|---|---|
| N_idle | 30 | resolved 14 | **resolved 10 → registered 10** (3-A (ii)) |
| call ceiling | 600 | 251, downward | **680, upward → 600 stands** ((iv) moves it downward only) |
| token ceiling | 2,000,000 | 624,116 at 251 | **600 × p90 = 920,100, downward → 920,100** (5-B (ii): the call ceiling the derivation registers is 600) |
| wall-clock | 60 minutes | — | 60 minutes |
| n_sub, N_stall | 10, 3 | below bound | below bound (1, 1) → 10, 3 stand |

The ladder-paced bound at N_idle 10 is (10 + 3) × 10 + 10 = 140, inside 600.
The call ceiling's direction reversed twice across one generation of
slice_model (1,095 up at haiku, 251 down at opus-5, 680 up at opus-5-5): the
ceiling is a property of the model the version runs at, which is what 5-A's
next-version rule exists for.

## Carried to the next version

**Item 3 and question 5-A — hole #15, when what a pilot returns takes effect**
(withdrawn at the first review round, user's D1-B, audit §232). The proposed
text made every value a version's pilot resolves a candidate of the next
version and had §2.3's repairs act on candidates. The round showed what a
version adopting it must also carry, which is the map for the next attempt:

- the sentences that still put a pilot's outputs in its own version — §12's
  "set the single-FW-decidable registry parameters", (iv)'s "the ceilings they
  move are the version's … can lower the call ceiling for the panel" and "as
  the published registry carries them (§2.4)", §7.5's "the call and token
  ceilings the whole panel runs under", the n_sub row's within-version fallback,
  §6.4's preamble source (3), and §2.3's "the upward path … is the only one";
- §2.3's failure branches that say a registered value stands with the
  ladder-paced bound outside the call ceiling (twice), and §7.5's item (5);
- a registration-time check for the ladder-paced bound, or a rule that paired
  candidates are registered or declined together — without one, a version can
  register a lowered ceiling and decline the N_idle candidate paired with it;
- a destination for the per-row record and the reasons for declining, at the
  version grain (§7.5's agent steps and unhinted phase row is the candidate);
- who a pilot belongs to: by the registered values it runs under, at the
  slice_model of the version its returns govern (item 1 now states the model
  half for 0.9's figures).

**Question 5-B — hole #16, the token multiplier** (withdrawn at the second review round, user's D4-A, audit §233). The proposed multiplier — the call ceiling the derivation leaves, moved or standing — met (iv)'s lowering trigger, still written as "the fixed wall-clock buys less", and three sentences that say the call and token ceilings are what the wall-clock buys (the calibration column, (ii), and §7.5's agent steps row); a version adopting it states the token trigger as its candidate falling below the registered figure and amends those three.

0.9 needs neither: its figures are provisional, chosen at the version boundary, and its own Stage 4 resolves them under the rules as they stand, so part (b) does not wait on either.

**After adoption (added 2026-11-23, audit §241).** What 0.9's own Stage 4 found is recorded in `docs/AOI-spec-0.9-carry-forward.md`: hole #25 (C-mix's document set has a ceiling and no floor), the C2 firing rate at slice_model against the pull-suppression check's planning assumption, hole #14's one bearing on the stage, and p24's evidence for hole #16 above.

## Not opened

Holes #1–#5, #8, #9, #12, #14, #18, #19 and §13-11; carry-forward items 2's
broader form, 6 (stand-in states) and 7. None changes what part (b) runs under.

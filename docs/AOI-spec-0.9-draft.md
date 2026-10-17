# AOI 0.9 — draft

**Opened 2026-10-18. Base: `docs/AOI-spec-0.8.md`, adopted and canonical.**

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

**What §223 changed under this draft.** The frozen scaffolds of
`tools/scaffolds/` mean a run now meets the panel's framework version; before
them every react Stage 4 arm, p10 included, ran at react 19.3.0 (audit §223).
§9-4 already freezes "the starting repository each task is handed over in, and
the declaration of the build outputs and dependency lock artifacts its tooling
writes into that repository", so §223 was the instrument catching up with the
document and needs no item here. It does bear on items 3 and 5, whose evidence
p10 is.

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

## Waiting on p13

**u₀ and v₀** (carry-forward item 5) are not opened yet. p13 — the trap arm at
slice_model on the frozen scaffolds, with §3.1's removal applied (audit §223) —
measures u and v at the model the scored runs use. Whether 0.9 re-registers
them, raises s_trap, or records why eight runs are not evidence enough is
decided on that arm.

## Not opened

Holes #1–#5, #8, #9, #12, #14, #18, #19 and §13-11; carry-forward items 2's
broader form, 6 (stand-in states) and 7. None changes what part (b) runs under.

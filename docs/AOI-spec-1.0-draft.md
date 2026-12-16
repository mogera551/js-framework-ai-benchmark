# AOI 1.0 — draft

**Opened 2026-12-15 (audit §274). Closed 2026-12-17: 1.0 is adopted and canonical
(`docs/AOI-spec-1.0.md`, audit §287).** This was the working document and not the
specification. It is kept as the record of how the text was made.

---

## What 1.0 is (decided by the user on 2026-12-15)

These four decisions answer the branches the user's convergence note left open
(its §5, 2026-12-09), with one question placed before them.

1. **1.0 runs no new measurement.**
   - 1.0 is 0.9's instrument with a consolidated text.
   - The Stage 5 measurement released as AOI@2026-12 is 1.0's first measurement:
     5,600 runs, every stamp field as `corpus/publication-0.9.json` publishes
     it, and the registry extension registry-stage5@99646d24a0c4407d.
   - What 1.0's text may add is limited by the rule in the next section.
   - A change that would move a published value goes to the next measurement.
2. **Stage 6 is split.**
   - The held-out design and the versioning rules are in 1.0. They are text
     only.
   - C-obs calibration of the adversarial corpus goes to 1.1 or later. It is an
     unscored calibration and needs a pull channel open to the live web, which
     the harness does not have.
3. **The history comes out of the body first.**
   - Step 1 makes a text that means what 0.9 means, without the revision
     history, and checks that it does.
   - Only then are 1.0's normative changes applied to it, as a diff small
     enough to review.
   - Removing history and changing rules are never mixed in one edit.
4. **The saturation finding is registered** as carry-forward 19.

The ground for decision 1 (audit §274):

- **Cost.** A new measurement would cost at least about $300–400: 0.9's
  Stage 5 cost $272.87 for the two halves it scored, and its pilots p17–p27
  cost $81.72. It would also need credit and a new key, since the current one
  expires on 2027-01-08.
- **It would not resolve what limits the first measurement.**
  - At Stage 5, I, R, V, T and K each took one value at every point
    (carry-forward 19).
  - None of the carried fixes is expected to move those five axes.

## The rule for what 1.0's text may add

1.0's normative changes against the consolidated 0.9 text are of three kinds:

1. **A reading 0.9 decided and applied.** It must have been decided before the
   results it applies to were seen. It becomes 1.0's rule in the words 0.9
   applied.
2. **A statement of what the first measurement is and what it lacks.** This is
   a known limitation. It names the carried item and the next measurement as
   where it is fixed.
3. **A rule that governs later versions and releases.** This covers the
   versioning rules and the held-out design (Stage 6 less C-obs).

No change of any kind may move a value AOI@2026-12 published. The check is
mechanical: the scorer's report on the 5,600 runs is byte-identical before and
after 1.0's text. The scorer does not read the specification, so the check
holds only because every reading the scorer applies is one of 1.0's rules. That
correspondence is part of what step 2 shows.

A rule found after the results it would apply to is a limitation (kind 2), even
when applying it would not move a value. §0.2-4 forbids deciding after the
results, and 1.0 is written after them.

## Definition of done

1.0 is adopted when all five hold:

1. **Stage 5's publication is issued.**
   - At 0.9 the publication (`corpus/publication-0.9.json`,
     `docs/AOI-0.9-publication.md`) and the §2.4 set are built (bundle digest
     `7b512391…`).
   - They sit in a private repository. Making it public is the user's step.
2. **The versioning rules and the held-out design are in 1.0's text.**
3. **Every carried item is closed in one of three ways:**
   - (a) closed in 1.0's text, under the rule above;
   - (b) declared a known limitation of the first measurement and carried to
     the next one;
   - (c) declined, with the reason.
4. **The consolidated text is shown to mean what 0.9 means**, by step 1's
   checks.
5. **The scorer's report is unchanged** under 1.0's text: no published value
   moves.

§13's open questions are not a condition. Carry-forward 19 links to two of
them (§13-2 and §13-10).

---

## Disposition of the carried items

The dispositions below are proposed. Each is settled when step 2 writes it.

### 0.9's carry-forward record

| Item | Disposition | What 1.0 does |
|---|---|---|
| 1. C-mix's set has no floor (hole #25) | (a) + (b) | (a) narrows §3.5's motivating sentence to the regime the frozen set reaches. C-mix is unscored, so no value moves. (b) The floor or construction rule goes to the next measurement. A set "a team writes" is the one-author limit. |
| 2. C2 firing rate against p₁ | (b) | Re-sizing p₁ needs the next measurement's own runs. It is taken with item 5 of 0.8's record (u₀, v₀). |
| 3. Hole #14 read for p21 and p22 | (a) | Registers the stand-in rule 0.9 applied: a run at other values is admissible to a row where none of the differing values could have acted on it (audit §241). |
| 4. Hole #16 at p24 | (a) | Names reading A (the candidate call ceiling) in the run_limit row, as applied (audit §239). |
| 5. A K knot whose median forms no scale | (a) + (b) | (a) The (iii) branch covers a median that forms no scale, as read (audit §243). (b) Whether the view measures anything at the version's model is taken with item 19. |
| 6. κ_R never measured | (a) + (b) | (a) The κ_R row's (iii): an agreement not measured is an agreement below κ_R. This is one sentence reaching all five consumers, as read (audit §250). (b) A second, independent judgment is the one-author limit. R stays at {R1, R2–5}, T is the success rate, F is 0 and D is demoted. |
| 7. Boundary removal has no encoding | (b) | It needs a schema change. 1.0 states that no 0.9 record is a removal, so the clause decided nothing. |
| 8. Two trace deviations scoring corrects | (b) | It needs a harness and schema change. Scoring already applies §6.1's rule. |
| 9. angular zone, t-stamp-page hydration | (b) | Neither bore on a scored run. The core set's change goes to the next tasks object. |
| 10. The withdrawn half's three lessons | (b) | P's population and seeds, the impact-scope wording in both variants, and the spend-cap stop (§13-11). |
| 11. The trap tool, and seven unselected tasks that do not build | (b) | No selected task is affected. The fix changes the tasks object. |
| 12. Failed starts on an expired key | (a) + (b) | (a) A run whose trace has no model call is a failed start. It is re-run and reported apart (audit §261). That was decided after those runs aborted, but on a ground independent of their outcome, so step 2 checks it against the rule. (b) The stop_reason value and the pilot stopping on 401 or 403 change the schema and tools. |
| 13. N_idle derived on react alone | (b) | Any change moves A at angular × opus, and the item was found after the results. |
| 14. "No gold document" is outside §5.3's list | (a) | Adds the cause to §5.3's list. The reading (audit §256) was decided before Stage 5's results and published as it stands. Keeping such placements out of the pool before selection goes to the next measurement. |
| 15. e_cap past 2 at X = {D, L} | (b) | It was found after the results. 1.0 states the breach. |
| 16. The anchoring version's stamp; F's label | (a) | Registers the extension object as the anchoring version's form, named in §2.1 and §2.4 (audit §271). Registers F's label on an unmeasured panel as the reading f_zero (audit §256, decided before Stage 5's results). Re-ordering the anchoring goes to the next measurement. |
| 17. v2 ran in the scored cells | (a) + (b) | (a) This is the held-out design, Stage 6: the publication set is the public side; the re-derivability exception covers every value; and what v2 is at 1.0 (see below). (b) Separating the held-out allocation from the scored cells, and the harness label, go to the next measurement. |
| 18. The sealed corpus by reference | (a) | Registers the by-reference form (pins, seal, assembler) in §2.4, and what happens when a source disappears (kind 3). |
| 19. Five axes constant at Stage 5 | (b) | It is the first measurement's main limitation, stated in 1.0. It goes to the next measurement's design. |

**v2 moves to the public side when 1.0 is adopted** (the user's decision of
2026-12-16, audit §283).

- §9-3 moves a used held-out variant to the public side at the next version. 1.0 is
  the next version, and it takes 0.9's measurement as its own.
- At adoption (step 3) the publication set takes v2's prompts, answer keys and 2,800
  traces, and every published value becomes re-derivable from it. 1.0 needs no
  exception.
- It cannot be undone. Nothing is published before adoption, and making the
  publication repository public stays the user's step.
- The next measurement's held-out variant is authored for it, as §9-3 already
  requires.

### Holes 0.9 did not open, and 0.8's items it did not open

These are holes #1–#5, #8, #9, #12, #15, #16 (with item 4 above), #18 and #19,
and §13-11. Hole #14 is item 3 above. 0.8's items 2, 6 and 7 are holes #15 and
#14 and §13-11.

Step 2 checks each against 0.9's text before it is disposed of:

- A hole the text already closes is marked closed, naming the clause.
- A rule that only names what 0.9's instruments already compute is (a). An
  example is the estimator the θ_D row leaves unnamed (hole #2).
- Hole #15, when a pilot's return takes effect, is a versioning rule. It is
  taken with Stage 6 under decision 2.

---

## Work order

### Step 1 — the consolidated 0.9 text

Outputs (decided by the user at audit §276; the third at audit §278):

- **`docs/AOI-spec-0.9-consolidated.md`** carries 0.9's normative content only.
  It claims to mean what `docs/AOI-spec-0.9.md` means, and nothing more.
- **`docs/AOI-spec-0.9-rationale.md`** carries 0.9's design rationale, under the
  heading of the section each reason belongs to. It is not normative.
- **`docs/AOI-spec-0.9-editing.md`** carries 0.9's discipline for writing and
  revising the document, word for word. It binds whoever edits the specification
  and decides no run, score, published value or report. Its own history stays in
  it: it is moved, not restated.

The user chose this over removing history alone. Removing history alone cut
the first eleven sections by 8%. A rules-only trial of §3.1 came to 2.5 KB
against 6.7 KB.

**How it is made.**

- The normative file starts as 0.9's text with its line endings made LF.
- Sections are replaced one at a time, so at every point the file is a whole
  specification. A section not yet consolidated is 0.9's, verbatim, rationale
  and history included.
- 0.9's file is never edited.

**What a clause is, for this edit:**

1. **Normative.** It does one of these, and it stays in the normative file:
   - defines, requires, permits or forbids;
   - registers a value, a name or a declared count;
   - states a branch, a scope, or which section owns what;
   - states a property that decides an outcome.

   **A clause another section names or cites stays in the normative file even
   when it reads as a reason.** Examples are §6.4's "for the reason §6.3 states
   — and at §6.3's stated price" and §0.4's "§7.4's interval coarseness
   disclosure".
2. **Design rationale.** It says why a rule exists, what would go wrong without
   it, or gives an example. It moves to the rationale file.
3. **Revision history.** It says what an earlier form said, or that a sentence
   was wrong, withdrawn, repaired or moved. It says which revision changed what,
   or what other sections used to say. Self-justification of why a sentence is
   worded or placed as it is also counts.

   It goes from both files. 0.9's text, the earlier editions, the audit and the
   carry-forward records keep it.
4. **Document discipline.** It says how the document is written or revised: how
   one sentence may refer to another, what may not be restated, where a count is
   declared, what a reviser edits when a value moves, what a sweep returned.

   - The test: if the sentence were deleted, could any run, score, published
     value, report or registered value differ, or a reader's answer to "which
     rule applies here?" If yes, the clause is normative and stays.
   - A clause that states a rule of the discipline moves to the editing file.
   - A clause that only applies the discipline at its own site ("named rather
     than restated here", "that count is the thing a check is run against") goes.
     What it applies to stays: the count, the name, the ownership.
   - Where it is unclear which of the two a clause is, it stays in the normative
     file.

**Cut and move, do not paraphrase.**

- A clause is cut out of 0.9's sentence and kept or moved in 0.9's words.
- Glue is edited only where the cut leaves a sentence broken.
- The collations show why:
  - In batch 1, rewording moved the meaning in five of eight sections. A closed
    list was turned into an open claim, a rule about the row became a claim
    about other sections, a universal became an enumeration, and a count was
    added that 0.9 does not make.
  - In the first rules-only collation, eleven clauses had moved to the rationale
    file although they were normative. One was §7.4's coarseness disclosure,
    which §0.4's registry-value list names. Another was §3.1's general rule
    ("closed where the condition or the axis depends on it and open — but
    measured — where neither does"), without which C-obs's non-trap cells were
    left undecided.

**Pointers into a section.** §6.4's rows are cited by the parameter's name, so
`pointers.mjs --row <symbol>` lists every mention of the bare symbol. Before a
section is split, every phrase other
sections of 0.9 use to name something in it ("§X's <phrase>") is listed, and
what each points at is kept in the normative file. The list is machine-made and
is also given to the reviewer.

**Where 0.9 contradicts itself**, the consolidated text keeps each statement as
0.9 makes it, rationale clauses included. The contradiction is entered in the
log below for step 2. Resolving it is step 2's work.

Bold is kept for a term at its definition site and for markers that other text
or a tool reads: the `**(iii)**` markers of §6.4, and the `**(P1)**`
registrations `tools/check-sweeps.mjs` reads. 0.9's bold that marked a revised
clause goes.

**Checks:**

1. **`tools/check-consolidation.mjs`** (tested by
   `tools/test-consolidation.mjs`) runs over both files. It checks:
   - the normative file carries 0.9's headings in 0.9's order;
   - the rationale file's headings are 0.9's, in 0.9's order;
   - no §-reference that 0.9 never makes;
   - no revision-history phrase left in either file;
   - no quotation that resolved in 0.9 and no longer does, over the files
     together. Two quotations of one phrase do not resolve each other. 0.9's sections quote one another, and rewording a quoted
     sentence breaks the quote.

   It also lists, per section, the references neither file keeps, for the
   reviewer. The history phrases are a floor, not a net: §4.4's self-narration
   matched none of them.
2. **A collation per section by a reviewer independent of the writer.**
   - The reviewer is given 0.9's section, the normative section, the rationale
     entry, the pointers into the section and the rules above. The reviewer is
     not given the writer's account.
   - The reviewer lists:
     - normative content lost or changed;
     - normative content moved to the rationale file;
     - content added;
     - history left in;
     - rationale lost;
     - contradictions inside 0.9.
   - Every finding is answered: the text is fixed, or the finding is logged with
     the reason it stands.
3. **`tools/check-sweeps.mjs --register docs/AOI-spec-0.9-editing.md`** runs the
   sweep expressions, which moved with the discipline, over the consolidated
   text. The figures the register declares are 0.9's, counted on 0.9's text, so
   they are printed beside what is returned and none fails.
4. **`tools/consolidate/compare-registry.mjs`** (tested by
   `tools/test-compare-registry.mjs`) compares §6.4 with 0.9's row by row,
   since §6.4 is consolidated a row at a time. It fails on:
   - a row lost, added, renamed or reordered, a history mark cut from a name
     being allowed only by its exact text;
   - a number moved in the value cell;
   - a (ii), (iii) or (iv) marker lost or out of order;
   - a number or a §-reference 0.9's row does not have;
   - a history phrase left in.

   It lists the numbers, references and registered names neither file keeps.

**check-freeze is not one of the checks.**

- registry@v's identity includes the digest of §6.4's text in
  `docs/AOI-spec-0.9.md`, together with its path
  (`tools/lib/frozen-digest.mjs`, `registryIdentity` and `registrySection`).
- A consolidated §6.4 cannot hash to it, so check-freeze would fail on any edit
  and says nothing about meaning.
- The consolidated file sits at its own path, so every frozen object of 0.9 is
  left as it is.

That bears on step 2. 1.0's §6.4 is not the text registry@ef3852f8a1966801
names, so 1.0 states that:

- the first measurement's registry is 0.9's object;
- its own §6.4 restates that object's values.

**Progress.**

| Batch | Sections | State |
|---|---|---|
| 1 | Title block, §0.2, §0.3, §3.1, §3.2, §3.4, §4.3, §4.4, §5.1, §7.4, Appendix A | split into normative and rationale; collated three times; every finding answered; machine checks pass |
| 2 | §3.6, §6.3, §8.1 | split; collated once; every finding answered; machine checks pass |
| Trial | §6.4, five of its 51 rows: tokenizer_id, κ_R, s_base, h_min, n_core_min | split; collated once, no serious finding; every minor finding answered; row comparison and machine checks pass (audit §277) |
| 3 | §0.4 | 243.3 KB split into 14.3 KB normative, 232.6 KB editing rules and 0.7 KB rationale; read in full by two readers for rules that must stay; collated once, every finding answered (audit §278) |
| 4 | §2.4, §5.3, §6.2, §7.2, §7.3, §10 | split by three writers (two sections each) and collated by three readers who did not see the writers' notes; no serious finding, every minor one answered (audit §279) |
| 5 | §2.1, §2.2, §2.3, §3.5, §4.1, §4.5, §6.1, §7.1, §8.2, §9, §11, §12, §13 | split by seven writers and collated by seven readers; one serious finding (what `aborted` means in a 0.6 trace, §2.1) and 53 minor ones, all answered (audit §280) |
| 6 | §5.2, §7.5, §7.6, and §6.4's text before the table and its other 46 rows | 713 KB split by eight writers and collated by eight readers who did not see the writers' notes; no serious finding, every minor one answered (audit §281) |
| — | §0.1, §1, §2 (chapter text), §3.3, §4.2 | read and kept verbatim. They carry no history, and their reasons are rules or are cited by name: §3.1 and §13-2 cite "the identifiability argument of §3.3". |

Every section is done.

**Size.**

| | 0.9 | Normative | Rationale | Editing rules |
|---|---|---|---|---|
| The whole text | 1,594 KB | 917 KB (58%) | 179 KB | 266 KB |
| §6.4 | 463 KB | 288 KB | 27 KB | 12 KB |
| §5.2 | 122 KB | 85 KB | 26 KB | — |
| §7.5 | 104 KB | 71 KB | 17 KB | 2 KB |
| §0.4 | 243 KB | 14 KB | 1 KB | 233 KB |

- The rest of 0.9, about 230 KB, is its narration of its own revisions and the
  clauses that only apply the writing rules at their own site. They go to none of
  the three files.
- Without §0.4, whose text is nearly all discipline, 1,351 KB became 902 KB, or
  67%.

The figures below are the ones each stage was decided on.

| Form | The 14 sections | Change |
|---|---|---|
| 0.9 | 65.5 KB | — |
| History removed only (batch 1, eleven sections) | 69.5 KB → 63.8 KB | −8% |
| Normative file | 51.2 KB | −22% |
| Rationale file | 12.8 KB | — |

**What the §6.4 trial says about the whole (audit §277).** The five rows were
chosen by size and history density before they were read.

| | 0.9 | Normative | Kept |
|---|---|---|---|
| The 14 sections | 65.5 KB | 51.2 KB | 78% |
| The five §6.4 rows | 32.5 KB | 18.1 KB | 56% (51–71% by row) |

- The density of history phrases does not predict how much is kept. Sections
  with none kept 17–96%.
- Applying 56–78% to what is left puts the whole body at about 900–1,100 KB, a
  cut of 30–45%. It does not become several times smaller.
- A good part of what is left was not about the instrument. §0.4 was 243 KB, of
  which 198 KB was the discipline for writing this document and the report of how
  far the document complies. Audit §278 moved it to the editing file, which takes
  the whole body to 1,337 KB before any other section is done.

**Found while consolidating.** Every place where 0.9 contradicts itself, or cites
what is not there, is in `docs/AOI-spec-0.9-contradictions.md`, with both
statements quoted. The consolidated text keeps both. Step 2 decides them.

**Left for step 2 to read with the contradictions.** The h_min row calls §10-1's
senders "the rows whose (iv) states an allocation share". §10-1 says they are the
allocation list's members (contradictions, entry 8).

### Step 2 — 1.0's normative changes

Output: `docs/AOI-spec-1.0.md`, made from step 1's text by the diff the rule
above admits. Until adoption it is not edited by hand: `tools/consolidate/build-1.0.mjs`
builds it, and its rationale file, from the changes recorded one by one in
`docs/AOI-spec-1.0-changes/` (audit §283), so no change can be in the text that is not
in the record. It contains:

- the (a) dispositions;
- the versioning rules and the held-out design;
- a section that states the first measurement's limitations, item by item;
- the statement that AOI@2026-12 is 1.0's first measurement.

**Progress.**

- The entries of the contradictions ledger that could reach a result were checked
  against the instruments and Stage 5's runs (audit §282):
  `docs/AOI-spec-1.0-readings.md`. Six choices reached the first measurement, one of
  them a composite (vue's). The user took the proposed
  reading for each entry and the rule for the other 370 (audit §283).
- All 415 entries are settled and the text is built (audit §284):
  `docs/AOI-spec-1.0.md`, from 451 recorded changes before the review of step 3. The older holes #1 to #5, #8, #9 and
  most of #12 were closed by the text of 0.7 to 0.9; #12's rest is §13-11. #14, #15, #16 and
  #18 are closed in 1.0's text, and #19 in `docs/AOI-spec-1.0-editing.md`.

**Checks:**

- the scorer's report is byte-identical;
- every reading the scorer applies is a rule of 1.0's text;
- the dispositions of the holes in the previous section.

### Step 3 — adoption

The review the earlier versions went through, then adoption.

**The review (audit §286).**

- First round: seven readers took the text a part each, and one wrote a scorer from the
  text alone, without the existing one or the published values. Its point values are the
  published ones, 187 of 187. The round gave 126 findings, 26 of them severe, answered
  by 77 changes and a rewritten §15.
- Second round: two new readers took those changes and §15. 34 findings, one severe.
- Third round: one reader took the answers to the second. 6 findings, none severe, and
  the review closed there. The answers are files 13 to 15 of
  `docs/AOI-spec-1.0-changes/`.
- What it found that a reader of the results needs: N_idle was read on 20 of the 160 pilot
  runs its row names. Over the 160 it would be 6, and the first two frameworks would
  change places. The user chose on 2026-12-17 to state it as a limitation and go on to
  adoption, with no new measurement.

**What adoption does:**

1. The title block takes the adoption date and status, and 1.0 becomes canonical.
2. The text stops being a build product. The record of changes stays as it is.
3. The publication set and its bundle are rebuilt with v2's prompts, answer keys and 2,800
   traces, and with the 1,028 Stage 4 traces §2.4 covers and the set left out (p21, p22 and
   p24 to p27; the user's decision of 2026-12-17). It goes to the private repository.
   Making that repository public stays the user's step.

The user settled the last two questions on 2026-12-17:

- The publication keeps 0.9's name, its stamp and registry object being 0.9's.
  `docs/AOI-1.0-publication.md` points at it and says what has changed since.
- 0.9's carry-forward record is closed. What is open goes on in
  `docs/AOI-spec-1.0-carry-forward.md`, under the same numbers.

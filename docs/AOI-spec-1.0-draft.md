# AOI 1.0 — draft

**Opened 2026-12-15 (audit §274).** This is a working document and not the
specification. 0.9 stays adopted and canonical (audit §236) until 1.0 is
adopted. Nothing here amends 0.9.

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

**What v2 is at 1.0 is a decision step 2 brings to the user.**

- §9-3 moves a used held-out variant to the public side at the next version.
- 1.0 is the next version, and it takes 0.9's measurement as its own.
- So 1.0 either moves v2 to the public side, which publishes its 2,800 traces,
  or registers why it does not while the measurement it rests on is 0.9's.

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
   - no quotation that resolved in 0.9 and no longer does, over the two files
     together. 0.9's sections quote one another, and rewording a quoted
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
   - a row lost, added, renamed or reordered;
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
| — | §0.1, §1, §2 (chapter text), §3.3, §4.2 | read and kept verbatim. They carry no history, and their reasons are rules or are cited by name: §3.1 and §13-2 cite "the identifiability argument of §3.3". |

**Size.**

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

**Found while consolidating** (for step 2):

1. **Classes of constant outside §6.4.**
   - §0.2-4 names three such classes: the run allocation, the push grid and the
     weight vector.
   - Its own closing rationale says "the exception this section names is the
     allocation figures and nothing else".
   - §0.4's table names two classes ("the run allocation; the push grid").
   - All three statements are kept as 0.9 has them.
2. **The push grid's members.**
   - §0.2-4 gives the push grid as "the base push budget and the top of the
     measured push band", which is two members.
   - §3.2 defines it as three points: zero push, the base push budget and the
     top of the measured push band.
   - Both statements are kept.
3. **What re-aggregating traces achieves.**
   - §0.2-2 keeps "adding or revising axes requires only re-aggregating past
     traces" beside "traces alone do not suffice".
   - 0.9 said §2.4 names the first sentence as a residue it carries.
   - Both sentences are kept. The reviewer of batch 1 noted the tension.
4. **A positional reference §0.4 calls repaired.**
   - §0.4 says §8.1's "the second of the two" was repaired.
   - 0.9's §8.1 still reads "The second of the two was missing", inside a history
     clause.
   - The consolidated §8.1 names the member ("The trapped share is the binding
     one of the two"). This resolves the mismatch; it does not preserve it.
5. **A citation with nothing behind it.**
   - A §6.4 row cites "the ground §6.3 states for reading B's knots off order
     statistics".
   - Neither 0.9's §6.3 nor the consolidated one states that ground.
6. **Attainability of every band.**
   - §8.1 opens "Every band is attainable".
   - It also registers the branch in which a revision leaves a composite's
     Closed-loop band unreachable and reports it as empty.
   - Both are kept.
7. **Whether θ_sat stands in a constraint with s_base.**
   - The s_base row counts four rows that do: n_K, n_T, n_D and θ_sat.
   - §0.4 says θ_sat "was the fourth and does not belong here", its constraint
     being with §10-1's carve-out.
   - Both are kept.
8. **Whose branch fires when h_min falls off the allocation's grid.**
   - The h_min row says §5.2-L's, and that h_min is not one of §10-1's senders.
   - §10-1 says its senders are the members of §0.4's allocation list, and that
     list names h_min. The S₅₀ row sends the same state of its own to §10-1.
   - All are kept.
9. **κ_R's populations and branches.**
   - (3)'s pool is stated as the shipped count times n_FW, and as candidates,
     which are more than the shipped count. 0.9's narration said which was the
     correction. The restatement does not.
   - Consumer (2)'s pool is called the smallest registered pool and put above
     200, beside three pools registered at exactly 200.
   - Consumer (2)'s pool is "the only one that can fall below" the floor, and is
     also "bounded below by the floor".
   - The (ii) counts "two destructive branches". The same cell says that the
     split of the five is not tabulated there.
   - All are kept.
10. **What disposes of a Comprehension task whose parts fall short of
    n_core_min.**
    - The n_core_min row says §4.5-c's "not used" branch.
    - §4.5-c says the shortfall cannot arise for Comprehension, arguing from the
      registered values. §4.5-e takes the whole type out for the same state.
    - Both are kept.

11. **Whether F_max's sum with B_max stands in a constraint with the narrowest rank
    band.**
    - §0.4's registry-value list calls it "a placement rationale rather than a
      constraint".
    - The F_max row's (iv) registers it as a constraint and its (iii) names
      §8.1's branch for it.
    - The first statement is in the editing file, the second in §6.4.
12. **How far a removal reaches.**
    - §0.4's task-matrix list says §5.2-I's catalog acceptance takes a task "from
      every framework at once".
    - §6.1 says it takes it for the one framework whose selection held it, where
      the task is a trap placement. The allocation list says "for one framework
      and one version".
13. **Who registers that s_min's reciprocal is a whole number.**
    - §0.4 and §5.2-I say the s_min row does.
    - The s_min row says the condition "is withdrawn from this item", and the
      n_core_max row registers it.
14. **Whether §7.6 conditions on `tokenizer@v`.**
    - The tokenizer_id row says counts under one `tokenizer@v` are comparable,
      "which §7.6 conditions on".
    - §0.4 says it is a stamp condition and "not a condition §7.6 states on this
      row". §7.6 names the field only for the composites.
15. **A citation with nothing behind it.** §7.6 says "§0.4's checklists carry" the
    duty to write a comparability clause for each published quantity added,
    renamed or withdrawn. No list in §0.4 has that entry. §7.6 states the duty
    itself.

**Scale.**

- 0.9's body is 1,595 KB.
- §6.4 (463 KB) and §0.4 (243 KB) are 44% of it.
- The work runs from the small sections, to set the form, to those two last.

### Step 2 — 1.0's normative changes

Output: `docs/AOI-spec-1.0.md`, made from step 1's text by the diff the rule
above admits. It contains:

- the (a) dispositions;
- the versioning rules and the held-out design;
- a section that states the first measurement's limitations, item by item;
- the statement that AOI@2026-12 is 1.0's first measurement.

**Checks:**

- the scorer's report is byte-identical;
- every reading the scorer applies is a rule of 1.0's text;
- the dispositions of the holes in the previous section.

### Step 3 — adoption

The review the earlier versions went through, then adoption. Two questions are
decided then, not now:

- whether the publication and the §2.4 set are relabelled 1.0 or carried as
  0.9's with a pointer;
- how the carry-forward records continue into 1.0.

# Where 0.9 contradicts itself

Found while the specification was split (step 1 of `docs/AOI-spec-1.0-draft.md`,
from audit §275 on). Each entry quotes both statements and says where they stand.
Line numbers are `docs/AOI-spec-0.9.md`'s.

- `docs/AOI-spec-0.9-consolidated.md` keeps both statements of every entry,
  except where the entry says otherwise. Nothing here has been decided.
- Step 2 decides each one for 1.0. A decision that would move a value
  AOI@2026-12 published is not open to 1.0 (the draft's rule for what 1.0's text
  may add), so an entry that reaches a score is settled the way the scorer reads
  it, or is carried to the next measurement.
- An entry is a place to look, as the splitters and reviewers reported it. It
  has not been checked against the instruments.

**Entries that can reach a score, a gate or a published value.** These come first
in step 2:

- §6.2, 1: whether a cell with no artifact is renormalized over (F and B).
- §6.2, 3: when B joins the renormalization.
- §7.3, 1: whether the L1 saturation test's branch (3) fires where no framework's
  coverage is complete (whether P_L1 is published).
- §7.3, 2: which (task, framework) pairs are annotated retrievability-limited.
- Item 12 below, and §6.2, 9: how far the removal of a task reaches.

---

## Logged up to audit §278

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

## §2.4

1. **Whether the acceptance record holds facts about a task's core set.**
   - §2.4, withheld members: "the core / shipped split, the frozen runner manifest
     that set is discovered under, and the count and checkability of the
     conditions each task's core set carries — **published in the acceptance
     record §5.2-I keeps per framework and task**".
   - §2.4, facts about a frozen component: "§5.2-I defines the acceptance record as
     its own checks taken per norm and per FW ... so neither holds a place for a
     fact about a task's core set".
   - §4.5-c (line 375) sides with the first: "recorded ... in the acceptance record
     §5.2-I publishes": "which task or placement was short of the floor". §5.2-I
     (line 505) sides with the second: "The acceptance record — both checks, per
     norm and per FW".
   - It also leaves the split with two destinations: the acceptance record, and
     "published per framework and task where §4.5-c publishes it" (line 375 says
     only "The split is published per framework and task (§9-4)").

2. **Which identifier carries the resolver.**
   - §2.4: the instrument side is published as "... and the `registry@v` rows that
     fix diff_id and resolver_id"; also "the resolver `registry@v` carries as
     resolver_id".
   - §2.4, a few lines later: "**the resolver being covered by `retriever@v` on
     §2.1's own statement of what that field covers, which this section takes
     rather than assigning it a second vehicle**".
   - §2.1 (line 179) says the opposite of what is attributed to it: `retriever` is
     "named against §9-4 and the stamp rather than against a registry row", since
     "§6.4's `resolver_id` row registers the import-graph resolver that decides
     §2.2's shipped-test reinstatement clause".

3. **Whether every instrument has a §6.4 row.**
   - §2.4: "**every instrument-side component has a §6.4 row fixing its identity,
     whether or not it also has a stamp field**".
   - §2.1 (line 179): "§6.4 holds no row for the retriever at all".
   - §0.4 (line 58): "four rows register instruments rather than numbers (diff_id,
     tokenizer_id, resolver_id and the slice_model half of the n_FW / n_model
     row)". Harness, retriever and judge are not among them.
   - §2.4's own rule also supposes instruments without one: the identifier is
     "§7.2's field where the component's group has one and §6.4's registering row
     where it does not".

4. **`mode@v` and `excluded@v`: both limbs, or the content side.**
   - §2.4, union: "what `mode@v` and `excluded@v` cover are the same shape — each
     is published as the artifact and carried by its identifier, both and not one".
   - §2.4, stamp fields: both stand among the fields that "identify content-side
     components", and "`registry@v` identifies a member that satisfies both limbs".

5. **What of `tasks@v` is withheld.**
   - §2.4: "`tasks@v` covers every §4.5 deliverable (§2.1), of which the
     harness-held core acceptance set is withheld and the rest are not, so it is
     the one thing that identifier covers which is carried and not also published".
   - §2.4 and §9-4 (line 912) also withhold the held-out variants and the held-out
     side's answer keys and schemas, which are §4.5 deliverables.

6. **Why §7.6 puts L with D.**
   - §2.4: the tokenizer fixing the unit "is also why §7.6 treats L with D on
     same-instrument grounds".
   - §7.6 (the bullet "L and D vary in instrument, not in task") gives another
     ground: "within one version L is computed by two or three different formulas
     across the panel", depending on which identifiability guards fire.

7. **`doc.open` token totals against the side test.**
   - §2.4's property: the content side is "where every input it reads is in the
     published set".
   - §2.4 puts L and K's context side on the instrument side because they "read
     `doc.open` token totals". §2.2 (line 189) makes `tokens` a payload field of
     `doc.open`, and every public-side trace is published.
   - V's views are put on the content side, though the error observation rate rests
     on a localization "computed with the registered differ" (§4.4, line 363), and
     the differ is on §2.4's instrument side. The two views are treated in opposite
     ways.

8. **Whether the class of frozen members that are neither is empty.** It stands in
   a sentence about a withdrawn disposal, so neither half is in `new.md`.
   - "**that class is empty**", and in the same sentence "a held-out variant is
     content no published re-derivation reads and is not an instrument either".
   - `rationale.md` keeps the second half as the reason the test is total.

9. **Two strengths, or three** (weak).
   - "**The guarantee is stated at two strengths**", while the gates are
     re-derivable "**at a strength of their own**", conditional on the published
     flags.

10. **How far §7.5 is re-derivable.**
    - §7.5's contamination gap row (line 849): the value "is not re-derivable from
      that set, which is stated here because every other quantity this table
      carries is".
    - §2.4: F's borrowed and invented API rates, which §7.5's micro API-error rates
      row publishes, are re-derivable "**only by running the instruments the stamp
      identifies**".

Not contradictions, but gaps:

- The request configuration §9-4 freezes with the harness (added at 0.9) is in the
  `harness` group by §2.1. §2.4's walk of that group does not place it.
- "the three the enumerations left unplaced" reads as complete. K's touch side and
  T's migration success rate are in neither enumeration.

## §5.3

1. **Whether the share form ever becomes operative.**
   - "the argument below for share-over-count is correct on its own terms and
     becomes operative the moment the catalog grows past that scale".
   - Two sentences later: past that scale "**the floor does not cut**", and where
     m = 0 the other branch governs. So the floor decides nothing at either scale:
     "**Registered this way the floor never disagrees with the definition**".

2. **Definition or continuity.**
   - "R_effective is 0 **from its defining form and not by continuity**".
   - "The floor is placed on the same quantity as the limit that justifies it", and
     "**this floor is a statement of continuity rather than an active cut**".

3. **A publication with no place in its destination.**
   - §5.3 on §7.5's trap coverage and s_R ceiling row: "**the same row publishing, in
     that state, the realized cross-FW spread of the views R feeds beside the bound
     d_min registers**".
   - That row (line 840) lists "One version-level entry and one per-FW entry" for
     the branch: whether the catalog passed n_core_max, and the |silent| and the
     R_effective scored under the floor. It holds no spread. The non-degeneracy
     evidence row does not name this state either.

4. **What §13-9 records.**
   - §5.3: "**excluding a floor-driven n_trap fall from the gate and A
     renormalizations ... is recorded in §13-9 with the other unpriced routes**".
   - §13-9 (line 974) names "§5.3's scaffold-widenable route into the trap branch"
     as a way design can thin the population. It does not record that alternative.

5. **What §5.3 requires of a report** (weak).
   - §8.2 (line 899): "what §5.3 requires where R is annotated not-measurable: the
     |silent| the annotation was taken over".
   - §5.3 says what "is worth keeping visible is |silent| = 0 against |silent| > 0"
     and has §7.5's row publish the untrapped norms with their cause. It places no
     obligation on a report.

Also noticed:

- "The floor" names two things in one paragraph of 0.9. In "the floor's route into
  this branch" and "a floor-driven n_trap fall" it is §4.5-c's minimum core set
  floor. Everywhere else it is the s_min floor. I kept 0.9's words. The paragraph
  break now separates the two uses, and §4.5-c is named just before.
- "Exactly one" cause is assigned per norm, and no precedence is stated for a norm
  two causes reach. An example is a norm that lost some placements to §4.5-c's floor
  and its selected one to §5.2-I's withdrawal. Carry-forward item 14 already
  registers a cause outside the list.

## §6.2

1. **Whether an artifact-free cell is renormalized over.** The one that can move a
   value: the two readings give a framework with absent cells different F and B.
   - §6.2, unrun cells: a cell that ran but holds no artifact "contributes no term
     for that framework on the same rule", the rule just stated being "is
     renormalized over the cells that did run, by the same rule §7.1 applies to a
     view".
   - §6.2, empty population: "The absent cells are not renormalized over".
   - §7.1 (L730) reads it the first way: such a cell "contributes no term on the
     same footing (§6.2)", and "the view is aggregated over the cells the FW ran,
     renormalized as above".
   - §7.6 (L860): "its deduction computed over the cells it did supply".
2. **What withholding submissions does to the gates.**
   - §6.2: such a framework "pays **nothing** through the gates until the
     cell-weighted failing share crosses g_fire, and across that whole range F's
     and B's populations shrink", and "past g_fire the composite is capped, which
     is a far larger charge than either deduction".
   - §13-9 (L974): "the gates' population is fixed by the allocation and their
     firing rate is a share of it, so withholding moves neither", and "the range
     this sentence used to draw between a submission rate of 1 and "the rate at
     which the gates fire" is withdrawn". §6.2 still draws that range.
3. **When B joins the renormalization.**
   - §6.2: "only where the lost cell was one of its own, a Generation task held out
     by §5.2-I".
   - §6.2's own list also has "§4.5-c's minimum core set floor or §4.5-c's
     cross-framework equivalence constraint" holding tasks out. Both reach
     framework-independent tasks (§4.5-c, L375), so both can hold out a Generation
     task.
4. **What keeps the composite on the scale.**
   - §6.2: "F_max bounds the result so the composite cannot leave the published
     scale (§7.2)".
   - §7.2 (L775): "The range guarantee is the clamp's in every case". F_max row
     (L639): "The published range is guaranteed by §7.2's clamp and not by this
     bound".
5. **Whether any route exists below the certification floor.**
   - §6.2: "What a version wanting the lower ceiling does is declare a
     re-anchoring", and "no lowering survives the check short of the declared
     route".
   - F_max row (L639): "the certification floor remains the bound past which no
     route exists at all". The same row also says "past it the admissible route is
     the declared re-anchoring §6.2 registers".
6. **The exceptions to §2.2's denominator rule.**
   - §6.2: "§2.2 makes these two deductions and V's regression rate the exceptions
     to its own rule".
   - §2.2 (L210): "F, B, V's regression rate and T's version-mixing rate are the
     exceptions".
7. **What §6.2's empty populations lack.**
   - §6.1 (L581): "what its populations lack is an artifact where these lack a
     cell".
   - §6.2: one of the state's two causes is "a population all of whose cells the
     removals above emptied".
8. **A wrong direction word.** §6.2 says "the clamp above"; the clamp is defined in
   the paragraph after it. `new.md` says "the clamp".
9. **How far a removal reaches** (already logged as item 12, for §0.4 and §6.1).
   §6.2 adds a third form: holding a task out "removes a task from every framework's
   matrix at once", qualified as "true of the framework-independent tasks and not of
   the trap row".

Not listed as a contradiction: a class below κ_R "contributes 0 to the deduction",
while the section refuses a constant 0 elsewhere. Carry-forward 16 already holds it.

## §7.2

1. **Which stamp fields "the last four" are** (both inside §7.2).
   - "The last four fields are there because §7.6's rules cannot otherwise be
     applied mechanically: … an unchanged core catalog, … an unchanged registry,
     and … an identical demotion set."
   - The stamp it describes ends "… / tokenizer@v / mode@v / excluded@v /
     demoted={…}". Catalog and registry are its fourth and seventh `@v` fields
     and are not among the last four; tokenizer and mode are, and get no reason
     here.
   - The sentence is a reason, so it went to the rationale file verbatim.
2. **Whether AOI-core is "unrenormalized" at X = ∅** (both inside §7.2).
   - "With X = ∅ both formulas reduce to the unrenormalized ones".
   - "AOI-core drops P and renormalizes the remaining weights to sum to 100",
     and "the sum already carries 100/(100 − w_P) at W_dem = 0". §8.1 agrees:
     "With X = ∅ the AOI-core divisor is 100 − w_P".
   - True only if "unrenormalized" means "without the demotion renormalization".
3. **Whether the two composites subtract the same points** (both inside §7.2).
   - "both composites subtract the same points against a ceiling of 100, so the
     burden relative to the *scale* is identical" — stated without a condition.
   - The formulas subtract (F + B)·π and (F + B)·π_core, and the worked case at
     X = {D, L} has 1.220 for π and 1.250 for π_core. The sentence holds only at
     X = ∅.
4. **A quotation with nothing behind it.** §5.2-I: "This is the one condition
   under which §7.2's "I is always computable" does not hold". §7.2 has no such
   words; it says "computable for any framework the index scores at all". The
   quotation does not resolve in 0.9 either, so the checker does not report it.
5. **`tokenizer@v`** (extends item 14 of the draft's list). §7.2: "§7.6 conditions
   comparisons on the sealed corpus, the retriever, the execution mode and the
   tokenizer as well as on tasks and weights". §7.6 names the tokenizer field only
   for the composites. §7.2's sentence is now in the rationale file.

## §7.3

1. **Whether branch (3) fires where no framework's coverage is complete.** 0.9
   expects that state on most tasks, so the reading decides whether P_L1 is
   published.
   - Branch (1): with an empty coverage-complete set "the task stays in the P_L1
     pool", and "every branch of this section that takes its denominator, is
     expected not to fire".
   - Branch (3): "if no task of the original pool clears s_floor on that majority,
     **P_L1 and P_L1\* are both not measurable for the version**". Branch (2)
     leaves a task with an empty set out of the substitute's pool, so no task
     clears s_floor then.
   - Branch (3) carries no condition that branch (2) has fired. Read alone it makes
     P_L1 not measurable for a version whose pool branch (1) left whole. Read as a
     step after (2) it does not. `tools/score/views/l1-rows.mjs` takes the second
     reading: it selects P_L1 wherever two tasks are kept.
2. **Which pairs carry the retrievability-limited annotation.**
   - "a task **failing saturation** at a framework whose coverage on it is
     incomplete is annotated **retrievability-limited at that framework**".
   - "the retrievability-limited annotation **each (task, framework) pair carries**
     where that pair's push-bundle gold coverage is incomplete", with no condition
     on failing. §7.5's L1 saturation rate row (L836) has the second form.
3. **How much the carve-out raises the seeds.**
   - §7.3: "§10-1's carve-out doubles the seeds".
   - §10 (L925): "taking each variant from 5 seeds to 20". "Doubles" holds against
     s_base's recommendation, not its floor.
4. **Why a task is removed** (weak; a difference of reason, not of rule).
   - §7.1 (L726): θ_sat removes a task "for exactly this reason: an instrument with
     no discriminating width is not an instrument".
   - §7.3: a task that still fails "is leaking design difficulty or task ambiguity",
     and "§7.1's precedent is to the rule's *shape* … and not to the stage it is
     decided at".

I recomputed the bounds: 35/40 gives 75.50, 34/40 gives 72.53, 19/20 gives 78.39 and
18/20 gives 71.74, which agrees with the text.

## §10

1. **Who sends a state to §10-1's branch** (extends item 8 of the draft's list,
   which has h_min only).
   - §10-1: the branch "is registered here because the registry rows §0.4's
     allocation list enumerates name it", and "the senders are the members of that
     list".
   - These members of the list send the state the allocation can produce to another
     section, or to none:
     - T_max: "No section registers a branch for this state …", §10-1's branches
       being ones that "hold nothing for a divisibility breach";
     - n_min: "No section's branch disposes of the re-registration: it is §6.4's
       own edit";
     - g_fire: "The branch is §6.1's", for a breach of the run-count parity;
     - σ_pull: "the branches are §3.5's", for a re-allocation that empties the
       closing region;
     - h_min: "The branch is §5.2-L's" (item 8);
     - d_min / d_near: "§7.1's and §11-9's".
   - The rows that do name it are s_base, s_floor, ε_mix, θ_sat, S₅₀, n_D, n_K,
     n_T and the interruption share row.
2. **The trap block under a removal.**
   - §10-1: "the trap block being fixed in total either way and the trap block
     does not move at all".
   - §4.5-c: "Where the removal takes the last trap task the framework has,
     n_trap is 0 … that framework's cost falls to the no-trap-row column §10
     states, which is the one case in which this removal is not cost-neutral".
   - §10's own column agrees with §4.5-c (320 against 560).
   - The §10-1 sentence also states its point twice, and is kept as it stands.
3. **How much the floor understates the recommendation.**
   - "quoting only the floor understates the recommended configuration by more than
     a third".
   - The same paragraph has 560 against 800. The floor is 30% below the
     recommendation, and the recommendation 43% above the floor. "More than a
     third" holds on the second base, or where no trap row runs (320 against 560).
   - It is a reason and went to the rationale file as it stands.
4. **Exact and approximate run figures.**
   - "the run figures in this paragraph being exact, … rounding entering only at
     its percentages".
   - The same paragraph writes ≈5,600, ≈8,000, ≈400 and ≈800, each of which is an
     exact product at the registered panel.
5. **Why the per-framework floor is an upper end.**
   - "The panel figure is an upper end and not a total, for the same reason the
     per-framework floor above is: n_trap is a per-framework quantity and the
     fallback's trap side follows it."
   - The same paragraph has that floor flat: "560 at every n_trap from 1 to
     T_max". It is an upper end only because §5.3's branches may run no trap row.
6. **What changes the standing allocation.**
   - The C-mix fallback "is the one branch in this document that changes the
     standing allocation".
   - §10-1 also registers the removal branch ("carries no allocation at all"), the
     raise from the floor to the recommendation, and the carve-out's
     re-registration.
7. **What judge conformance is read off.**
   - §10: "the L1 saturation test, judge conformance and the synthetic attribution
     traces are read off runs the allocation already buys or off synthesized
     traces".
   - §12 Stage 4(a′): judge conformance's "verdict is taken on the held-out pairs
     pooled across the whole panel", and those samples are "Stage 2 and Stage 3
     artifacts rather than pilot runs". An authored pair is neither a run nor a
     synthesized trace.

One gap beside these: §10-1 says "The version publishes which combinations were
dropped and for which frameworks, beside the record" that lands in §7.5's
non-degeneracy evidence row. That row declares the shortfall record and says
nothing of the dropped combinations.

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

**Entries that can reach a score, a gate, a published value or what has to be run
again.** These come first in step 2:

- §2.2, 1 to 3: what the evidential test subtracts, and which runs hold no
  evidential checkpoint (both gates).
- §2.3, 1 to 7: what counts as a firing, the pair constraint, and which value
  stands after a repair (N_stall, N_idle, n_sub and the published shares).
- §4.5, 1 to 3: the D judge's threshold, a removal no list names, and when n_trap
  falls.
- §6.1, 1: the core gate for a run with no evidential checkpoint.
- §6.2, 1: whether a cell with no artifact is renormalized over (F and B).
- §6.2, 3: when B joins the renormalization.
- §7.3, 1: whether the L1 saturation test's branch (3) fires where no framework's
  coverage is complete (whether P_L1 is published).
- §7.3, 2: which (task, framework) pairs are annotated retrievability-limited.
- §9, 3: whether re-aggregating old traces is enough after a scaffold file is
  reclassified.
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

## §2.1

1. **Whether a published quantity reads `exec.test`'s payload.** A ruling on the
   schema version rests on it.
   - §2.1 (L179): "no published quantity reads the payload — §7.5's exec.test
     invocations row publishes the *invocation* distribution, which counts events
     and not their contents". So the change to what the fields range over is not
     counted.
   - §2.2, `exec.build` row (L194): "that row's `passed[]` / `failed[]` feeds a
     published distribution and this row's `diagnostics[]` feeds none".
   - §7.5's row (L829) counts invocations, which agrees with §2.1.
2. **How many cases the criterion does not decide by itself.**
   - On the emitter column: "it is the one case where the criterion above does not
     decide by itself".
   - On event types, in the same paragraph: adding one advances the version
     "**whatever the criterion decides, and that is an operating convention rather
     than a consequence of the criterion**". That is a second case.
3. **What a consumer that drops `exec.test` events gets wrong.**
   - §2.1: "a consumer that dropped its events would misderive nothing and the
     criterion would not fire".
   - §2.2, `agent.step` row (L191): an `exec.test` invocation advances "§2.3's step
     count through its own event". §2.3's idle predicate counts agent-emitter
     events, so the idle firing shares §7.5 publishes would come out wrong, and so
     would the exec.test invocations row itself.
   - §2.1's ground is that no *scored* quantity reads the event. The sentence is a
     reason and is in the rationale file.
4. **Which group the intra-axis view weights are in.**
   - "`weights` covers the axis weights, the intra-axis view weights" and the
     exclusion set.
   - "`registry` covers §6.4 in full", and §0.4 puts the view weights in §6.4. One
     frozen member is in two of the ten groups.
5. **The retriever and the resolver** (already logged under §2.4, 2 and 3). §2.4 cites
   "§2.1's own statement" for `retriever@v` covering the resolver, and gives every
   instrument a §6.4 row. §2.1 says neither.
6. **A citation with nothing behind it** (weak). §2.3 (L214): "Supplying a definition
   where the schema carried none does not advance the schema version (§2.1)". §2.1 has
   no such ruling. It follows from the criterion.

## §2.2

1. **Which files the evidential test subtracts.** Can move a gate.
   - L202: "the shipped-test subtraction is taken over the paths and the runner
     manifest the task ships in the evidential test, and over those together with
     the test files the run itself writes in the scored readings", and "A file the
     run creates that the shipped runner did not already execute is therefore
     inside this comparison and outside the other".
   - L204: "the excluded set the six readings are computed over is E \ R", and
     "**E \ R is evaluated once, at run end, and every checkpoint's `evidential` is
     decided against that one set**". E holds the files the run creates that the
     frozen manifest's discovery rules reach, so under this sentence a created test
     file is outside the comparison.
   - Both are kept in new.

2. **What the subtraction names.** Can move a gate for a run whose only edit is to
   the runner manifest.
   - L202: "the paths **and the runner manifest** the task ships".
   - L202, later: "the excluded shipped tests, the declared build outputs and the
     declared dependency lock artifacts, which are the three kinds the subtraction
     names". §13-9 (L974) and §6.1 (L581) name the list by reference to §2.2.
   - The three limbs of the predicate (L204) do not name the manifest file itself
     either.
   - Both are kept in new.

3. **When a run holds no evidential checkpoint.**
   - L202, the predicate: a hunk the property "classifies as not formatting-only",
     required affirmatively, so a hunk on a file of an unregistered type "witnesses
     nothing". The diff_id row (L642) adds that a pure rename and an empty file
     produce no hunk at all.
   - L202: "What it charges is a run that made no change the differ reports outside
     the files this comparison subtracts ... and a green run is in that state
     **only** where every hunk of its fix falls inside those files".
   - A run whose hunks are all formatting-only, or all on files of an unregistered
     type, or whose fix is a rename, is charged too, and a green one can be in that
     state with its fix outside those files. §6.1 (L581) and §7.5's gate evidence
     row (L850) repeat the second form, or its "no reportable edit".
   - Both are kept in new.

4. **Whether `exec.test`'s payload is published.**
   - L194, the `exec.build` row: "that row's `passed[]` / `failed[]` feeds a
     published distribution and this row's `diagnostics[]` feeds none".
   - §2.1 (L179): "no published quantity reads the payload — §7.5's exec.test
     invocations row publishes the *invocation* distribution, which counts events
     and not their contents". §7.5 (L829) sides with §2.1.
   - The first is kept in new.

5. **Whether every trace is published.**
   - L194: "§2.4 publishes every trace, so the events are available".
   - §2.4 (L224): "all traces except those of the held-out variants §9-4 marks
     withheld are published".
   - The first is kept in new.

6. **What a payload without `[]` is.**
   - L183: "a payload named without it is a scalar", and "exactly the payload
     fields its row names".
   - `answer` is the structured answer, an object with three parts (§4.5-e), and
     `gates{boot, core}` is an object.
   - Two gaps beside it: the `run.end` row names `ceiling` in its prose and not in
     its field list, and the `retrieval.query` row gives "query string" and no field
     name (the schema calls it `query`).

7. **Why the shipped tests are subtracted.**
   - L202: "the same subtraction reads in opposite directions in the two places it
     is used: in the six scored readings it exists so that a run is not charged for
     test work".
   - L202, later: "the same restriction six scored readings take below, applied
     here **for the same reason it is applied there**", the reason given being a
     free evidential checkpoint.
   - Both are reasons and both are in the rationale file.

8. **Which kind of checkpoint keeps the set non-empty.**
   - L202: "**The second kind** is what leaves the set non-empty for a run that
     withholds submissions and still does work".
   - L202, later: "What **the third kind** does supply is a checkpoint the agent
     cannot decline to receive, which is what keeps the set non-empty". A run-end
     checkpoint exists in every run, so the second kind is not what does it.
   - The first is in the rationale file, the second in new.

9. **One cap or two.**
   - L202: "And it is cap_boot alone"; "One point against one cap".
   - L202, later, of the second kind: "one whose size is a fraction of a composite
     point against **two caps**".
   - Both are kept in new.

10. **Whether the route is priced.**
    - §2.2 and §13-9 (L974): "The route is disclosed rather than priced".
    - §6.1 (L581): "The residue is **priced rather than denied** ... and §2.2
      discloses what that costs in points".

11. **Which test files the scored readings exclude.**
    - L202: "The test files of each task — the ones it ships **and the ones the run
      writes** — are ... excluded from every scored quantity that reads an
      artifact".
    - L204: "A test file the run creates that the frozen manifest's discovery rules
      do *not* reach is outside the predicate and is therefore charged in every one
      of the six readings".
    - §0.3 (L49), §5.2-D (L509), §5.2-T (L511), §5.2-R (L529), §6.2 (L617) and §6.3
      (L625) say "shipped test files" for the exclusion. §5.2-K (L457) says "shipped
      and run-written alike".
    - Both of §2.2's statements are kept in new.

12. **Whether both gates can be re-derived from the trace.**
    - L200, the `run.end` row: "both gates are re-derivable from the trace by the
      disjunction this row states". §2.4 says the same.
    - The same row: a run holding no evidential checkpoint "takes for `gates.core`
      the verdict its starting tree carries". That constant is per task and no field
      of the trace carries it.
    - Both are kept in new.

13. **What a run the ceiling stops is.** The run_limit row's name (L683) is
    "resource ceiling that ends a run as `aborted`, §2.2". §2.2 (L204): "a run the
    harness stopped after a green verdict is `green`, not `aborted`".

14. **A citation to the wrong section.** §7.5's gate evidence row (L850): "which
    **§2.1's** status rule keeps out of `aborted`". The status rule is §2.2's. §2.1
    only lists the change.

15. **What §13-9 discloses** (weak). L202, of a run that meets the L3 test work by
    revising the shipped suite: "the price is disclosed in points rather than
    removed (§13-9)". §13-9 states that such a run fails the gate. It gives points
    for the opposite route and none for this charge.

16. **Who chooses the checkpoints** (weak). L202: "a set of checkpoints **of its own
    choosing**", "its" being the harness's. The same paragraph: the agent "decides
    how many checkpoints of that kind the run holds". §6.1 (L593) has "harness-chosen
    checkpoints".

17. **Bound, charge, disclosure** (weak). L202: of the three that bound the route
    "the other two are disclosures". Then the second is "a charge and not a bound"
    and the third "neither a bound nor a charge".

18. **The exceptions to the denominator rule.** Already logged as §6.2's item 6:
    §2.2 names four, §6.2 names F, B and V's regression rate.

## §2.3

Line numbers are `docs/AOI-spec-0.9.md`'s. §2.3 is L214 (the ladder), L216 (the
calibration) and L218 (the resolution order). Both statements of each pair are in
the consolidated text unless the entry says otherwise.

**The ones that can decide a registered value, a run or a published share: 1 to 7.**

1. **Which post-exhaustion detections are firings.**
   - L214: "The first post-exhaustion detection is a firing and the ones after it
     are not".
   - L216: "A firing is a detection this section's trace predicates determine,
     whether or not an injection followed — a detection after the ladder's
     exhaustion injects nothing and still counts". §7.5 (L830) and §7.6 (L867)
     repeat it without the limit to the first.
   - The predicates themselves limit nothing either: "the idle trigger exactly where
     N_idle agent-emitter events have passed since the last reset".
   - Reach: a firing share is a share of runs, so the two readings differ only in a
     run where one trigger makes the first post-exhaustion detection and the other
     trigger fires for the first time after it. `tools/score/views/trace-rows.mjs`
     counts every detection (the second reading).
2. **Whether a first submission can be non-shrinking, and so whether the pair
   constraint is tight enough.**
   - L214: the stall trigger fired where N_stall consecutive `exec.accept` events
     "each reported a green distance no smaller than its predecessor's". The first
     submission has no predecessor.
   - N_stall row (L645): "at N_stall = n_sub the count first completes at the
     n_sub-th submission", which counts the first submission.
   - On §2.3's predicate the count first completes at submission N_stall + 1. At
     N_stall = n_sub − 1 that is the n_sub-th submission, where by the row's own
     words "a detection there can inject nothing". So the pair N_stall ≤ n_sub − 1
     admits a pair whose stall trigger cannot inject, against §2.3's "a pair whose
     stall trigger constructively cannot fire is reachable by no branch this section
     registers".
   - `tools/harness.mjs` takes the first reading (the first submission does not
     count). The registered pair (3 and 10) is not affected.
3. **What stands when the criterion resolves lower and a branch records a state.**
   - L216: "one outcome — the lower value with the state published beside it, except
     under the stand-in branch, where the registered value stands".
   - L216, one sentence earlier: "under the below-bound branch, under the
     empty-population branch and under the stand-in branch alike what stands is the
     registered value". The below-bound branch is a lower resolution with a record,
     and is not in the exception.
   - L218, the ladder-paced repair's failed re-check: "the registered value stands
     and the version records that it was not re-derived", also where the criterion
     had resolved lower on data.
4. **Whether the empty-population and below-bound branches can meet.**
   - L216: "at k = 0 this branch returns the registered value, so no below-bound
     return can arise from it, and the fourth branch is reached only through a
     resolution on data".
   - L216: the below-bound branch fires "where a criterion, or a repair one of those
     constraints prescribes, returns a value below the lower bound". L218: "Where the
     criterion cannot be resolved at all a repair still runs". So at k = 0 the
     ladder-paced repair can return a value under N_idle's bound.
5. **What the re-check is taken against at k = 0.**
   - L216: under the empty-population branch the registered value "is what a repair
     prescribed for the same row reads and what the re-check is taken against".
   - L218: at k = 0 "a repair still runs and its re-check does not", and everywhere
     else the re-check is "against the criterion".
6. **Refused at registration, or repaired.**
   - L216: where a between-version revision breaks N_stall ≤ n_sub − 1 the pair is
     "refused rather than disposed of".
   - n_sub row (L684): "where a revision to this value leaves N_stall outside the
     range that constraint admits, the repair that section prescribes for the pair
     and its record of a failed re-check are what dispose of it". §12 (L954): "where
     either constraint's registration-time check is violated, the repairs that
     section registers for them".
7. **Whether a between-version revision reaches the ladder-paced branch.**
   - L218 lists three antecedents, two of them between-version revisions, and says
     "those are this branch's antecedents". The N_idle row (L647) and the run_limit
     row (L683) send those revisions to §2.3's branch.
   - L218, next sentence: "The second and third are handled by the order and not by
     this repair ... the state never reaches this branch".
   - "Never" also needs N_idle's criterion to resolve. At k = 0 the order's third
     step returns nothing.
8. **Where the pair check is registered, and in what form.**
   - L216: "The check is registered in the N_stall row's (iv), in the
     registration-check form §0.4 defines".
   - N_stall row (L645): its (iv) is in "the share-resolution form §0.4 registers",
     and says of the pair only that "what happens to such a pair is §2.3's, which
     refuses it at registration". No (iv) of that row declares a registration-check
     form.
   - n_sub row (L684) claims the constraint for its own (iv): "the pair constraint
     this row's (iv) registers".
9. **Whether the pilot's own firing share is published.**
   - L216: "What the pilot does observe is the other side of it — the share of runs
     each trigger actually fired on — and that share is published rather than
     judged".
   - L216, later: the published share is over the version's scored runs, "a statistic
     over the version's scored runs is one no pilot can observe", and "the pilot's
     own firing pattern feeds no decision rule and lands in no row".
10. **What a firing share is taken over.**
    - L216: "a firing share is taken over the runs a trigger *did* fire on".
    - L216: the share is "taken over the runs this section's firing rules leave the
      trigger live in". §7.5 (L830) agrees with the second.
    - The disjointness of the two populations rests on the first wording.
11. **Whether an unaided first submission is in the set neither trigger fired on.**
    - L216: the runs that reach "green (or a first submission) unaided" are "a subset
      of the runs neither trigger fired on".
    - L216, earlier: a run reaching its first submission unaided "fired no trigger
      before that submission". It can fire one afterwards.
12. **Whether the annotations say anything about the calibration.**
    - L216: "neither record can imply the other", the populations being disjoint.
    - L216, two sentences earlier: where a trigger **never fired** in the scored runs,
      "the criterion above resolved on a population the trigger's own inactivity
      produced", which is a statement about the pilot's population.
13. **The only upward path for n_sub.**
    - L216: raising N_stall, N_idle or n_sub is "a re-registration at a version
      boundary, argued from the published firing shares ... and it is the only one".
    - n_sub row (L684): raising it is "argued from the censored mass §7.5's submission
      and green rates row publishes". n_sub has no firing share.
14. **Whether a regression after green moves pass@1.**
    - L214: it is priced "through the pass@1 and A figures a non-green end state
      moves". §2.2 (L210) counts a `not_green` run in "pass@1 as not green".
    - §5.2-P (L410): pass@1 is the verdict "at submission index 1". A run green at
      index 1 that regresses later keeps it.
15. **A residue that is not where it is said to be.** L214: "§13-9 records the residue
    with the other unpriced routes", of comparing against the immediate predecessor.
    §13-9 (L974) does not name the green distance, the running minimum, a deliberately
    worse tree or the suppression of the ladder.
16. **An objection that is not where it is said to be.**
    - L216: "the objection this section makes below, in the paragraph that registers
      the resolution order", and twice "the objection this section makes to a
      threshold on k". L218 once more.
    - L218 refuses a threshold on k because "the reciprocal marks where the share test
      becomes the point test, not where a branch fires". It does not say that a
      threshold would be a constant chosen against no data.
    - The pointer "below, in the paragraph that ..." is dropped. The phrase stands in
      the rationale file with the reasons it belongs to.
17. **What falls under N_idle's bound.**
    - L216 and L218: "the ladder-paced bound" falls under "the bound N_idle's row
      registers". The first is a number of tool calls and the second a number of agent
      steps.
    - run_limit row (L683): "§2.3's repair returns a value under N_idle's registered
      bound".
18. **What a submission resets after the third step.**
    - L214: "What no reset covers is the interval after the third step, since nothing
      is injected there to reset anything".
    - L214: "A submission resets the agent-step interval", with no limit to the steps
      before exhaustion. The same applies to the reason now in the rationale file, "no
      counter is reset".
19. **Whether an injection in a Comprehension run could only follow the verdict.**
    - L214: "an injection could only ever arrive behind a decided verdict".
    - L214's idle trigger needs no submission, and §3.5 (L275) says it "can fire
      before a run's first submission". The sentence is a reason and is now in
      the rationale file.
20. **Names against numbers.** L216: "the branches of this paragraph are named and not
    numbered". L216 also says "the fourth branch" twice. the consolidated text writes "the
    below-bound branch" there, which is the one meant (it follows "a resolution below a
    row's bound").
21. **Whose the N_stall bound is.** L216: "Each bound is its own row's". L216 also has
    "a value this section's N_stall bound rejects".
22. **What "pair repair" names** (weak). L216: "the two pair repairs the paragraph
    below registers". §8.2 (L903) and §12 (L954) say that "pair" names the pair
    constraint alone and not the ladder-paced one.
23. **What C-mix is compared with** (weak). L214: §3.5 "reads that arm as a one-shot
    comparison against C1 at τ_mix", so an injection would move a quantity "against an
    arm that received none". §3.5 (L275): Δ_mix is taken against the larger of C1 and
    C2, and a C2 run can receive an injection.
24. **Who feeds A** (§5.2-P's side). L214: A "reads C2 and C3 only". §5.2-P (L412):
    under C0, C1 and C-mix the loop opens "for whatever else those conditions feed
    (D's C0 estimate, A)".
25. **The third channel** (weak). L214 calls a ladder hint "a third channel beside push
    and pull (§3.1)". §3.1 (L234) gives that name to the documentation the scaffold
    places, and does not name the ladder. The sentence is now in the rationale file.
26. **Two dangling positions, both in text that was dropped or left as it is.**
    - "it is not caught by either branch above": no branch stands above. Dropped.
    - "All three leave the ladder live": the sentence before it speaks of "the three
      rows". the consolidated text keeps the sentence. The sentence that now stands before it also
      ends with "the three rows".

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
   a sentence about a withdrawn disposal, so neither half is in the consolidated text.
   - "**that class is empty**", and in the same sentence "a held-out variant is
     content no published re-derivation reads and is not an instrument either".
   - the rationale file keeps the second half as the reason the test is total.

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

## §3.5

1. **Which way pre-submission verification moves a negative Δ_mix.** The two
   statements give opposite signs, and a reading rule hangs on the first.
   - L274: the pre-submission `exec.*` share "raises the C2 arm where it is high,
     which on the Δ_mix < 0 branch moves the difference toward zero exactly as a
     depressed C1 does". The rule that follows reads "a version that closes on the
     negative branch ... against the published share".
   - L275: "a C2 arm raised by pre-submission verification raises the maximum and
     moves Δ_mix down, which enlarges |Δ_mix| where Δ_mix is already negative and
     *shrinks* it where C-mix sits above both arms".
   - By the definition (C-mix minus the maximum) the second is right, so the
     reading rule stands on the branch where the share does not help the check
     close. L274 also says this share moves the maximum "the same way" as a
     depressed C1, which lowers the maximum where this one raises it.
   - Both kept.
2. **What a zero C2 firing rate is recorded as.**
   - L275, the sequence: "**did the arm produce a denominator** — the C2 firing
     rate is 0, so not-decidable".
   - L275, on the fourth question: "with no positive observation possible the
     region is empty and the check is recorded not-closable, which is the state the
     third question records and not the fourth's". The third question records
     not-decidable.
   - L275, on the second question, sides with the first: "not-closable is recorded
     from the arm's end only where a denominator exists".
   - All kept, the passage verbatim.
3. **How many cases separate the window from C2's unhinted phase.**
   - L275: "under C2 that window is the unhinted phase of §2.3 except in two
     cases", a stall trigger and a first green; and "the C2 arm's phase is
     structurally at most N_idle steps except where the run reaches its first green
     inside it".
   - L214 (§2.3): the phase is "the interval from its start to its first
     `hint.given`", and "A submission resets the agent-step interval". A run that
     submits a non-green tree inside the window resets the idle interval, so its
     phase can run past N_idle steps with no green.
   - The Δ_mix / pull-suppression rate row (L837) splits the published phase
     lengths into the same two classes and has no place for that run.
4. **Whether the rate is read inside the unhinted phase.**
   - L275, on Δ_mix: "that rate reads both arms inside the unhinted phase of §2.3".
   - L275, on the rate: the window is "an absolute length and not a function of the
     phase", and outlasts the phase where "a stall trigger ends the phase earlier".
5. **Whether the recommendation narrows or widens the closing region.**
   - L274: "what the recommendation buys against a threshold of ε_mix is the
     narrower closing region the ε_mix row derives".
   - L276: the region is "|Δ̂| ≤ about 3 points at the floor's arms and about 6 at
     the recommendation's", and "the recommended allocation is what buys it the
     width". What narrows is the interval.
   - The ε_mix row (L662) does not derive the region: "the size of that closing
     region at each of the two arm pairs is §3.5's".
6. **Who writes the half-widths.**
   - L275: "The ε_mix row states the half-width each arm pair yields". L276: that
     row "registers both endpoints and the half-width each yields".
   - L662: "The half-widths in points are not written, each being a function of
     registered values §3.5 and the s_base row own". The same row later says "this
     row states the half-width at both".
7. **What Δ_mix < 0 means.**
   - L274: "Where Δ_mix < 0 — C-mix below both comparison arms".
   - L275 defines Δ_mix against the maximum of the two arms, so it is negative as
     soon as C-mix is below the larger one.
8. **What decides the zero-bound-only state.**
   - L275, fourth question: "is the closing region wider than one step of the
     ratio's own grid — it is not, so zero-bound-only". L276, closing record: "a
     region wider than one step".
   - L276: "the condition is on the grid points the region holds and not on its
     width".
   - 0.9 says the two agree "at the registered values" only.
9. **Point test or one-sided statement.**
   - L276: the test is "a region narrower than one step is a point test and not an
     upper bound", given as what the σ_pull row registers "for its own closing
     region".
   - L276, on that same region: "a one-sided statement and not a point match".
     L663 has both too: "a one-sided test", and "which of its four points is a
     bound and which is a point test".
10. **Who registers the conversion into grid steps.**
    - L276: "the conversion into grid steps this bullet registers".
    - L276: "The conversion into grid steps is the test σ_pull's row registers".
    - §0.4 (the list of grid alignments, now in the editing file) gives §3.5 "the
      ratio grid and the declaration points read against it", the row "registering
      no grid of its own".
11. **Which states close the version on Δ_mix alone.**
    - L276: "in exactly the states in which the pull-suppression side produces no
      verdict, and the list is closed": not-applicable, not-closable, not-decidable.
    - §11-5 (L939): where the check "is recorded not-closable or zero-bound-only
      ... the version closes on Δ_mix alone". The same cell says earlier that in the
      zero-bound-only state "the side closes".
12. **How many things the record states.**
    - L276: "the check closes, and the record states one of two things", the two
      being the joint bound and the zero-bound-only record.
    - L276: where the version closes on Δ_mix alone, "the record states which of the
      three states produced it". That closure fits neither of the two.
13. **The grain the decision rule closes at.**
    - L275: for a framework with no trap cells, "the decision rule below closes on
      Δ_mix alone for that framework".
    - L276: "The rule is applied once per version, on the pilot framework's arms".
14. **Whether the C2 trap arm moves with n_trap.**
    - L276: "Both arms are functions of the pilot framework's n_trap". §11-5 (L939)
      says the same.
    - L275: the C2 arm is "that row's registered trap seed total at every row
      width". L663: "**the C2 arm stays at that total whatever the row's width**".
15. **Three `doc.open` totals or two.**
    - L274: the magnitude is bounded "by the `doc.open` totals published for the
      three conditions".
    - L274, two sentences on: "the two totals are published in that row".
    - §7.5 (L818) leaves the number to this section: "§3.5's own wording governing
      how many it reads".
16. **Whether the submission rate is drawn over another population** (weak).
    - L275: the unsubmitted share is the rate's "complement over a differently drawn
      population — pooled over the Generation cells and restricted to C2".
    - L275 and L827: that row also publishes "the Generation-pooled-per-condition
      figure", whose C2 entry is that population.
17. **States that can hold together** (weak). L275: "the pilot, where every one of
    the states can hold at once". Not-closable needs an empty region and
    zero-bound-only a non-empty one (L276).
18. **A wrong direction word.** L275: "The clamp is needed at the top because C-mix
    can fire more often than C2 and the raw quantity goes negative". A negative value
    is clamped at the bottom. It is a reason and went to the rationale file as it
    stands.
19. **A citation of the wrong bullet** (weak). L275 says twice "this bullet's
    Execution clause". Execution is a bullet of its own, L274. Kept.
20. **Whose runs the comparison arm is** (weak). L275: "the version's scored
    Generation runs". L662: "the pilot's own scored Generation runs".

Gaps, not contradictions:

- The document set is "frozen and published per version" (L273; Stage 3, L953) and
  its verification is re-run at Stage 4 entry. Nothing says what happens where the
  re-run finds a trap-target norm in the frozen set.
- L276 has the fallback run "in every version after the one that triggers it". It
  does not say whether the check is run again in those versions.

## §4.1

Line numbers are `docs/AOI-spec-0.9.md`'s.

1. **A citation with nothing behind it: correlated errors.**
   - §7.4 (L807): "Tasks that share an anchoring norm have correlated errors
     (§4.1)". §5.2-R (L540): "because tasks sharing a norm have correlated errors
     (§4.1)".
   - §4.1 says one norm may anchor tasks at more than one level. It says nothing
     about the errors of such tasks, correlated or not.
2. **A citation with nothing behind it: the framework's own scaffold.**
   - §5.3 (L571): "a trap task is authored against the framework's own scaffold
     (§4.1, §4.5-c)", and from that "the one route here a scaffold can widen".
   - §4.5-c (L375): "a trap task is authored against the framework's own silent
     set (§4.1)". §4.1 (L333) has the tasks "placed at the levels its own silent
     norms admit". Neither mentions a scaffold.
3. **Two pointers to "the next paragraph" that the next paragraph does not
   answer.**
   - §4.1 (L335): "the total loss the next paragraph bounds at 1 reaches 4/3".
     The next paragraph (L337) bounds no loss. The bound is §5.2-I's (L485): "so
     it falls by at most 1".
   - §4.1 (L337): "would not have the property the next paragraph claims at all".
     L337 is the section's last paragraph. The property is further down in it
     ("moves no other norm's").
   - Both stood in passages that went to the rationale file. I wrote "the total
     loss §5.2-I bounds at 1" there, and dropped the second pointer.
4. **What one norm's reclassification does to the row** (weak).
   - §4.1 (L337): "changing one norm's classification adds or removes that norm's
     tasks and moves no other norm's".
   - §5.2-I (L505): a surfaced → silent norm "does not enter the trap row in that
     version", so nothing is added in the version it happens in.
   - §4.1 (L335): the vacated slot is re-filled "from norms not already in the
     selection", so another norm's task can be added.
5. **The order of the three disclosed properties** (weak).
   - §7.5 (L823): "the third disclosed property of the selection order is that
     those pairs decide which level each norm is measured at".
   - §4.1 (L335) lists that property first, before key 1 and key 3.

## §4.5

Line numbers are `docs/AOI-spec-0.9.md`'s. Items 1 to 3 can reach a verdict or a
published figure.

1. **How the D judge's error rate is compared with θ'_D.** It decides a version-wide
   demotion.
   - §4.5-d (L378): "error counts are integers, so "rate ≤ θ'_D" already means
     "errors ≤ ⌊θ'_D · N⌋", and the nearest expressible value below θ'_D admits
     exactly that count — the two rules agree on every pool", so the substitution
     changes "the published effective threshold and not the verdict".
   - §5.2-D (L509): each rate is "judged on the one-sided 95% lower limit of the
     measured rate rather than on the point estimate — the exact binomial
     (Clopper-Pearson) limit". §6.4's θ_D / θ'_D row (L660) says the same.
   - Under the limit the two rules part on some shrunken pools. I computed the
     largest error count that passes at 25 × pool non-equivalent pairs: 4 against
     3 at a pool of three tasks, 7 against 6 at seven, 8 against 7 at nine (θ'_D
     against the substituted value). They agree at a pool of five.
   - The ground for the floor of two tasks reads the raw rate as well: "at a pool
     of one task the panel-pooled non-equivalent held-out count admits no positive
     error at θ'_D". Under the limit, 25 pairs admit 2 errors. That ground is now
     in the rationale file. The floor itself is normative and unchanged.
2. **Which removals can take a task out of a version.**
   - §4.5-d (L376): "a task that cannot be replenished is not used". L378 counts
     "this section's own "not used" branches" among the routes that shrink the
     pool.
   - §6.1 (L587), §6.2 (L617), §7.5's effective-weight table row (L834, "which of
     the three removed it"), §10-1 (L920) and §0.4's task-matrix list each name
     three: §5.2-I's catalog acceptance and §4.5-c's two. None has §4.5-d's, so a
     task removed there has no branch for its cell, its allocation or its cause.
   - §4.5-c (L375) "holds two removals" is right of §4.5-c alone.
3. **What the floor's removal does to n_trap and n_lev on the trap row.**
   - §4.5-c: "n_trap falls only where the narrowed set can no longer supply T_max
     placements", and otherwise the removal "leaves n_trap, n_lev and s_trap where
     they were — the allocation does not move".
   - §4.5-c, later: "Where the removal does fire, the allocation of the removed
     task is reduced accordingly (§10-1) … on the trap row the reduction is a fall
     in n_trap", with no such condition.
   - §7.5's trap coverage and s_R ceiling row (L840): "a floor that takes some of a
     norm's placements lowers n_trap and n_lev and produces no label at all".
   - §6.1 (L586): "a level whose every placement it removes is a level §4.1's
     selection cannot fill". There n_lev falls even where other norms still fill
     T_max slots.
4. **Whether the floor's removal always changes which norms are trapped.**
   - §4.5-c: "What the removal always moves is *which* norms are trapped, and
     therefore xⱼ and R".
   - §5.2-I (L485): "removing an unselected candidate cannot displace the selected
     subset". A placement the selection would not have drawn can be removed and
     move nothing.
   - The same holds of "a placement this floor removes lowers the framework's
     R_effective by exactly the share that norm carried": a norm that would have
     been drawn can be replaced by another, and one that would not carried no
     share.
5. **When the other two routes settle.**
   - §4.5-d (L378): the floor "settles at authoring and therefore before Stage 4
     entry as the other two do".
   - One of the other two is §5.2-I's uniform hold-out, which is catalog
     acceptance and "runs at Stage 4 entry" (L505). §4.5-d itself ends: "The
     shrink happens at Stage 4 entry or earlier (§5.2-I, §12)".
6. **How many quantities read the gold document set.**
   - §4.5-f (L380): "four separate quantities read it".
   - §5.2-R (L529) defines the off-corpus green trap runs as runs "without
     `doc.open`-ing any of the task's gold documents (§4.5-f)", which is a fifth.
7. **How many measurement instruments there are.**
   - §4.5-e (L379): free-text adjudication "would introduce a fourth measurement
     instrument". §13-7 (L972): "a fourth instrument, on the same argument
     §4.5-e uses".
   - §7.3 (L795): "one of **seven** recursive applications of §0.2-3 to a
     measurement instrument".
8. **What a Comprehension reference implementation is.**
   - §4.5-e (L379): "the reference implementation must be shown to answer both at
     the same rate".
   - §5.2-I (L478): "a Comprehension reference implementation is an answer object
     (§4.5-e), so there is no code". An answer object has no rate of answering two
     vocabularies.
9. **Whether §4.5-c requires the starting tree to fail the core set.**
   - §2.2 (L202): "green being a submission that passes a core set §4.5-c requires
     the starting tree to fail", said of every green run.
   - §4.5-c requires that only of a task with injected errors ("cause at least one
     *core* test to fail on the repository as handed over"). §6.1 (L593): §4.5-c
     "nowhere requires a starting repository to pass one".
10. **Which deliverables which tasks ship.**
    - "Each task ships with:" (a) to (f), and "the exception is the pre-authored
      trap tasks" (L382).
    - §4.5-d also takes Comprehension out of (d). §4.5-f registers "no set" for a
      task with no norm of its kinds. (e) is for Comprehension alone.
11. **What §5.3 cites §4.5-c for.** "the framework's own scaffold (§4.1, §4.5-c)";
    §4.5-c says "the framework's own silent set (§4.1)". It is item 2 of §4.1's
    notes.
12. **Stages** (weak).
    - §4.5-d draws the known-inequivalent pairs "from green artifacts", and §12's
      Stage 2 row (L952) authors the pair sets at Stage 2, before the harness that
      decides green exists.
    - The exemption paragraph has the trap tasks authored at Stage 2 ship (f).
      §12's Stage 3 row (L953) fixes the gold document set "here rather than at
      Stage 2".

Already in `docs/AOI-spec-0.9-contradictions.md` and left as 0.9 has them: what
disposes of a Comprehension task short of n_core_min (item 10), the acceptance
record as the destination of the first remedy (§2.4, 1), and the last trap task
against §10-1's "does not move at all" (§10, 2).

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

## §6.1

the consolidated text keeps both statements of every entry unless the entry says otherwise.

1. **What a run with no evidential checkpoint does to the core gate.** This one
   can reach a gate.
   - §6.1 (L591): "the run fails the gate where its evidential checkpoints supply
     no passing core assertion". Read literally, a run with no evidential
     checkpoint fails, whatever its starting tree carries.
   - §6.1 (L581): such a run "takes the starting tree's `core_passed_any` for the
     core gate". §2.2 (L200, the `run.end` row): it "takes for `gates.core` the
     verdict its starting tree carries".
   - §2.2 (L202): "where a task's starting repository carries a core assertion
     that passes, a run holding no evidential checkpoint passes `gates.core` on
     that constant already".
   - They part in the Repair, Migration and Modification cells, whose starting
     repositories can pass a core assertion.
2. **Where the two Comprehension cells can fire the core gate** (L593, one
   sentence).
   - "two cells pass g_fire only where the population is at most three".
   - "four is the largest population at which they cannot fire rather than the
     smallest at which they can". At five or more cells two cells hold less than
     2/4, so four is the smallest population at which they cannot fire, and three
     the largest at which they can.
3. **How much of the version that state has lost** (L593, the same sentence).
   - It "takes nine of the twelve removed", which is three quarters.
   - It is "a state in which the version has lost two thirds of its scored
     cells". Two thirds fits a bound of four cells, which the sentence gives up.
4. **Which population is the narrowest** (L593).
   - "the claim is checked at the narrowest population rather than asserted of the
     widest", which is twelve cells.
   - The next sentence: the population the trap row can leave at its narrowest
     "is no longer the narrowest population", and "the count can fall below
     twelve".
   - the consolidated text keeps both, with "is not" for "is no longer".
5. **Whether the gates are independent of the agent.**
   - §6.1 (L604): the share of gate values not decided at a submission is the one
     "this section's central claim rests on: that the gates are independent of an
     agent's submission policy". §13-9 (L974): "the reading that makes the
     predicates independent of an agent's submission policy".
   - §6.1 (L581): "What it does not buy is independence from the agent's choices:
     the agent still decides when to submit and therefore how many checkpoints of
     the first kind the run holds". §6.1 (L591): an unsubmitted Comprehension
     run's gate value is "fixed by the submission policy alone".
6. **Whether the residue is priced.**
   - §6.1 (L581): "The residue is priced rather than denied", citing §13-9.
   - §13-9 (L974): "The route is disclosed rather than priced". §2.2 (L202) says
     the same in the same words and works out the arithmetic for it, and §7.5's
     gate evidence row (L850) quotes it.
7. **A publication with no entry at its destination.**
   - §6.1 (L581): where a revision leaves g_fire off the grid, "the finding is
     published in §7.5's gate evidence row".
   - That row (L850) lists the version-level findings it takes: the
     not-applicable record, the unrestorable ordering, the untenable majority
     reading, the band-membership move or breach, and §8.1's record. It has none
     for the off-grid finding.
8. **Which entry of the list this is.**
   - L587: the removal of the Comprehension type "is a member of this entry rather
     than of a fourth".
   - That entry is the fifth of five, and L581 says "The enumeration carries no
     count".
9. **Who chooses the checkpoints.**
   - §6.1 (L593): "the same harness-chosen checkpoints". §2.2 (L202): "a set of
     checkpoints of its own choosing".
   - §2.2 (L202): "The earlier form of this passage said the agent selects none of
     the three kinds, and the first kind refutes it", and the third kind is
     "agent-chosen in its content and harness-chosen only in its timing".
10. **Which columns carry a constant core verdict.**
    - §6.1 (L581): false "for every Generation task" and "for every unsubmitted
      Comprehension run, so within those two columns it is constant".
    - §6.1 (L591): "this constant is a property of one task type". The second
      sentence is in the rationale file, where it names the Comprehension constant.
11. **Where both caps have left their bands** (L608). Not a flat contradiction;
    the order of the steps is undecided.
    - "where both caps have left, cap_core is re-registered first and the ordering
      rule above is applied to the result, in that order". Nothing says when
      cap_boot is re-registered. If the ordering rule runs before it, the rule can
      fail and record a breach, since it never moves cap_boot (L606).
    - "a pair whose members are back inside their bands is ordered by
      construction", so "the raise is never reached through a completed band
      recovery" (L606). That needs both caps back first.
12. **Two citations of §6.1 for words it does not have.**
    - The n_core_min row (L680): "This row read "secured at authoring, so no
      branch fires on it and (iii) does not arise", and §6.1 refutes it in those
      words". §6.1 refutes it by listing the removal, not in any such words.
    - §7.6 (L857): the trap cells are the ones "§6.1 reads as the population's
      hardest". §6.1 says only that they run with no FW-shipped documentation, and
      that "with the trap row and the L3 / L4 cells in the population a majority
      of non-green C2 runs is the common case".
13. Already logged and kept here: how far §5.2-I's catalog acceptance reaches
    (item 12), and what §6.2's empty populations lack (§6.2, 7).

Two broken sentences, not contradictions:

- L581, "Every run of a cell that is in a gate's population is in it for every run
  of that cell". Two wordings have run together. Kept as it stands.
- L589, "Without it the surviving cells carry weights sized for a full row". "It"
  has no noun near it. the consolidated text writes "Without renormalization", which the next
  sentence of 0.9 says.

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
   the paragraph after it. the consolidated text says "the clamp".
9. **How far a removal reaches** (already logged as item 12, for §0.4 and §6.1).
   §6.2 adds a third form: holding a task out "removes a task from every framework's
   matrix at once", qualified as "true of the framework-independent tasks and not of
   the trap row".

Not listed as a contradiction: a class below κ_R "contributes 0 to the deduction",
while the section refuses a constant 0 elsewhere. Carry-forward 16 already holds it.

## §7.1

Line numbers are `docs/AOI-spec-0.9.md`'s. §7.1 is L691–L755. Both statements are
kept in the consolidated text unless an item says otherwise.

1. **Whether the axis weights can move at Stage 4.**
   - §7.1 (L728): where every view of an axis is excluded, "the remedy is a weight
     revision made there — the axis is redefined, merged, or its weight
     redistributed, and the change is frozen with the version".
   - §7.1 (L732): the axis weights "are frozen at Stage 4 … and nothing moves the
     axis weights of this section at that stage".
   - §12 Stage 4(b) (L954) takes the second: "the axis weights being checked and
     frozen at this stage and not re-registered, §7.1 registering no route by which
     they move inside a version".
2. **Whether a version-wide demotion exists.**
   - §7.1 (L728): an axis with every view excluded "is *not* a demotion. Demotion is
     a per-framework operation applied at scoring time to an instrument that failed
     for one framework (§7.2)". Its reason, that using demotion "for a version-wide
     construct failure would impute an axis for every framework at its own mean and
     call that a measurement", went to the rationale file.
   - §5.2-D (L509): "A judge that fails conformance is a defect of the instrument, so
     D is demoted **for every framework of that version**". §7.2 says the same: the
     failure "demotes D for the whole version".
3. **What decides the error observation rate's pair.**
   - §7.1 (L726): the view "is adjudicated here rather than left to the empirical
     tier, because the empirical tier cannot reach it".
   - Two sentences later: "it is the empirical tier that has to decide it, which for
     this pair the current slice does not run".
   - The §6.4 d_min / d_near row (L682) takes the second: "the near-constancy of that
     view is a question the empirical tier has to decide and the current slice does
     not run the cell it would be decided on".
4. **Which runs supply that view, and how far it saturates.**
   - §7.1 (L726): "a run that reaches green has observed all of them and the view
     saturates at the top of its scale on exactly the runs that supply it". The next
     sentence: "the rate is taken over the run's injected errors whether or not the
     run reaches green".
   - §5.2-V (L450): a green run "almost always" edited the span of every injection,
     "the rate saturates near 1", and "the view's information is carried by the runs
     that fell short of green".
5. **What §13-10 records of L.**
   - §7.1 (L726): "neither (H, cell) nor (Tτ, cell) is a pair this rule can be applied
     to", and "§13-10 records the two-grain rule as running empty on L for that reason
     rather than for want of a C1 arm".
   - §13-10 (L975) gives the reason §7.1 denies: "the slice runs no C1 arm on it, so H
     and Tτ have no observation on a cell the slice does run — which is why the state
     is a property of the (view, cell) pair". It does not record that the rule runs
     empty.
   - §7.5's non-degeneracy evidence row (L842) also treats it as a pair: "a view read
     under C1 alone is untested on Generation L1".
6. **Settled together, or one after the other.**
   - §7.1 (L726): the exclusion set and the view weights "are therefore settled
     together, not one after the other".
   - §7.1 (L732) and §12 (L954) put one after the other: the weights are re-registered
     "where §7.5's effective-weight norm fails at the exclusion set the slice
     settles", and the norm is checked "at the exclusion set it has just settled — the
     norm not being checkable before that set exists".
7. **Whether x_floor is the best attainable value.**
   - §7.1 (L696): "x_floor is the best attainable value of the quantity", with Tτ as
     the only exception it names.
   - The touched-file knots row (L677): "x_floor is 1, not 0, and the ground is where
     100 sits rather than whether 0 is reachable", and it goes on "With x = 0
     reachable".
8. **How wide the per-condition reading is.**
   - §12 Stage 4(b) (L954): one statistic per condition and never a mean across them
     is "the rule §7.1 registers for D and for no other view".
   - §7.1 (L726): "§11-9's states are read per (pair × condition) and folded to the
     pair by the same rule", with no limit to D. §11-9 (L943): "All five are read for
     a (pair × condition)". §7.1 also says the unit "is the (view, cell) pair and not
     the (view, cell, condition) triple".
9. **Whether n_D sends anything to 0.**
   - §7.1 (L711): a condition short of n_D "supplies no value at all", so n_D is
     outside "two of the three floors".
   - §7.1 (L726), ordering against the floors: "the three floors do not send the same
     (view, unit) pair to 0 … n_D on a **condition**", and "a unit any of them
     zeroed".
10. **A citation with nothing behind it.** The e_cap row (L656): a per-cell total
    "starts reading as a second weight vector, which is the objection §7.1 raises to
    per-cell weights in general". §7.1 raises no objection to per-cell weights. Its
    aggregation is cell-uniform, and what it argues against is run-proportional
    weighting. "A second weight vector" is §6.2's phrase (L619), about slopes.
11. **Who owns P's conversion** (weak).
    - §7.1 (L700): "P's conversion is stated at §5.2-P and read here", and in the next
      sentence "This section owns the conversion for all of them", P among them.
    - §5.2-P (L410) cites §7.1 for the scale.
12. **Whether a rate view needs a clamp** (weak).
    - §7.1 (L711): "Rate views need no clamp, their raw values being in [0, 1]
      already".
    - §7.1 (L695): H "can be negative", and "the rate map carries it to the scale with
      negatives clamped to 0".
13. **Whether demotion status is settled at Stage 4 or at scoring** (weak).
    - §7.1 (L726): "each axis's floor and demotion status is re-evaluated **after** the
      exclusion set is fixed, and the result is frozen with the version".
    - §7.1 (L728): demotion is "applied at scoring time". §5.2-L's guards read the
      scored AOI(0).
14. **Whether A departs from the default** (weak).
    - §7.1's departure table lists A with "C2 and C3 only".
    - §5.2-A (L515) says its rate is aggregated "by the cell-and-condition rule of
      §7.1, which takes the conditions in which a view is measured", which is the
      default.
15. **How R's weight ranks** (weak; now in the rationale file). §7.1 (L755) calls R "an
    axis whose weight … is among the smaller ones". Its own table gives R_effective 12,
    the fourth of nine, and 23.08 after the rescale.
16. **"Before aggregation"** (weak). §7.1 (L709): the other five axes "reach the scale
    through views converted before aggregation". §7.1 (L711): the inversion maps "are
    applied after that aggregation, never before it". The opening sentence of L709
    tells the two aggregations apart; the later one does not.

Extends an item already logged: §6.2, item 1 (an artifact-free cell) quotes §7.1
L730. That sentence is kept as it stands.

Wrong direction word: 0.9 says "the same treatment the floors' removals take above",
and the floors' removals stand below. the consolidated text says "the same treatment the floors'
removals take".

Gaps, not contradictions:

- `excluded@v` is said to identify "the pairs the test **excluded**". Whether the
  structural exclusions (K's touch side and A over Comprehension) are in it is not
  said.
- "Those five labels" are §11-9's five states, of which only two have a label.
- Two conditions of one pair can leave two different non-firing states. "The state of
  the condition that kept it" does not say which is published.
- The clamp example has a framework green "in both cells". §5.2-K gives K's context
  side four cells, or two if both Comprehension pairs are excluded.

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

## §8.2

Line numbers are `docs/AOI-spec-0.9.md`'s. §8.2 is lines 897-903.

1. **Which sections require item (7).**
   - §8.2 (L899): "(7) by §7.6 and §8.1".
   - The same item names obligations of six further sections: §5.2-I, §11-5, §7.4,
     §4.5-e, §7.1 and §5.3.
   - Both are in the consolidated text.
2. **Whether (4) and (6) are required by the section named** (weak).
   - §8.2 (L899): "the items that are required are required by a section that says
     so — (2) by §7.4, (4) by §5.2-R, (6) by §2.4".
   - §5.2-R sends the per-stage rates and the four annotations to "§7.5's R
     per-stage and per-norm detail row" (L542, L546) and says nothing of a report
     or of bars. §2.4 publishes the traces (L224) and says nothing of a report or a
     link.
   - §8.2's own sweep for obligations on a report, (R1), returns nothing in either
     section (L903's breakdown).
3. **The ranks have no item.**
   - §8.1 (L884): "§8.2 requires a report to state it beside the ranks" (the
     empty-band record).
   - §8.2 lists seven items and none holds a rank. The band entry of (7) speaks of
     "the band is reported empty for that composite".
4. **What §5.3 requires of a report** is already logged as §5.3's entry 5.

## §9

the consolidated text keeps both statements of every entry.

1. **Whether §9-4 freezes the push grid.**
   - §6.4's preamble (L629): the classes of constant outside the table are "frozen
     with the version by §9-4 like registry values"; "They are §10-1's run
     allocation, §3.2's push grid and §7.1's weight vector".
   - §9-4 is "the only list of what is frozen". It names the run allocation and
     the weights, and not the push grid. The grid's points reach the list only
     through the registry rows τ_mix and τ_max / τ_cap, which §0.2-4 says recall
     the figures "rather than registering them".
2. **How many classes of constant stand outside §6.4.** A further site of item 1
   of the log.
   - §9-4: "§0.2-4 registers that one class of numeric constant outside §6.4", of
     the run allocation.
   - §0.2-4 and §6.4's preamble name three.
3. **What re-aggregation does for a sustained challenge** (§9-6). This one can
   reach what a version has to run again.
   - "the schema is unchanged, so re-aggregation of past traces suffices".
   - Two sentences earlier: sustaining a challenge to a scaffold file "moves that
     file to documentation, where §3.1 removes it under C0, C1 and the trap row,
     which lowers the challenged framework's measured P". Past runs under C0, C1
     and the trap row had the file in the tree, so no re-aggregation returns what
     they would have measured.
   - A reclassified norm changes the silent set, and §4.1 re-runs the trap
     selection over a corrected set, so trap tasks no past run covers can enter it.
   - §0.2-2 (item 3 of the log) and §2.4 (L224, a schema-preserving revision
     "cannot be applied to past traces to recover the new gate values") bear on
     the same sentence.
4. **What the Stage 2 record holds.**
   - §9-4: "those three together are the *Stage 2 record*": the level data, the
     removed placements and the trap selection.
   - §5.2-I (L481): norms that fall to silent on an unsettled route "are surfaced
     in the Stage 2 record". That is a classification, which §9-4 puts in the
     catalog's status matrix.
5. **What the `judge` field covers.**
   - §2.1 (L179): "`components` carries one field per component group that §9-4
     freezes", and "`judge` covers the equivalence judge of §5.2-D and the κ
     agreement instrument that grades it".
   - §9-4 lists the equivalence judge and no κ agreement instrument.
6. **Single-model values.** A possible one, not certain.
   - §9-5: "single-model values are never published".
   - §7.5's trap-row entries publish, beside every rate, the realized observation
     count "per framework × model point". Whether a count at one point is a
     single-model value is not said.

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

## §11

Line numbers are `docs/AOI-spec-0.9.md`'s. Both statements are kept in the consolidated text
unless an item says otherwise.

1. **What a zero-bound-only version closes on.** Both inside §11-5 (L939).
   - "in the zero-bound-only state the side closes but what it certifies is that C-mix
     fired at least as often as C2".
   - Later: "at a thin enough row the check is recorded not-closable or
     zero-bound-only … and the version closes on Δ_mix alone, as it does in the
     not-applicable and not-decidable states".
   - §3.5 (L276) takes the first: the conjunction "reduces to Δ_mix alone in exactly
     the states in which the pull-suppression side produces no verdict", which are
     not-applicable, not-closable and not-decidable.
2. **Who registers the unit of the correlation.**
   - §11-8 (L942): both bounds are constructed "at the unit and under the assumption
     §6.4's ρ_red row registers", and a reader takes the count "from that row and not
     from this clause".
   - The ρ_red row (L671): "§11-8 registers the framework × model point as the unit".
     §7.5's inter-axis correlation row (L838): the points "§11-8 registers as the
     unit".
3. **Whether §11-4 states the number of catalog acceptance's checks.**
   - §5.2-I (L505): "§11-4 states the same number from outside". §0.4 (L60): "§11-4's
     count of catalog acceptance's checks".
   - §11-4 (L938): "the count is that section's … and is not restated here". It writes
     no number. the consolidated text keeps "the count is that section's".
4. **What the under-powered state is a property of.**
   - §11-9 (L943): it "is decided by the frameworks' own results"; the same sentence
     says it also reads "the per-FW level placement §4.1 fixes, which is settled before
     any of them runs and is neither a result nor a composition".
   - §7.1 (L726) has only the first: "a property of the framework's own green and
     submission counts and is knowable only after". So has §7.5 (L842).
5. **The state whose median is far from the top.**
   - §11-9 (L943): "the dispersion fell below d_min, and the cross-FW median did not
     sit within d_near of the top of the scale".
   - §7.5's non-degeneracy evidence row (L842) describes "§11-9's state in which the
     dispersion clears the floor and the median sits far from the ceiling". Read as
     "is above d_min", that is another state.
6. **When the effective-weight table's values exist** (weak).
   - §11-7 (L941), decided at: "rule frozen now; every value at Stage 5 (§7.5)".
   - §7.5's effective-weight table row (L834): the exact figures for V, K and A "are
     available only once that test has run", the test being Stage 4's, and "Nothing in
     the table is exact before Stage 4".
7. **The example of an axis pair in tension** (weak).
   - §11-8's rule is over "the three V·K·I pairs". Its example is "a framework whose
     diagnostics carry V can lose on R, §5.2-I", and R is in none of the three.
   - §5.2-I (L503) withdraws the claim that V prices a runtime diagnostic. It leaves
     only an indirect effect, through the error observation rate.
8. **A fallback for every parameter** (weak).
   - §11-3 (L937): the registry gives "provisional value + data source + decision rule
     + fallback per parameter".
   - §0.4: a row that generates none of the three states "owes no (iii)", and it lists
     the rows without one.

## §12

Line numbers are `docs/AOI-spec-0.9.md`'s. Stage 2's row is L952, Stage 3's L953,
Stage 4's L954, Stage 5's L955, Stage 6's L956.

1. **Where R's attribution acceptance stands.**
   - Stage 4 (a): "catalog acceptance first, at entry and before any scored run
     (§5.2-I), then R attribution acceptance, C-mix, L1 saturation".
   - Stage 4 (a′), in the same cell: R's stage-attribution acceptance "is the
     clearest case for (a′)", and "what stays under (a) for R is the
     observation-count criterion".
   - Both are in the consolidated text. No value depends on it: (a) and (a′) "share a point in
     the order".
2. **Whether the exclusion set and the view weights are settled together.**
   - Stage 4 (b) settles "in this order" the two K knots, the exclusion set and the
     recomputed medians, and "**The intra-axis view weights and the axis weights
     are not settled here**", the slice checking the norm "at the exclusion set it
     has just settled".
   - §7.1 (L726): "the exclusion set and the intra-axis view weights are therefore
     settled together, not one after the other". §6.4's view-weights row (L685)
     repeats it: "§7.1 requires the two to be settled together".
3. **When the view weights are re-registered.**
   - Stage 4 (b): "where the norm fails on a breach the weights alone size", §7.5's
     effective-weight table row owning "that branch and the two it does not clear".
   - §0.2-4 (L23): "where §7.5's effective-weight norm fails at the exclusion set
     the Stage 4 slice settles", without the condition. §7.1 (L732): "they are
     re-registered until it holds".
4. **A citation with nothing behind it.**
   - §6.4's `doc.open` token knots row (L676), about the K knots: a re-anchoring
     under §6.2 is what "§12 Stage 5 registers as the one route to setting a knot
     afresh".
   - Stage 5's row speaks of "B's absolute knots" and "an anchored slope or knot
     pair" only, and the K knots are set on every version's slice by Stage 4 (b).
5. **When a trap task's gold document set exists.**
   - Stage 3: "**the gold document set of §4.5-f is fixed here rather than at Stage
     2**, since it names doc_ids in the sealed corpus and cannot exist before the
     corpus does".
   - §4.5 (L382): "Stage 2 authors a trap task for each core silent norm at each
     level it admits (§12) ... A trap task ships (a), (b), (c) and (f)".
6. **What "re-check" names in §2.3** (weak).
   - Stage 4 (a): "that section's "re-check" is the criterion-side check a repair's
     own result is taken against".
   - §2.3 (L218) also uses it of the ladder-paced bound, "re-checked against the new
     ceiling", and so does Stage 4 (a) one clause earlier.
7. **What §12 declares into §7.5's agent steps and unhinted phase row** (weak).
   - That row (L830): "the pilot framework's identifier and the tool-latency
     distribution this row publishes at that grain, which §6.4 and §12 declare".
   - §12 records the pilot framework "with the version" and names no row for it. It
     says nothing of publishing the latencies.
8. **How many sections had described the slice** (in a history clause, so in none
   of the files): "five sections described it independently", and then four places
   in three sections: §10, §7.1, §6.4's preamble and §6.4's d_min / d_near row.

Not a contradiction, but a gap: §3.4 (L267) says the realism of C3's noise "is
calibrated against C-obs", and Stage 6 operationalizes that calibration after Stage
5 has published a measurement that scores C3.

## §13

Line numbers are `docs/AOI-spec-0.9.md`'s. Items 5 to 11 are L970 to L976.

1. **Why L's pairs are never tested.**
   - §13-10 (L975): "Generation L1 is in the slice, but the slice runs no C1 arm on
     it, so H and Tτ have no observation on a cell the slice does run".
   - §7.1 (L726): neither (H, cell) nor (Tτ, cell) is a pair at all, and "§13-10
     records the two-grain rule as running empty on L for that reason rather than
     for want of a C1 arm". §13-10 gives the want of a C1 arm as the reason.
2. **What a submission costs outside the Repair cells.**
   - §13-9 (L974): the first form moves the composite "by nothing at all in the
     cells of the gate population where that view is not measured".
   - §2.2 (L202): such a submission costs nothing "**in Steps to Green** — **and not
     nothing at all ...**: a submission whose green distance does not shrink advances
     the stall trigger, and the injection it eventually produces is a chain failure
     for R and a non-completion for A".
3. **"Disclosed" or "priced".**
   - §13-9: "**The route is disclosed rather than priced**". §2.2 (L202) agrees and
     says the word "is fixed here rather than hedged a third time".
   - §6.1 (L581), of the same residue: "The residue is priced rather than denied".
4. **How many instruments there are.**
   - §13-7 (L972): a judgment of intent would need a conformance test, "a fourth
     instrument", and again "a mechanical eligibility rule ... that does not amount to
     a fourth instrument".
   - §7.3 (L795): the L1 saturation test is one of seven, and the blinded double
     judgment is "not an eighth entry".
5. **Whether the second route of §13-6 has a destination** (both in L971).
   - "**The second route has no destination**".
   - Each framework's AOI(0) beside its H is "**published in §7.5's L diagnostics
     row**", and that row (L824) says "§13-6 declares [it] into this row".
   - Both are in the consolidated text. The first seems to mean no destination in the
     threshold-boundary discontinuity row.
6. **What §13-9 records.** §2.3 (L214), of comparing a submission against its
   predecessor and not the running minimum: "§13-9 records the residue with the other
   unpriced routes". §13-9 says nothing of the no-progress trigger. This is the same
   shape as §5.3's entry 4.
7. **Whether an untested pair can be told from a tested one** (both in L975).
   - It "is also indistinguishable, in the published record, from a pair the test
     examined and kept".
   - "§7.5's non-degeneracy evidence row labels the two apart".
8. **What cap_boot's movement is measured from** (weak, both in L974). "the whole
   movement cap_boot imposes — the uncapped composite less that cap", and "what it is
   a distance to is the top of the uncapped scale". The two agree only for a
   composite at the top of the scale.
9. **"The same population"** (weak, both in L974). "T's version-mixing rate has the
   same population as the other three", and "F and B read artifacts ... V's regression
   rate and T's version-mixing rate are measured on the submitted runs of their
   units". Those units are the Modification cells for one and the Migration cells for
   the other.
10. **Which quantities read C1 runs** (weak). §13-8 (L973) says a redefined query
    "moves every quantity read on C1 runs" and names L, τ₅₀, S_C1, the
    coverage-complete sets and the coverage. §3.5 (L275) also reads Δ_mix against C1
    at the base push budget.
11. **What has not fired** (weak). §13-11 (L976): with no `harness_fault` stop in 44
    runs, "The disposal of an aborted run §2.2 states has therefore not fired on a
    real run". §2.2 (L204) applies that disposal to a run stopped on `run_limit` as
    well, and the sentence gives no figure for those.

Already logged elsewhere: what withholding does to the gates (§6.2's entry 2, against
§13-9), whether an artifact-free cell is renormalized over (§6.2's entry 1; §13-9's
"contributes no term for that framework" is a further statement of it), and §5.3's
entry 4.

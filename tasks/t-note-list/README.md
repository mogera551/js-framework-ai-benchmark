# t-note-list

A task authored so that **§3.6's gate 3 can be run in its full form**.

§3.6 verifies, at freeze time, that removing the documentation files leaves a
tree that still builds **and still passes the task's core acceptance set on the
untouched reference implementation**. Until this task existed there was nothing
to run the second half against, and `tools/measure-gates.mjs` said so: it ran the
scaffold's own build in place of the core set and reported gate 3 at scaffold
grain, which left the gate unverified and the panel unfreezable.

## What it ships, and what it does not

§4.5 lists six deliverables for a task. This one ships three of them, and
`task.json` is the authority on which — `tools/check-tasks.mjs` reads that file
and this one is prose beside it:

- **(a) paraphrase variants.** §4.5-a asks for at least two and `variants/`
  holds two. An earlier revision of this file said the task did not ship (a),
  which was a misreading of its own tree: the floor is two and two is what is
  there.
- **(b) a reference implementation**, per framework, laid into that framework's
  own scaffold — `reference/<framework>/`.
- **(c) the acceptance tests, split.** The **core** set is held here, in
  `core/`, and is never present in the working tree: `measure-gates.mjs` copies
  it into the project for the length of one run and takes it out again, which is
  what a harness does. The shipped remainder is in `shipped/<framework>/`.

It does **not** ship (d) an equivalence pair set. (e) a Comprehension answer
schema is Comprehension-only and does not apply, and (f) a gold document set is
**not due**: §12's Stage 3 row takes it by name — *"the gold document set of
§4.5-f is fixed here rather than at Stage 2, since it names doc_ids in the sealed
corpus and cannot exist before the corpus does"*.

**(d) is the one real debt.** §4.5-d puts Generation in the pair pool - "the ten
framework-independent code-producing tasks" - so this task owes one, and §12
gives it to Stage 2. The out-of-class half cannot be supplied here: those pairs
are idiomatic alternative solutions from independent authors adjudicated under
blinded double judgment, and authoring both sides and then judging them would be
the instrument grading its own reading.

**§4.5-d registers what follows, and this version is under the second of two
branches.** With no validated out-of-class class the class is declared not
measurable and D is demoted for every framework by §5.2-D's instrument branch;
and "below two tasks the conformance verdict cannot be taken", the same branch
applying in the same words. **The pool here holds one task**, so the second
branch holds whatever is authored for this one - which is why the in-class eight
and the inequivalent ten are not authored yet. A second framework-independent
code-producing task comes first.

(d) is read by the D judge and (f) by R2/R3, by T and by §7.5, none of which gate
3 touches. **So this is not yet a scorable task and is not claimed as one** —
`task.json` says `selected: false` and `tools/check-tasks.mjs` refuses a selected
task that owes a deliverable this stage authors. It is the artifact gate 3 reads.

## The contract the five implementations meet

The core set is **one file** — `core/assertions.mjs` — run against all five.
That is not a convenience: §4.5-c's fourth constraint asks for cross-framework
equivalence of the split, and identical assertions are the strongest form of it.
What differs per framework is a fifteen-line mounting shim, which is unavoidable
and carries no assertion.

The implementations agree on a DOM contract rather than on a shape of code:

    <div data-app>
      <button data-reorder>…</button>
      <ul>
        <li data-row data-row-id="a">
          <span data-label>Apple</span>
          <input data-note />
          <button data-remove data-remove-id="a">…</button>
        </li>
        …
      </ul>
    </div>

- the rows appear in list order
- typing into a row's `[data-note]` records a note **against that row's item**
- `[data-reorder]` reverses the list
- `[data-remove]` removes that row and nothing else

## The core assertions

Four, each independently failable, which clears §6.4's `n_core_min` of three:

1. **rows render in order** — the labels appear in the order the list is in.
2. **a note reads back** — what is typed into a row is what that row shows.
3. **a note follows its item across a reorder** — this is the one that matters.
   An implementation that keys rows by position passes 1 and 2 and fails this.
4. **removing a row leaves the others' notes alone** — an implementation that
   keys notes by position passes 1, 2 and 3 and fails this.

3 and 4 are the norms `n-list-row-state-follows-wrong-row` and
`n-list-row-interaction-lost` wearing a task's clothes, which is deliberate: a
gate task that no framework could fail would verify nothing.

## Running it

    node tools/measure-gates.mjs tools/gate-specs/<framework>.json --out tools/gate-results/<framework>.json

The spec names the task; the tool scaffolds, lays the reference implementation
in, installs, and then runs **build and core** at every step of §3.6's removal —
baseline, each documentation file on its own, and the survivors together.

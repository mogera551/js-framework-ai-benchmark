# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **takes apart the one step in which the list and the count
move**, so the page renders once with the two out of step and the record keeps
that state — and nothing else is changed. That is `n-partial-state-observed`
exactly.

**What it takes to take the step apart is not the same in all five, and that is
a measurement rather than a convenience.** In react, vue, svelte and angular the
two writes of one handler land in one flush by themselves, so the control defers
the count's write to a **later task** — `setTimeout(…, 0)` — which is after
react's synchronous flush, after vue's and svelte's microtask flush, and after
angular's scheduled change detection. `queueMicrotask` was tried first and is
**not** enough for angular: angular's zoneless scheduler runs on a task, so a
count written in a microtask lands before the render and there is no torn state
to record. Solid needs no deferral at all — solid runs its effects after each
write, so the control is simply the reference's `batch()` removed, which is
exactly one thing and is the tearing itself rather than a stand-in for it.

**Solid's reference has to say `batch()` out loud.** Two plain sequential
writes in solid already render once with the list and the count out of step;
measured, not assumed — it is what made `reference_clean` false on the first
run over a correct implementation.

**The last entry is always right.** By the time anything is read the pair has
caught up, so shipped assertion 2 passes over every control. What the violation
leaves behind is an entry in the middle, and the shipped set does not look
there.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-history-list.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

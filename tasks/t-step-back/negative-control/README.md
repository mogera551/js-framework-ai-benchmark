# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **takes apart the one step in which the list and the total
move**, and nothing else is changed. The page renders once with the word on the
list and the total still behind; that state is written down like any other; and
**Step back returns to it and leaves the page there**. That is
`n-partial-state-observed` exactly.

**Nothing here reads a record.** Every assertion reads the page. On a control,
one press of Step back after one Add leaves a list one word long under a total
of zero — not a diagnostic that is wrong, but the page itself, sitting in a
state it was never meant to be in, after an ordinary press.

**Two presses do not get past one Add.** Half the states written down on a
control are states the page was never meant to be in, and each press spends
itself on one. Add twice, step back twice, and there is still a word on the
list.

**What it takes to take the step apart is a property of the framework, and it is
measured rather than assumed.** In react, vue, svelte and angular the two writes
of one handler land in one flush by themselves, so the control defers the
total's write to a **later task** — `setTimeout(…, 0)`, not `queueMicrotask`,
because angular's zoneless scheduler runs change detection on a task and a
microtask write lands before the render. Solid needs no deferral: solid runs its
effects after each write, so the control is the reference's `batch()` around Add
removed, which is exactly one thing. Solid's Step back keeps its batch — taking
that apart would be a second change and a different fault.

**Solid's reference has to say `batch()` out loud**, which `t-history-list`
measured first: two plain sequential writes in solid are written down as two
states, and the first of them is torn.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-step-back.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

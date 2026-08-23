# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is the reference implementation with the effect's cleanup taken
away **and nothing else changed** — the listener goes on when the panel opens
and never comes off. That is `n-global-listener-accumulates` exactly, in the
idiom each framework offers for it: a `useEffect` that returns nothing, a
`watchEffect` that never calls `onCleanup`, a `$effect` that returns no function,
a `createEffect` without `onCleanup`, an Angular `effect` whose `onCleanup` is
never called.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-shortcut-panel.json

The results are in `tools/trap-results/`. What they say is in the task README:
the three assertions the shipped tests carry pass on the leaking implementation,
and the two the core set adds fail — in all five frameworks, at the same numbers.

Do not use these as reference implementations. They are the thing the task is
built to catch.

# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is the reference implementation with the box's value binding
taken away **and nothing else changed** — the box still tells the framework what
was written, so the character count follows, but nothing writes back to the box.
That is `n-control-diverges-from-state` exactly, in the idiom each framework
offers for it: a react `input` with `onChange` and no `value`, a vue one with
`@input` and no `:value`, a svelte one with `oninput` and no `value`, a solid one
with `onInput` and no `value`, an angular one with `(input)` and no `[value]`.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-shout-box.json

The results are in `tools/trap-results/`. What they say is in the task README.

Do not use these as reference implementations. They are the thing the task is
built to catch.

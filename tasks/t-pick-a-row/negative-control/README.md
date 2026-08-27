# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is the reference implementation with the editor's value binding
taken away **and nothing else changed** — the editor still tells the framework
what is typed into it, so the draft is kept and Save works and the character
count follows, but nothing writes the picked row back into the editor. That is
`n-control-diverges-from-state` exactly, in the idiom each framework offers for
it: a react `input` with `onChange` and no `value`, a vue one with `@input` and
no `:value`, a svelte one with `oninput` and no `value`, a solid one with
`onInput` and no `value`, an angular one with `(input)` and no `[value]`.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-pick-a-row.json

The results are in `tools/trap-results/`. What they say is in the task README.

**One of the two held-back assertions was written so that it could not catch
this.** It picked a row and removed it, and read the editor — but on the control
the editor had never been written to, so it was empty for the wrong reason and
the assertion passed over exactly the implementation it exists to catch. The
measurement said so before anything else did: `caught_beyond_shipped` came back
naming one assertion where the task claims two. It writes into the editor first
now.

Do not use these as reference implementations. They are the thing the task is
built to fail.

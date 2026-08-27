# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **defers the read for the value the stamp shows and not for
what the stamp wears**. Nothing else is changed. The text arrives correct; the
class and the mark are still worked out while the first output is being made.

**That is not the L3 mistake made again.** At L3, `t-stamp-page`, the control
never defers the read at all — it has not noticed the boundary. Here it has
noticed, and has applied the answer **in one of the three places it belongs**.
That is the shape this norm takes in a codebase where somebody has already been
told about it once.

**It is also why the two held-back assertions still need each other.** The text
is right on every control here, so assertion 3's text half passes everywhere.
What is left is exactly the two carriers, no single one of which reaches all
five frameworks:

| | what the control is left showing | caught by |
|---|---|---|
| react | class still the ahead-of-time answer | both |
| vue | class still the ahead-of-time answer | both |
| **svelte** | class **reconciled silently** — only the mark survives | **the mark alone** |
| solid | class still the ahead-of-time answer | both |
| **angular** | class reads `made-ahead-of-time made-live`; the mark is reconciled away | **the class alone** |

**react and vue carry one more token, and it is the norm's second half rather
than a second fault.** The norm is "neither reconciled **nor reported**", and
both of those frameworks report a difference and then reconcile it. Svelte,
solid and angular carry nothing extra, because they say nothing.

**The prerendering is real.** The core run is two runs: the first renders the
submitted component in a process with no browser in it and writes
`__core__/ssr-output.json`; the second puts that html on a page and brings it to
life over the top.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-live-stamp.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

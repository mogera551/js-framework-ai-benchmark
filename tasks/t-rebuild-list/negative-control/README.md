# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five registers the key listener **when a row is picked** and takes
it off **only when Close is pressed** — and nothing else is changed. Rebuild
throws every row away without anyone pressing Close, so the handler the pick
registered stays. That is `n-global-listener-accumulates` exactly.

**Close does take its own listener off.** The page looks tidy to anyone who only
ever presses Close, which is why the three shipped assertions pass: none of them
presses Rebuild while a row is picked and then reads the tally.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-rebuild-list.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five holds the total **in state** and recomputes it when the
quantity changes and **not** when the code does — and nothing else is changed.
That is `n-derived-value-from-stale-input` exactly: a derived value told about
one of its inputs and not the other.

**Which code is in force is still worked out every time**, so the page says
`SAVE` is applied while the total says it is not. That is not an accident of the
control: it is what the norm looks like in a real pricing screen, and it is why
one of the two things on the page can be right while the other is wrong.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-price-with-code.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

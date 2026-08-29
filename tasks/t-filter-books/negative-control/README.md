# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five keeps **a number per control instead of a number per page**,
and nothing else is changed.

**The guard is not missing here. It is scoped too narrowly.** That is what
separates this placement from `t-search-books` at L3, where the control simply
does not check whether the answer is still wanted. Here it **checks** — against
a number kept per control. The answer to the order control's last question is
still the order control's latest answer, so it is written down. It is just no
longer the *page's* latest answer, because the category has asked something
newer since.

**That is the mistake an implementation makes after it has learnt about this
norm.** One control, one counter, is the obvious thing to write, and it is right
until a second control exists. §4.1's L4 is adding a requirement to an existing
codebase, and adding the second control is exactly what turns a correct guard
into a wrong one.

**The service is slower for a broader category, and that is not a contrivance.**
More books is more work. So a question about `all` answers after a question
about `fiction` that was asked later, and nothing about that ordering is under
the page's control.

**A page listing every book while claiming to show fiction has not merely shown
the wrong thing** — it has told the reader something untrue about it. That is
the second held-back assertion, and it is why `[data-showing]` exists.

**Each shipped assertion answers one question before asking the next**, so there
is only ever one answer in the air and it makes no difference how narrowly a
guard is scoped. All three pass over every control.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-filter-books.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

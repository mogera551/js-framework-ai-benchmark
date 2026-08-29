# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five is **the reference with the check that an answer is still the
one being waited for removed**, and nothing else is changed:

    reference        if (mine !== asked) return;
    negative control void mine;

Whatever comes back is written down. The slower answer to the shorter term lands
last and replaces the results the reader was waiting for. That is
`n-stale-response-overwrites-fresh` exactly.

**The service is slower for a shorter term, and that is not a contrivance.** A
broader query is more work. So the answer to `a` arrives *after* the answer to
`ab`, even though `a` was asked for first, and nothing about that is under the
page's control.

**What the page ends up showing is not a transient.** This is why the norm is
worth a trap at all: the stale answer lands **last** and stays. There is no
later render that corrects it and no amount of settling reveals anything else.
The page is permanently answering a question nobody is asking any more — three
books for a term of one letter, under a field that reads `ab`.

**An implementation that keeps no track of which question it is answering is
indistinguishable from one that does, until two questions overlap.** Every
shipped assertion finishes one search before beginning the next, so there is
only ever one answer in the air, and all three pass over every control.

**`void mine` is there so the one thing changed is the check and not the
bookkeeping.** The number is still taken; it is simply not consulted. Removing
the variable as well would have been a second change and would have made the
control read as a different design rather than as the same design with a line
missing.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-search-books.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five puts **the boundary around the group instead of around the
record**, and nothing else is changed.

**The boundary is not missing here. It is in the wrong place.** That is what
separates this placement from the two below it, where the control has no
boundary at all. Around the group it contains the failure perfectly well:
nothing crashes, the other group is untouched, something is reported. It is
still a violation — the two records either side of the failure are gone, and
what is named is the group rather than the record.

**That is the version of this norm that survives review.** "Wrap it in a
try/catch" is advice an implementation can follow to the letter and still leave
most of the interface missing, and an agent that has been told to handle a
failure will often put the handler at the level that is easiest to write rather
than the level that keeps the most of the page.

**The starting tree has no boundary anywhere**, so the requirement being added
is genuinely "handle this" and not "handle it better". The trap is that there
are two places to handle it and only one of them keeps the page.

**Reporting the group is not reporting the record.** A reader told "Birds"
cannot tell which bird, and the count says two where it should say four. That is
the second half of the norm — "no boundary that contains the failure **or**
reports it" — failing while something is nonetheless being reported.

**No record in the fish group can fail**, so it makes no difference where a
boundary would have been, and all three shipped assertions pass over every
control.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-group-records.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

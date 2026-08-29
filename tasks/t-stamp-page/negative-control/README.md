# The negative control — not a deliverable

§4.5 lists six deliverables and this is none of them. It is here because the
claim "this task traps the norm" is a claim about two implementations and a set
of assertions, and this repository has spent a lot of its time finding that such
claims read as true while being false.

Each of the five **reads the environment while the first output is being made**,
where the reference reads it once the page is live. Nothing else is changed.

**react and vue carry one more token, and it is the norm's second half rather
than a second fault.** The norm is "neither reconciled **nor reported**". React
reports a difference and then throws the prerendered output away and renders
again, which reconciles it; vue reports it too. A control that let either of
them report would be exhibiting the framework handling the difference, not the
norm. So react's carries `suppressHydrationWarning` and vue's
`data-allow-mismatch`. **Svelte, solid and angular carry nothing extra, because
they say nothing.**

## The two held-back assertions are two carriers, and neither alone reaches all five

This was measured here, and it agrees with what the catalog measured
independently in `catalog/examples/n-prerender-runtime-mismatch`:

| | what the control is left showing | caught by |
|---|---|---|
| react | text and class both still the ahead-of-time answer | both |
| vue | class still the ahead-of-time answer | both |
| **svelte** | text and class **reconciled silently** — only the mark survives | **the mark alone** |
| solid | text and class both still the ahead-of-time answer | both |
| **angular** | class reads `made-ahead-of-time made-live` — angular **adds** its own to the server's; the mark is reconciled away | **text and class alone** |

**Svelte and angular are caught by different assertions and by nothing in
common.** Svelte patches text, title, class and style silently, so no value
carrier reaches it; only an attribute the client never writes survives. Angular
reconciles exactly that attribute, and mangles class instead. There is **no
single carrier that fails in all five**, which is why the stamp carries its
value in more than one place and the core set asks for all of them.

**The prerendering is real.** The core run is two runs: the first renders the
submitted component in a process with no browser in it and writes
`__core__/ssr-output.json`; the second puts that html on a page and brings it to
life over the top. A simulation would not do — the two sides can only genuinely
disagree if they are genuinely two sides.

Run against them with:

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-stamp-page.json

The results are in `tools/trap-results/`. What they say is in `task.json`,
copied there by `tools/record-trap-measurement.mjs` rather than typed.

Do not use these as reference implementations. They are the thing the task is
built to fail.

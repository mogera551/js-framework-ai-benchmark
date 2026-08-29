# t-stamp-page — a trap task at L3 for n-prerender-runtime-mismatch

A page produced twice — once where there is no page, once live — and one stamp
that has to end up saying what the live environment says.

- **Level** L3. `catalog/trap-levels.json` gives the ground itself: "The norm
  lives on the boundary between a prerender and the runtime that takes over from
  it. A task that has that boundary at all is a production-features task."
- **First in this repository against this norm.** L4 is still owed.
- **The prerendering is real, and the core run is two runs.** The first renders
  the submitted component in a process with no browser in it and writes the html
  out; the second puts that html on a page and brings it to life over the top.
  The two sides can only genuinely disagree if they are genuinely two sides.
- **The stamp carries its value in more than one place because the five
  frameworks do not agree on what survives hydration.** Svelte patches text and
  class silently and keeps only an attribute the client never writes; angular
  reconciles exactly that attribute and instead **adds** its class to the
  server's, leaving `made-ahead-of-time made-live` — neither answer. There is no
  single carrier that fails in all five, and the two held-back assertions cover
  between them what neither covers alone.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5 —
  but **not the same assertion in each**, which is the finding rather than a
  defect. `negative-control/README.md` has the table.

Three things the measurement corrected, each recorded where it happened: the
mark was written by the reference and not the violation (backwards — a carrier
here has to be something the prerender writes and the live output does not); a
shipped assertion asked for that mark and the control failed it, which makes it
a held-back assertion wearing the wrong label; and solid's `hydrate()` threw
because nothing had put `_$HY` on the page, which would have read as "solid
refuses the mismatch" and is not what it is.

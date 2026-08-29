# t-sync-rows — a trap task at L3 for n-list-row-interaction-lost

A list kept in step with a service, a note box on every row, and a **Sync** that
sometimes brings something new and sometimes brings nothing at all.

- **Level** L3. §4.1 names API communication among its production features. The
  list arrives from a service and is **normalised on arrival**, which is where a
  real page gives its rows their ids and therefore where a real page loses them.
- **The interaction state is a selection over part of what was typed** — a range
  rather than the collapsed caret `t-mark-done` takes. A reader who has selected
  a word is about to replace it; losing the selection loses the edit they were
  half-way through making, even if the text comes back.
- **The last assertion is the sharpest form this norm takes anywhere.** The
  second Sync brings back exactly what the page is already showing. Nothing about
  the list is different afterwards — and every control has still thrown every row
  away, interrupting the reader over an update with no news in it.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5.

Two things here were measured rather than assumed, and both are in
`negative-control/README.md`: renumbering by position — the mistake the L1 and
L2 placements trap — **does not bite a list that only grows at the end**, so the
control stamps the id with the fetch instead; and **solid is the mirror image of
the other four**, because `<For>` identifies a row by the object itself and the
service hands back a fresh object every call, which makes "show what the service
sent" the mistake and reconciling by id the reference's job.

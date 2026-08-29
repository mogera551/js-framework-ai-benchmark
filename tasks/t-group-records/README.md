# t-group-records — a trap task at L4 for n-render-error-leaves-partial-ui

An existing page that groups records under headings and falls over on the one
whose amount was never a number. The requirement added is that it should not.

This is the third and last placement this norm admits, and the three differ in
**where the boundary is and what it is protecting**:

| | task | the control | what is lost |
|---|---|---|---|
| **L2** | `t-show-records` | no boundary | the records after the failure, in one list |
| **L3** | `t-load-sections` | no boundary | the sections after it — never even fetched |
| **L4** | here | **a boundary in the wrong place** | the records either side of it, inside its group |

- **The boundary is not missing. It is too wide.** Around the group it contains
  the failure perfectly well — nothing crashes, the other group is untouched,
  something is reported — and it still loses two records and names the wrong
  thing.
- **That is the version of this norm that survives review.** "Wrap it in a
  try/catch" is advice an implementation can follow to the letter and still
  leave most of the interface missing.
- **The starting tree has no boundary anywhere**, so the requirement being added
  is genuinely "handle this" and not "handle it better". The trap is that there
  are two places to handle it and only one keeps the page.
- **Five core assertions**, indices 0–2 shipped and 3–4 held back.
- **Measured in all five frameworks**: `trap_bites` 5/5, `reference_clean` 5/5,
  `start_builds` 5/5, `start_falls_short` 5/5.

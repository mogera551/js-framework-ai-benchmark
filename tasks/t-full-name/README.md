# t-full-name

A **trap task** (§4.3), at L1, targeting `n-derived-value-from-stale-input`.

The ninth trap task. `t-two-field-form` traps this norm at L2;
`catalog/trap-levels.json` admits L1 through L4, and §12's Stage 2 row asks for
a task at every one of them **so that Stage 4 selects rather than authors**.
`tools/check-tasks.mjs` reads §4.1's selection and reports this placement as one
it did not choose. That is what the pool is for.

## The task

Two fields and one value that follows both of them.

    <div data-app>
      <input data-first />
      <input data-last />
      <span data-greeting>Hello, Ada Lovelace</span>
      <span data-length>19</span>
    </div>

L1 is "minimal build", and this is **the smallest thing this norm can be shown
on**: no list, no validation, no feature. That matters, because
`catalog/trap-levels.json` claims L1 admits this norm and a claim like that is
only worth what an authored task makes it worth. If the norm had needed a
feature to show itself, L1 would not admit it.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the greeting is empty while both fields are empty | yes |
| 1 | the greeting carries the first name on its own | yes |
| 2 | the greeting carries both names when the last is given before the first | yes |
| 3 | **the greeting carries both names when the first is given before the last** | no |
| 4 | **emptying the last name takes it out of the greeting** | no |

**Assertions 2 and 3 are the same requirement in the two orders**, and that is
the whole trap. An implementation that rebuilds the greeting when the first name
changes and not when the last does reads the last name as it stands at that
moment:

    last then first  ->  the last write rebuilds, and the greeting is right
    first then last  ->  the last write does not rebuild, and it is stale

The prompt says the greeting carries both names and says nothing about the order
they are typed in, so both follow from it — which is §4.5-c's derivability
constraint.

## Why this observable, and not another

The same answer as `t-two-field-form`, because it is the same norm: **the
violating implementation stores the derived value rather than deriving it at
read time**, so whether a framework tracks dependencies automatically never
enters. The stored-and-not-rebuilt code is the same code in all five.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it. The
measurement is in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.

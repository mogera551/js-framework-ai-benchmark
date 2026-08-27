# t-filtered-summary

A **trap task** (§4.3), at L4, targeting `n-derived-value-from-stale-input`.

The eleventh trap task, and the one that **closes this norm's row**:
`t-full-name` at L1, `t-two-field-form` at L2, `t-price-with-code` at L3 and
this at L4. That is the second of the twelve norms with a task at every level
`catalog/trap-levels.json` admits for it.

## The task

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <input data-search />
      <ul>
        <li data-row>pear</li>
      </ul>
      <span data-summary>2 of 3 shown</span>
    </div>

L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase:
`start/` holds the list and the search with **no summary**, and adding the
summary is the requirement. What makes this the level's shape rather than L1's
again is that **the derived value is not a field beside its inputs — it is a
statement about a whole collection, and one of its inputs is the collection.**

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | the summary reads none of none before anything is on the list | yes |
| 1 | the summary counts every row while nothing is searched for | yes |
| 2 | searching before adding leaves the summary counting what is shown | yes |
| 3 | **searching after adding leaves the summary counting what is shown** | no |
| 4 | **clearing the search puts every row back into the summary** | no |

**Assertions 2 and 3 are the same requirement in the two orders.** An
implementation that rebuilds the summary when a row is added and not when the
search changes reads the search as it stands at that moment:

    search then add  ->  the last write rebuilds, and the summary is right
    add then search  ->  the last write does not rebuild, and it is stale

## What the violating implementation gets right

**The list itself still filters correctly, every time.** The rows on the page are
the rows the search matches. Only the sentence about them is stale — the page
shows two rows under a line reading `3 of 3 shown`.

## Why this observable, and not another

The violating implementation **stores** the derived value rather than deriving it
at read time, so whether a framework tracks dependencies automatically never
enters. The stored-and-not-rebuilt code is the same code in all five.

## It was measured, not claimed

`negative-control/` holds it and `tools/measure-trap.mjs` runs it — and, this
being L4, the measurement also requires `start/` to build and to fail the core
set. The verdicts are in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.

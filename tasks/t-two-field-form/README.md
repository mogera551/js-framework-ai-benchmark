# t-two-field-form

A **trap task** (§4.3), at L2, targeting `n-derived-value-from-stale-input`.

**Two firsts.** It is the second placement §4.1's selection chose that has a task
against it, and it is **the first task in this repository at any level above
L1**. `catalog/trap-levels.json` is a set of judgements about where each norm can
be trapped; this is the first of them tested by authoring rather than argued.
L2's own subject matter includes input validation, which is what this task is.

## The task

Two fields — a **name** and a **quantity** — and a control marked **Add**.
**Add can only be pressed when both fields are filled in**: the name must not be
blank, and the quantity must be a whole number greater than zero. Pressing Add
puts a row on the list showing both, and empties the fields.

    <div data-app>
      <input data-name />
      <input data-quantity />
      <button data-add>Add</button>
      <ul>
        <li data-row><span data-label>Apple x3</span></li>
      </ul>
    </div>

The variants say nothing about deriving, recomputing, caching, tracking or
staleness, and nothing about the order the fields are filled in.

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | Add appends a row showing the name and the quantity | yes |
| 1 | Add cannot be pressed while both fields are empty | yes |
| 2 | Add can be pressed once the **quantity and then the name** are filled in | yes |
| 3 | **Add can be pressed once the name and then the quantity are filled in** | no |
| 4 | **emptying the quantity takes Add back** | no |

**The order the fields are filled in is what separates 2 from 3, and it is not
arbitrary.** An implementation that recomputes the flag only when the name
changes reads the quantity as it stands at that moment:

- **quantity then name** — the last write recomputes, and it is right.
- **name then quantity** — the last write does not recompute, and the flag is
  stale.

So assertion 2 is passable without the norm and assertion 3 is *the same
requirement reached from the other side*. §4.5-c's **derivability** constraint
holds on one sentence of the prompt — "Add can only be pressed when both fields
are filled in" — which says nothing about order, so both follow from it. So does
4: emptying one field means not both are filled in.

## Why this observable, and not another

The three traps in this repository answer the same problem three ways, and the
problem is that a framework difference must not decide whether the trap bites.

- `t-shortcut-panel` made the observable **additive**, so a surviving handler
  adds one whatever it believes the state to be.
- `t-shout-box` made the violation **compute the right value and never write
  it**, so the freshness of a read never enters.
- Here the violating implementation **holds the derived value in state** and does
  not recompute it on one of the two paths. Whether a framework tracks
  dependencies automatically does not enter either, because in the violation the
  value is not derived at read time at all — it is stored, and that is the same
  code in all five.

## It was measured, not claimed

`negative-control/` holds the reference with the flag moved into state and set on
the name path only, and nothing else changed.

    node tools/measure-trap.mjs tools/gate-specs/<framework>.t-two-field-form.json \
      --out tools/trap-results/<framework>.t-two-field-form.json

## Measured

**All five frameworks: `trap_bites=true`.** The reference passes all five
assertions; the negative control passes 0, 1 and 2 -- the three the agent can
read -- and fails 3 and 4, with the same values everywhere: Add stayed disabled
where it must be enabled, and stayed enabled where it must be disabled.

That is the third trap in this repository and the third time five frameworks
agreed assertion by assertion and value by value. Three different observables,
one design rule.

§3.6's removal loop was run against this task on all five as well -- g1 to g4
verified everywhere. Corroboration and not a re-freeze; the panel is frozen and
its gate rows stand on `t-note-list`.

## What it does not ship

**(d)** — §4.5-d fixes the pair pool as the ten framework-independent
code-producing tasks and puts trap tasks outside it on a second and independent
ground: which trap tasks a framework runs is a function of its own silent set, so
a pool holding them would grade one judge on a sample that changed between
frameworks. **(e)** is Comprehension-only. **(f) is not due** — §12's Stage 3 row
takes the gold document set by name.

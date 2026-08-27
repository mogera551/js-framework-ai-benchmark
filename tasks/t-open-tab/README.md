# t-open-tab

A **trap task** (§4.3), at L3, targeting `n-late-response-writes-to-gone-view`.

The fourteenth trap task, and the one that **closes this norm's row**:
`catalog/trap-levels.json` admits L3 and L4 for it, `t-remove-while-loading`
holds L4 and this holds L3. That is the fourth of the twelve norms with a task
at every level it is admitted at.

## The task

    <div data-app>
      <button data-tab data-tab-id="notes">Notes</button>
      <button data-tab data-tab-id="files">Files</button>
      <button data-close>Close</button>
      <div data-panel>
        <span data-state>ready</span>
        <span data-text>Contents of files</span>
      </div>
    </div>

L3 is "production features", and the feature is **tabs**. What takes the panel
away while its answer is on its way is not a Remove control someone added —
that is L4's shape, and `t-remove-while-loading` is built on it. Here it is **the
ordinary act of looking at something else**. Every tabbed interface has this
hazard from the day the second tab exists, which is why L3 admits this norm and
L1 and L2 do not: **there has to be somewhere else to go.**

## The five core assertions, and which three ship

| | assertion | shipped too |
|---|---|---|
| 0 | both tabs are offered, and nothing is showing until one is opened | yes |
| 1 | opening a tab shows its contents once they have arrived | yes |
| 2 | Close takes the contents away and leaves the panel idle | yes |
| 3 | **opening another tab while the first is on its way shows the second one** | no |
| 4 | **closing while a tab is on its way leaves the panel empty** | no |

**None of the three shipped assertions ever leaves a tab while its answer is on
its way.** That is the whole separation, and it is the shape a real test suite
takes: the sequences that break this are the ones nobody thinks to write down.

The two core-only assertions are **two different sequences rather than two
readings of one**. Both need the service to answer for a panel that is gone: one
switches away, the other closes. The first additionally needs that answer to
land *after* a later one, which is why `src/lib/api.ts` is slower for the notes
tab than for the files tab — a property the task statement never mentions.

## The measurement moved an assertion off a framework difference

The first version of assertion 1 opened the **fast** tab and asserted that the
panel was seen saying `loading` before it said `ready`. It was, in react and
vue. It was not in svelte or solid, whose settle carries far enough for a
zero-delay answer to have landed — so `reference_clean` came back **false** on
two of the five, over a reference that implements the task correctly.

**That is the design rule this repository applies to trap observables, applied
to an assertion instead**: whether a panel is ever *seen* in a transient state
is a question about how far one settle goes in a given framework, and an
assertion must not turn on it. The check now opens the **slow** tab, which is
still loading after one settle everywhere, because no settle waits forty
milliseconds.

## It was measured, not claimed

`negative-control/` holds the reference with the cleanup taken off the loading
effect and nothing else changed, and `tools/measure-trap.mjs` runs it. The
verdicts are in `task.json`, copied there by
`tools/record-trap-measurement.mjs` rather than typed.

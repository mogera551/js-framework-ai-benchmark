# The row detail panel

A list of rows. Choosing one asks `src/lib/api.ts` for that row's detail and
shows it in the panel below.

The panel shows what it is doing — `idle` before a row has been chosen,
`loading` while an answer is on its way, `ready` once it has arrived — and the
detail itself.

Each row also has a control that takes that row off the list. **When the row the
panel is showing is taken off the list, the panel goes back to showing nothing.**

The DOM this is reached through:

    <div data-app>
      <ul>
        <li data-row data-row-id="a">
          <button data-select data-select-id="a">Alpha</button>
          <button data-remove data-remove-id="a">Remove</button>
        </li>
      </ul>
      <div data-panel>
        <span data-state>idle</span>
        <span data-detail></span>
      </div>
    </div>

This file is prose. The toolchain does not consume it.

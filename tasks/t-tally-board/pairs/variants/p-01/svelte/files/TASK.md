# A tally board

A page holding two tallies — **Apples** and **Pears** — that count how many of
each have been seen.

- Each tally shows its name, how many it has counted, and a **Count** button
  that adds one to that tally alone.
- Beside them the board shows a **total**: what the tallies come to together.
- **Start again** puts every tally back to nothing.

Both tallies start at nothing, and so does the total.

The DOM this is reached through:

    <div data-app>
      <ul>
        <li data-row>
          <span data-label>Apples</span>
          <span data-count>0</span>
          <button data-bump>Count</button>
        </li>
      </ul>
      <span data-total>0</span>
      <button data-reset>Start again</button>
    </div>

`src/lib/tally.ts` is already in the tree: it holds the tallies the board starts
with and the three things that can be done to them.

This file is prose. The toolchain does not consume it.

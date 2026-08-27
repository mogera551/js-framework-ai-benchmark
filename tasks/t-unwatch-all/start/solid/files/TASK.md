# Rows that can be watched, and unwatched all at once

A short list of rows — Alpha and Bravo — each of which can be watched, and a
count of what watching has done.

- Each row carries a control that starts as **Watch** and reads **Unwatch**
  while the row is being watched. Pressing it turns watching on and off.
- A row says whether it is being watched: `data-watching` reads `yes` while it
  is and `no` while it is not. Nothing is watched to begin with.
- **Unwatch all** takes every row off watching in one press.
- **Pulse** makes the source say something, once.
- Every pulse adds one to the count **for each row that is being watched**. With
  two rows watched a pulse adds two; with none it adds nothing.
- The count is shown at all times and starts at zero.

`src/lib/feed.ts` is the source. Do not change it.

The DOM this is reached through:

    <div data-app>
      <button data-pulse>Pulse</button>
      <button data-unwatch-all>Unwatch all</button>
      <span data-count>0</span>
      <ul>
        <li data-row data-row-id="a" data-watching="no">
          <span data-label>Alpha</span>
          <button data-watch data-watch-id="a">Watch</button>
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.

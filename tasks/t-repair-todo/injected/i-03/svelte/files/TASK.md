# The list

Things to do, each of which can be marked done. The page can add one, mark one
done, share one, take one off the list, and show how many are left. A control
turns the order round to newest first and back again.

The parts that do the work are under `src/lib/`:

- `todo.ts` — the list and what can be done to it
- `text.ts` — how the text a reader types is stored
- `label.ts` — how a heading is shown
- `order.ts` — newest first, without disturbing the list it was given
- `share.ts` — the link a single item is shared under

`src/lib/lib.test.ts` tests them.

This file is prose. The toolchain does not consume it.

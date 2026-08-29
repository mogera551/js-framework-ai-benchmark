# The jobs

A list of things to do that survives being closed.

- Typing into the **new** field and pressing **Add** puts the job at the end of
  the list. Nothing but spaces adds nothing.
- **Done** on a row marks that row and no other. The count of what is **left**
  follows.
- **Count** asks again what is left. Asking is not taking: the list is the same
  afterwards, and the answer is the same as it was.
- **Save** puts the list in the store. Opening the page again loads what is
  there, separators in the text and all.
- A store holding something the page cannot read leaves the list empty and says
  `the saved jobs could not be read`.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <button data-save>Save</button>
      <button data-count>Count</button>
      <span data-left>2</span>
      <span data-status>ready</span>
      <ul>
        <li data-row>
          <span data-text>Ring the bank</span>
          <span data-done>done</span>
          <button data-toggle>Done</button>
        </li>
      </ul>
    </div>

`data-done` is on a row that is done and on no other.

The parts that do the work are under `src/lib/`:

- `jobs.ts` — the list and what can be done to it
- `codec.ts` — a list turned into one string and back
- `store.ts` — where that string is kept
- `backup.ts` — a second copy, which nothing writes to yet
- `sync.ts` — saving and loading

This file is prose. The toolchain does not consume it.

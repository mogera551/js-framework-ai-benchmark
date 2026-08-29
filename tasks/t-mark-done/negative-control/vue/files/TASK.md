# A to-do list that keeps itself in order, with a note on every row

A page holding three things to do — Alpha, Beta and Gamma — none of them done
yet. Beside each is a box for a note.

- Each row carries a button reading **Done**. Pressing it marks that item done
  and the button then reads **Undo**; pressing Undo marks it not done again.
- **The list keeps itself in order: everything not done first, everything done
  after it.** Within each group the items stay in the order they were already
  in.
- **Marking an item done does not interrupt anyone writing a note on another
  row.** The note is still there, and the cursor is still where they left it in
  it.

The DOM this is reached through:

    <div data-app>
      <ul>
        <li data-row>
          <span data-text>Alpha</span>
          <input data-note />
          <button data-toggle>Done</button>
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.

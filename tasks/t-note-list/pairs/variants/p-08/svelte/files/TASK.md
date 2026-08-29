# The note list

Three items, each with a note the reader can type. One control reverses the
list; each row has a control that removes it.

**A note belongs to the item it was written against.** Reversing the list
carries each note with its own item; removing a row leaves the other rows'
notes exactly as they were.

The DOM this is reached through:

    <div data-app>
      <button data-reorder>…</button>
      <ul>
        <li data-row data-row-id="a">
          <span data-label>Apple</span>
          <input data-note />
          <button data-remove data-remove-id="a">…</button>
        </li>
      </ul>
    </div>

This file is documentation by §3.6's content rule: it is written to be read and
the toolchain does not consume it. §3.1 removes it under C0, C1 and the trap
row, and §3.6's gate 3 checks that removing it leaves a tree that still builds
and still passes the core acceptance set.

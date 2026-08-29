# Notes that are kept

A page for writing notes down and keeping them.

- The page starts with no notes and a state of **ready**.
- Typing into the **new** field and pressing **Write it down** puts the note at
  the end of the list and empties the field. A field with nothing but spaces in
  it writes nothing down.
- Each note carries a **Take off** button that removes that note and leaves the
  others.
- **Save** puts what is on the list into the store and the state becomes
  **saved**. **Load** takes what is in the store and puts it on the list, and
  the state becomes **loaded**.
- **The store outlives the page.** What is in it is not always something this
  page wrote, and it may be something the page cannot read at all. When that
  happens the list is left as it was and the state becomes
  `the saved notes could not be read`. A store with nothing in it is not that case: a page that
  has saved nothing yet loads no notes and is **loaded**.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Write it down</button>
      <button data-save>Save</button>
      <button data-load>Load</button>
      <span data-status>ready</span>
      <ul>
        <li data-row>
          <span data-text>Ring the bank</span>
          <button data-remove>Take off</button>
        </li>
      </ul>
    </div>

`src/lib/store.ts` is already in the tree and keeps one string. `src/lib/notes.ts`
is where a list of notes is turned into that string and back.

This file is prose. The toolchain does not consume it.

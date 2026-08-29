# A list of birds you can search, each with a box to tick

An existing page lists four birds — Owl, Kestrel, Heron and Wren — each with a
box beside it that can be ticked.

Add one requirement to it:

- A **search field** above the list. As it is typed into, the list narrows to
  the birds whose name contains what has been typed, ignoring case. Emptying the
  field shows all four again, in their original order.
- **Searching does not undo what somebody has already ticked.** A box that is
  ticked stays ticked while the list narrows around it, and is still ticked when
  the search is cleared.

The DOM this is reached through:

    <div data-app>
      <input data-search />
      <ul>
        <li data-row>
          <span data-name>Owl</span>
          <input data-pick type="checkbox" />
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.

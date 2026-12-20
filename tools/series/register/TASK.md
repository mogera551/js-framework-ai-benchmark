# The class register

A page that keeps the register of a class.

- **Add** puts the name in the field on the register, after the pupils already on it,
  and empties the field. A name that is blank, or the same as a pupil's already on the
  register, adds nothing.
- Each pupil has a **Remove** button, which takes that pupil off and leaves the others.
- The page shows how many pupils it lists.
<!-- @2{ -->
- Each pupil is **absent** when added; **Present** marks the pupil present, and pressing
  it again marks them absent. The page shows how many of the pupils it lists are present.
<!-- }@ -->
<!-- @3{ -->
- Each pupil is in group **Red** or **Blue**, Red when added; **Switch** moves a pupil
  to the other group. **All**, **Red** and **Blue** show every pupil or one group's
  (All to begin with), and both counts count the pupils shown.
<!-- }@ -->
<!-- @4{ -->
- **Save** keeps the register — names, marks and groups — in `src/lib/store.ts`, which
  keeps one string, and the page says `saved`. **Load** replaces the register with what
  the store keeps and says `loaded`; an empty store loads an empty register. A store
  holding something the page cannot read leaves the register as it was, and the page
  says `the register could not be read`. Which group is shown is not kept.
<!-- }@ -->
<!-- @5{ -->
- **Take back** undoes the last change to the register — an add, a removal, a mark, a
  switch or a load — and each further press the one before it. Showing a group and
  saving are not changes to the register. With nothing to take back the register stays
  as it is and the page says `nothing to take back`.
<!-- }@ -->

The DOM this is reached through:

    <div data-app>
      <input data-name /> <button data-add>Add</button>
      <!-- @3{ -->
      <button data-show-all>All</button> <button data-show-red>Red</button> <button data-show-blue>Blue</button>
      <!-- }@ -->
      <button data-save>Save</button> <button data-load>Load</button><!-- @4+ -->
      <button data-undo>Take back</button><!-- @5+ -->
      <p data-status>saved</p><!-- @4+ -->
      <span data-count>2</span>
      <span data-present-count>1</span><!-- @2+ -->
      <ul>
        <li data-pupil>
          <span data-pupil-name>Ada</span>
          <span data-mark>present</span> <button data-present>Present</button><!-- @2+ -->
          <span data-group>Red</span> <button data-switch>Switch</button><!-- @3+ -->
          <button data-remove>Remove</button>
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.

# The class register

A page that keeps the register of a class.

- **Add** puts the name in the field on the register, after the pupils already on it,
  and empties the field. A name that is blank, or the same as a pupil's already on the
  register, adds nothing.
- Each pupil has a **Remove** button, which takes that pupil off and leaves the others.
- The page shows how many pupils it lists.
- Each pupil is **absent** when added; **Present** marks the pupil present, and pressing
  it again marks them absent. The page shows how many of the pupils it lists are present.

The DOM this is reached through:

    <div data-app>
      <input data-name /> <button data-add>Add</button>
      <span data-count>2</span>
      <span data-present-count>1</span>
      <ul>
        <li data-pupil>
          <span data-pupil-name>Ada</span>
          <span data-mark>present</span> <button data-present>Present</button>
          <button data-remove>Remove</button>
        </li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.

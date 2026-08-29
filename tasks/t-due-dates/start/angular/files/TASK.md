# The plan

Things to do.

- The page starts with nothing on the plan.
- Typing into the **new** field and pressing **Add** puts the thing at the end
  of the plan and empties the field. Nothing but spaces adds nothing.
- Each row carries a **Take off** button that removes that row and leaves the
  rest.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <button data-add>Add</button>
      <ul>
        <li data-row>
          <span data-text>Ring the dentist</span>
          <button data-remove>Take off</button>
        </li>
      </ul>
    </div>

`src/lib/plan.ts` is where the plan and the work on it live. No framework
belongs in it.

This file is prose. The toolchain does not consume it.

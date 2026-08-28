# The plan, with dates

Things to do, in the order they are to be done in.

- The page starts with nothing on the plan.
- Typing into the **new** field and pressing **Add** puts the thing on the plan
  and empties both fields. Nothing but spaces adds nothing.
- A thing may be given a **due** date, and may be given none.
- The plan is shown **soonest first**. Everything with no date comes after
  everything with one, among themselves in the order they were added.
- A date that has already gone by is **marked**. The day the page treats as
  today is `TODAY` in `src/lib/plan.ts`; nothing undated is ever past.
- Each row carries a **Take off** button that removes that row and leaves the
  rest.

The DOM this is reached through:

    <div data-app>
      <input data-new />
      <input data-due />
      <button data-add>Add</button>
      <ul>
        <li data-row>
          <span data-text>Ring the dentist</span>
          <span data-due-shown>2026-04-01</span>
          <span data-overdue>past</span>
          <button data-remove>Take off</button>
        </li>
      </ul>
    </div>

`data-due-shown` is there on every row and is empty where there is no date.
`data-overdue` is there only on a row whose date has gone by.

`src/lib/plan.ts` is where the plan and the work on it live. No framework
belongs in it.

This file is prose. The toolchain does not consume it.

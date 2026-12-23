# A week of habits

A page that keeps track of habits over a week.

- **Add** puts a habit at the end of the list. A blank name adds nothing.
- Each habit has seven checkboxes, Monday to Sunday, how many days it was done
  (`3 of 7`), its best run (the most days one straight after another) and **Drop**.
- **New week** clears every day and keeps the habits.
- The habits and their days are kept in `src/lib/store.ts`, which keeps one string, and a
  page opened later shows them again. Where the store holds something the page cannot
  read, it opens with no habits and says `the habits could not be read`.

The DOM this is reached through:

    <div data-app>
      <input data-new-habit /> <button data-add>Add</button> <button data-new-week>New week</button>
      <p data-said></p>
      <li data-habit>
        <span data-habit-name>Walk</span>
        <input type="checkbox" data-day /> … seven of them
        <span data-done>3 of 7</span> <span data-run>2</span>
        <button data-drop>Drop</button>
      </li>
    </div>

This file is prose. The toolchain does not consume it.

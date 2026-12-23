# The workshop's week

A repair workshop's week on one page: each day with its jobs, in the order they are to
be done. A job is open, done or billed.

- **Done** finishes a job. **Put off** puts it on the next day the shop is open.
- Several jobs can be chosen and finished together with **Finish chosen**.
- **Bring here** puts the chosen jobs on a day, and **Clear** moves a day's jobs on to
  later days, each as far as there is room.
- The search shows the jobs whose title holds what is typed.
- **Undo** takes back the last change, and the one before it, and so on.
- The page says what the last press came to, and keeps a log of what was done.
- The week is kept in `src/lib/store.ts`, and a page opened later shows it again.

What each change keeps to is written in the code that makes it.

The DOM this is reached through:

    <div data-app>
      <input data-find />
      <button data-finish-chosen> <button data-undo>
      <p data-said>
      <section data-day> … one per day
        <h2 data-day-name> <p data-room>
        <button data-bring> <button data-clear>
        <li data-job> … one per job shown
          <input type="checkbox" data-choose />
          <span data-title> <span data-state> <strong data-call>
          <button data-finish> <button data-put-off>
      <li data-log> … one per line of the log

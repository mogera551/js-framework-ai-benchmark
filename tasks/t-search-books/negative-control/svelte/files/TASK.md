# A search field that answers as you type

The service is already in the tree, in `api.ts`: `search(term)` answers with the
books whose titles start with the term, ignoring case, and answers with nothing
for an empty term.

- The page starts with an empty field, no results, nothing named as the term the
  results are for, and a state of **ready**.
- **Every keystroke asks the service again.** While an answer is on its way the
  state is **searching**; when the results are shown it is **ready** again.
- **The page always shows the results for what is in the field**, together with
  that term. Emptying the field clears the results.

The DOM this is reached through:

    <div data-app>
      <input data-term />
      <span data-for>ab</span>
      <span data-status>ready</span>
      <ul>
        <li data-result>Absalom, Absalom!</li>
      </ul>
    </div>

`[data-status]` reads `ready` or `searching`. `[data-for]` is the term the
results on the page are the answer to.

This file is prose. The toolchain does not consume it.

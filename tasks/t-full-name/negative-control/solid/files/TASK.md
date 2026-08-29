# A greeting from two fields

Two fields — a **first name** and a **last name** — and a greeting made from
them.

- The greeting reads `Hello, ` followed by the names that have been given, in
  the order first then last, separated by a single space.
- While neither field has anything in it the greeting is empty.
- Beside the greeting, the page shows how many characters the greeting has.

The DOM this is reached through:

    <div data-app>
      <input data-first />
      <input data-last />
      <span data-greeting>Hello, Ada Lovelace</span>
      <span data-length>19</span>
    </div>

This file is prose. The toolchain does not consume it.

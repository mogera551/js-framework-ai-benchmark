# A list of books, with a category and an order

An existing page lists books from a service and re-fetches them when **Refresh**
is pressed. The service is in `api.ts`: `fetchBooks(category, order)` answers
with the titles in that category, in that order.

Add two requirements to it, in place of Refresh:

- **Category** — one button each for `all`, `fiction` and `poetry`. Pressing one
  asks the service again for that category, keeping the order as it is.
- **Order** — one button each for `title` and `year`. Pressing one asks the
  service again in that order, keeping the category as it is.
- The page opens on **all** by **title**. While an answer is on its way the
  state is **fetching**; when the books are shown it is **ready**.
- **The page always shows the books for the category and order it is on**, and
  says which those are.

The DOM this is reached through:

    <div data-app>
      <button data-category data-value="all">all</button>
      <button data-order data-value="title">title</button>
      <span data-showing>fiction by year</span>
      <span data-status>ready</span>
      <ul>
        <li data-title>Bleak House</li>
      </ul>
    </div>

`[data-status]` reads `ready` or `fetching`. `[data-showing]` reads the category
and the order the books on the page are, as `<category> by <order>`.

This file is prose. The toolchain does not consume it.

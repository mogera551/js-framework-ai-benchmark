# A list of books, refreshed on demand

A page that lists books from a service and re-fetches them when **Refresh** is
pressed. The service is in `api.ts`: `fetchBooks(category, order)` answers with
the titles in that category, in that order. The page asks for `all` by `title`.

While an answer is on its way the state is **fetching**; when the books are
shown it is **ready**, and the page says which category and order they are.

The DOM this is reached through:

    <div data-app>
      <button data-refresh>Refresh</button>
      <span data-showing>all by title</span>
      <span data-status>ready</span>
      <ul>
        <li data-title>Beloved</li>
      </ul>
    </div>

This file is prose. The toolchain does not consume it.

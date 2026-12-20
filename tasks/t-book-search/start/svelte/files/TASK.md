# The library's shelf

A page that lists the library's books.

- When the page opens it asks the service in `src/lib/api.ts` for every book. It says
  **loading** until they come, then lists them and says **ready**; if the service
  fails it says **failed** and lists nothing.
- Each book shows its title and whether it is starred, with a **Star** button that
  asks the service to change the star; the star changes once the service has answered.
- The service answers later, not always in the order it was asked, and any call may
  fail.

The DOM this is reached through:

    <div data-app>
      <p data-state>ready</p>
      <ul>
        <li data-book>
          <span data-title>Atlas</span>
          <span data-star-state>not starred</span>
          <button data-star>Star</button>
        </li>
      </ul>
    </div>

`src/lib/api.ts` is the service, and the page asks everything through it.

This file is prose. The toolchain does not consume it.

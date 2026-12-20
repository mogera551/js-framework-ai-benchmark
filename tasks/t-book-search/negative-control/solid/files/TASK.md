# The library's shelf

A page that lists the library's books, searches them, removes them and stars them.

- When the page opens it asks the service in `src/lib/api.ts` for every book, saying
  **loading** until they come and **ready** when they have.
- **Search**: every change to the field asks the service at once. Only the latest
  search is ever shown; an earlier one's answer never is, whenever it comes, and while
  the latest is waiting the list goes on showing what it showed.
- When the latest search fails the page says **failed**, lists nothing and offers
  **Retry**, which asks the latest search again.
- **Remove** takes a book off at once and asks the service; a book whose removal is
  waiting or done is never shown, and one whose removal failed is shown again where
  the latest answer has it.
- **Star** flips a book's star at once and asks the service. While a press is waiting
  the book shows its latest press; once none is, the star the service last confirmed,
  or the latest answer's.
- The service answers later, not always in the order it was asked, and any call may
  fail.

The DOM this is reached through:

    <div data-app>
      <input data-search />
      <p data-state>ready</p>
      <button data-retry>Retry</button>   (only while failed)
      <ul>
        <li data-book>
          <span data-title>Atlas</span>
          <span data-star-state>not starred</span>
          <button data-star>Star</button>
          <button data-remove>Remove</button>
        </li>
      </ul>
    </div>

`src/lib/api.ts` is the service, and the page asks everything through it.

This file is prose. The toolchain does not consume it.

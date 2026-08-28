# The feed, in batches

The page asks for one batch of items at a time.

- It asks for a batch as soon as it is shown, and says **loading** until
  something comes back.
- What comes back is shown, and the page says **ready**.
- An ask that fails leaves the page saying **failed**, with the reason beside
  it, and offers **Retry**.
- **Retry** asks again.

The DOM this is reached through:

    <div data-app>
      <span data-state>ready</span>
      <span data-problem></span>
      <button data-retry>Retry</button>
      <ul>
        <li data-item>
          <span data-title>The first item</span>
        </li>
      </ul>
    </div>

`src/lib/paging.ts` says which batch is asked for next. `src/lib/feed.ts` is
where a batch comes from. Neither carries a framework.

This file is prose. The toolchain does not consume it.

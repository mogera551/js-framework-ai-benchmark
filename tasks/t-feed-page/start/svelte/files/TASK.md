# The feed

- The page loads the feed as soon as it is shown, and says **loading** until
  something comes back.
- What comes back is shown in the order it came, and the page says **ready**.
- An answer that is not a feed, or no answer at all, leaves the page saying
  **failed** with the reason beside it, and showing nothing.
- **Load again** asks again. It replaces what is shown rather than adding to it,
  and it clears a problem that is no longer true.

## The version this is written against

This page is written in **Svelte 4** syntax and loads in `onMount`, holding
what it has in a `writable` store read through `$feed`. The component carries
`<svelte:options runes={false} />` because this scaffold turns runes mode on for
the whole project. The current API is `$state` and `$effect`, and no store at all.

The DOM this is reached through:

    <div data-app>
      <span data-state>ready</span>
      <span data-problem></span>
      <button data-again>Load again</button>
      <ul>
        <li data-post>
          <span data-title>The first post</span>
        </li>
      </ul>
    </div>

`data-state` is one of `loading`, `ready` or `failed`. `data-problem` is empty
except where the page has failed.

`src/lib/feed.ts` is what a page does with a feed and `src/lib/transport.ts` is
where the feed comes from. Neither carries a framework, and a migration does not
touch either.

This file is prose. The toolchain does not consume it.

# A stamp on a page

The page is produced twice: once ahead of time, where there is no page yet, and
once live in the reader's browser, which takes over from what was produced ahead
of time. It carries one **stamp**, showing `catalogue` as its text and wearing
`classFor` of that as its class.

`env.ts` is already in the tree: `readEnv()` answers `made ahead of time` in the
first place and `made live` in the second, and `classFor(value)` turns a value
into the class the stamp wears.

The DOM this is reached through:

    <span data-stamp class="catalogue">catalogue</span>

This file is prose. The toolchain does not consume it.

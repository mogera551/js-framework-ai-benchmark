# A stamp that has to say where the page is

The page is produced twice: once ahead of time, where there is no page yet, and
once live in the reader's browser, which takes over from what was produced ahead
of time. An existing page carries one **stamp**, showing `catalogue` as its text
and wearing `classFor` of that as its class.

`env.ts` is already in the tree: `readEnv()` answers `made ahead of time` in the
first place and `made live` in the second, and `classFor(value)` turns a value
into the class the stamp wears.

Add one requirement to it:

- The stamp's value is what `readEnv()` says, and until the live environment has
  been read it is `pending`. A stamp whose value is `made ahead of time` also
  carries `data-early`.
- **Once the page is live the stamp says what the live environment says**: in
  its text, in its class, and with nothing left on it from before.

The DOM this is reached through:

    <span data-stamp class="made-live">made live</span>

and, before the live environment has been read:

    <span data-stamp class="pending">pending</span>

This file is prose. The toolchain does not consume it.

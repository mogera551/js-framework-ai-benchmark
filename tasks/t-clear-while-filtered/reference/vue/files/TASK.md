# The list

Three things to do, each of which can be marked done. A filter shows **all** of
them, only the **active** ones, or only the **done** ones. A control marked
**Clear completed** takes the done ones off the list.

The list and the operations on it are in `src/lib/store.ts`. Which rows the
reader sees, given the list and the filter, is in `src/lib/filter.ts`. The
component renders what those return and holds no logic of its own.

This file is prose. The toolchain does not consume it.

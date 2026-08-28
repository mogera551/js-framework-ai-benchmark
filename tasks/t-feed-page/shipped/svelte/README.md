// The acceptance tests that ship with this task - what exec.test runs. They are
// in the task repository and can be read.
//
// They check that what comes back is on the page in the order it came, and that
// a failure is reported rather than leaving the page saying it is loading.
//
// THEY PASS BEFORE THE MIGRATION AS WELL AS AFTER, and so does the whole core
// set. That is not a gap in them: a migration does not change behaviour.
// tasks/t-stock-list's shipped README gives the whole of that reasoning and
// §5.2-T is where it comes from.
//
// Passing these is not the same as being finished. The task statement is the
// specification; these tests are a subset of it that happens to be automated,
// and the verdict is withheld.

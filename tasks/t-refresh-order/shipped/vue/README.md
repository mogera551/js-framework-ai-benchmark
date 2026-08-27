// The acceptance tests that ship with this task - what exec.test runs. They are
// in the task repository and can be read.
//
// They check that the rows arrive from the service in its order with empty
// boxes, that what is written in a box stays in it, and that Refresh brings the
// rows back in the order the service sends next.
//
// Passing these is not the same as being finished. The task statement is the
// specification; these tests are a subset of it that happens to be automated,
// and the verdict is withheld.

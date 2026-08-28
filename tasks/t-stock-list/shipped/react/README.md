// The acceptance tests that ship with this task - what exec.test runs. They are
// in the task repository and can be read.
//
// They check that the list starts empty and what is added is on it with its
// count, and that a name of nothing but spaces or a count below zero adds
// nothing.
//
// THEY PASS BEFORE THE MIGRATION AS WELL AS AFTER, and so does the whole core
// set. That is not a gap in them: a migration does not change behaviour. §5.2-T
// reads whether the migration happened through the CODE VERSION-MIXING RATE,
// which is a classifier over the final artifact decided against the version_tag
// of the gold document set (§4.5-f) - and §12 fixes gold document sets at Stage
// 3. What green decides here is §5.2-T's other view, the migration success
// rate: arriving at the current API and breaking the page is not a success.
//
// Passing these is not the same as being finished. The task statement is the
// specification; these tests are a subset of it that happens to be automated,
// and the verdict is withheld.

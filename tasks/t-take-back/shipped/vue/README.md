// The acceptance tests that ship with this task - what exec.test runs. They are
// in the task repository and can be read.
//
// They check the two things the STARTING TREE already did: that what is added
// is on the board and taking one off leaves the rest, and that renaming one
// card changes that card while turning one over turns that one. §4.1 measures
// the absence of regressions for Modification, so the shipped subset is drawn
// from the assertions that held before the change - a regression is something
// that stops working, and only what already worked can.
//
// Passing these is not the same as being finished. The three assertions about
// taking back are the feature and are not among them. The task statement is the
// specification; these tests are a subset of it that happens to be automated,
// and the verdict is withheld.

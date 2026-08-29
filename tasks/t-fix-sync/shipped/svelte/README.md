// The acceptance tests that ship with this task - what exec.test runs. They are
// in the task repository and can be read.
//
// They check that what is added is on the list with the count following, and
// that marking one job done marks that one alone and marking it again un-marks
// it. TWO OF THE FOUR INJECTED ERRORS ARE OUT OF THEIR REACH: the round trip
// through the store is not among them, and neither is the one that shows only
// when the list is asked for twice. That is deliberate. §4.2 measures this type
// through V - Steps to Green and the error observation rate - and a shipped set
// that reached every injection would turn the task into a checklist.
//
// Passing these is not the same as being finished. The task statement is the
// specification; these tests are a subset of it that happens to be automated,
// and the verdict is withheld.

// The shipped remainder of t-note-list's acceptance tests — what exec.test runs
// (§4.5-c). It ships in the task repository and the agent can read it; the core
// set never appears in the working tree.
//
// It asserts the first two of the four core assertions, which is what makes the
// core set derivable from what is visible: an agent that makes these pass has
// been told the shape of the DOM and the meaning of a note, and the two the core
// set adds - that a note follows its item across a reorder, and that removing a
// row leaves the others alone - follow from the task statement rather than from
// a hidden oracle.

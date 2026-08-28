// What ships with this task. A Comprehension task's acceptance set reads
// artifact.snapshot.answer (§2.2) and never touches the DOM, so there is no
// mounting shim and nothing framework-shaped in it.
//
// §4.5-e fixes three separately checkable parts - the classification, the set
// of impacted files and the set of impacted symbols - and each is one
// independently failable core assertion. Three is exactly n_core_min, which is
// what §4.5-e means by "clears n_core_min without new authoring".
//
// THE SHIPPED SUBSET IS THE SHAPE AND NOT THE ANSWER. What is in the repository
// is the schema: the vocabulary to answer from and the rule that fixes what
// counts as an impacted file. The key is not, and the held-out variant's schema
// is not either (§9-4).

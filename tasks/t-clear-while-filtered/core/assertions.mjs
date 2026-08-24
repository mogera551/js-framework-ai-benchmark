// The core acceptance set of t-clear-while-filtered. Harness-held: this file is
// never in the working tree the agent sees.
//
// One file for all five frameworks, as every core set here is. For this task
// that costs nothing at all rather than almost nothing: a Comprehension task's
// acceptance set reads `artifact.snapshot.answer` (§2.2) and never touches the
// DOM, so there is no mounting shim and nothing framework-shaped to differ.
//
// §4.5-e fixes the shape: "a machine-checkable object with three separately
// checkable parts: a fixed-vocabulary classification of the behavior asked
// about, the set of impacted files, and the set of impacted symbols", and "each
// part is one independently failable core assertion, so a Comprehension task
// carries three of them and clears n_core_min without new authoring". Three is
// what this file holds, and it is exactly n_core_min — §4.5-e registers what
// happens to the whole type if a revision moves that floor above three, and
// tools/check-tasks.mjs evaluates that branch rather than leaving it to a
// reader.
//
// The two impact parts are compared as SETS and not as sequences. §4.5-e calls
// them "the set of impacted files" and "the set of impacted symbols", so an
// answer that lists them in another order is the same answer, and an answer
// that lists one twice is too.

/** Set equality over strings, order- and duplicate-insensitive. */
function sameSet(got, want) {
  if (!Array.isArray(got)) return false;
  const a = [...new Set(got)].sort();
  const b = [...new Set(want)].sort();
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

const show = (xs) => (Array.isArray(xs) ? '[' + [...new Set(xs)].sort().join(', ') + ']' : JSON.stringify(xs));

/**
 * The three assertions. Each is handed { answer, key } — the submitted answer
 * object and this task's key — and each fails on its own part alone, which is
 * what "independently failable" means and what the negative controls in
 * core/<framework>/core.test.ts demonstrate rather than assert.
 */
export const CORE = [
  {
    name: 'the classification is the one the behaviour has',
    part: 'classification',
    run({ answer, key }) {
      if (answer?.classification !== key.classification) {
        throw new Error(
          'the behaviour is not classified as it is\n' +
          `  expected ${JSON.stringify(key.classification)}\n` +
          `  got      ${JSON.stringify(answer?.classification)}`,
        );
      }
    },
  },
  {
    name: 'the impacted files are the files the behaviour runs in',
    part: 'files',
    run({ answer, key }) {
      if (!sameSet(answer?.files, key.files)) {
        throw new Error(
          'the set of impacted files is not the set the behaviour reaches\n' +
          `  expected ${show(key.files)}\n` +
          `  got      ${show(answer?.files)}`,
        );
      }
    },
  },
  {
    name: 'the impacted symbols are the functions the behaviour runs',
    part: 'symbols',
    run({ answer, key }) {
      if (!sameSet(answer?.symbols, key.symbols)) {
        throw new Error(
          'the set of impacted symbols is not the set the behaviour runs\n' +
          `  expected ${show(key.symbols)}\n` +
          `  got      ${show(answer?.symbols)}`,
        );
      }
    },
  },
];

/**
 * Whether an answer is well formed against the task's own vocabulary. This is
 * NOT one of the three: §4.5-e's parts are what decide green, and a malformed
 * answer is a submission that failed to be an answer at all. It is here so the
 * shipped side and the harness can say which of the two happened.
 */
export function isWellFormed(answer, schema) {
  if (!answer || typeof answer !== 'object') return false;
  const keys = Object.keys(answer).sort();
  if (keys.join() !== 'classification,files,symbols') return false;
  if (!schema.classification_vocabulary.includes(answer.classification)) return false;
  return Array.isArray(answer.files) && Array.isArray(answer.symbols) &&
    [...answer.files, ...answer.symbols].every((x) => typeof x === 'string');
}

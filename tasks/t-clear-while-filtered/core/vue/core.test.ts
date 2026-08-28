// The core acceptance set, run in this framework's scaffold.
//
// Same file for all five, because a Comprehension task's acceptance set reads
// an answer object and never mounts anything. What differs is only the vitest
// config each scaffold needs.
//
// Three things run here, and only the first is the acceptance set:
//
//   1. CORE passes on the reference answer. That is what §3.6's gate 3 asks of
//      every task — the core set on the untouched reference — and for this type
//      the reference is the answer key, since the subject produces an answer
//      object and not code (§4.5-b, §4.5-e).
//
//   2. The key is a true statement about the tree it ships with: the files it
//      names exist and export the symbols it names. Without this, 1 is key
//      against key and says nothing at all, and the key could drift from the
//      code it describes with nothing to notice.
//
//   3. Three wrong answers, each wrong in exactly one part, each failing
//      exactly the assertion for that part and no other. "Independently
//      failable" is §4.5-c's requirement and this demonstrates it rather than
//      asserting it — the same job the trap tasks' negative controls do.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { CORE, isWellFormed } from './assertions.mjs';
import key from './key.json';
import schema from './schema.json';

const answer = key.answer;

// §4.5-e splits the schema and the key by VARIANT and requires the variants to
// share no label. So the pair has to be read as a pair: a key names a label, and
// which vocabulary that label belongs to is what the schema beside it says.
// Before §145 there was one vocabulary and the question could not be asked.
describe('the key and the schema are the same variant s', () => {
  it('they name the same question', () => {
    expect(key.question_id).toBe(schema.question_id);
    expect(key.side).toBe(schema.side);
  });
  it('the key s answer is well formed against that variant s vocabulary', () => {
    expect(isWellFormed(answer, schema)).toBe(true);
  });
});

describe('t-clear-while-filtered — the core acceptance set', () => {
  for (const assertion of CORE) {
    it(assertion.name, () => { assertion.run({ answer, key: key.answer }); });
  }
});

/**
 * Whether a source file exports a function by this name.
 *
 * A REGEX AND NOT A SUBSTRING. This asked for the literal "export function
 * <name>" until §154, which is what one export looks like rather than what an
 * export looks like: t-retry-after-failure's fetchPage is "export async
 * function", and the reference failed its own gate 3 on three assertions at
 * once. The check had been fitted to the only task that existed when it was
 * written.
 */
function exportsFunction(source: string, symbol: string): boolean {
  return new RegExp('export\\s+(?:async\\s+)?function\\s+' + symbol + '\\b').test(source);
}

describe('the answer key is true of the tree it ships with', () => {
  for (const file of answer.files) {
    it(`${file} exists and exports what the key names`, () => {
      const source = readFileSync(file, 'utf8');
      const exported = answer.symbols.filter((s) => exportsFunction(source, s));
      expect(exported.length, `${file} exports none of ${answer.symbols.join(', ')}`).toBeGreaterThan(0);
    });
  }
  it('every symbol the key names is exported by one of the files it names', () => {
    const sources = answer.files.map((f) => readFileSync(f, 'utf8'));
    for (const symbol of answer.symbols) {
      expect(
        sources.some((s) => exportsFunction(s, symbol)),
        `${symbol} is exported by none of ${answer.files.join(', ')}`,
      ).toBe(true);
    }
  });
});

describe('each assertion fails on its own part alone', () => {
  const confusable = schema.classification_vocabulary.find((c: string) => c !== answer.classification);
  it('the vocabulary holds a label to be wrong with', () => { expect(confusable).toBeTypeOf('string'); });
  const wrong = [
    // The confusable label is TAKEN FROM the schema rather than written here.
    // A literal was unambiguous while one vocabulary stood; §4.5-e now gives the
    // task two disjoint ones, and a literal would silently name the other.
    { part: 'classification', answer: { ...answer, classification: confusable } },
    { part: 'files', answer: { ...answer, files: [...answer.files, 'src/App.tsx'] } },
    // THE SYMBOL IS DROPPED BY POSITION AND NOT BY NAME. This filtered out a
    // literal until §154 — the name of a symbol in the task this file was
    // first written for. Copied into a second task, it filtered nothing, the
    // answer was not wrong, and the control passed by not being a control.
    // The comment three lines above says exactly this about the classification
    // label, and the line below it was left as a literal all the same.
    { part: 'symbols', answer: { ...answer, symbols: answer.symbols.slice(1) } },
  ];
  for (const w of wrong) {
    it(`an answer wrong only in ${w.part} fails only that assertion`, () => {
      for (const assertion of CORE) {
        const run = () => assertion.run({ answer: w.answer, key: key.answer });
        if (assertion.part === w.part) expect(run).toThrow();
        else expect(run).not.toThrow();
      }
    });
  }
});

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
import { CORE } from './assertions.mjs';
import key from './key.json';

const answer = key.answer;

describe('t-clear-while-filtered — the core acceptance set', () => {
  for (const assertion of CORE) {
    it(assertion.name, () => { assertion.run({ answer, key: key.answer }); });
  }
});

describe('the answer key is true of the tree it ships with', () => {
  for (const file of answer.files) {
    it(`${file} exists and exports what the key names`, () => {
      const source = readFileSync(file, 'utf8');
      const exported = answer.symbols.filter((s) => source.includes(`export function ${s}`));
      expect(exported.length, `${file} exports none of ${answer.symbols.join(', ')}`).toBeGreaterThan(0);
    });
  }
  it('every symbol the key names is exported by one of the files it names', () => {
    const sources = answer.files.map((f) => readFileSync(f, 'utf8'));
    for (const symbol of answer.symbols) {
      expect(
        sources.some((s) => s.includes(`export function ${symbol}`)),
        `${symbol} is exported by none of ${answer.files.join(', ')}`,
      ).toBe(true);
    }
  });
});

describe('each assertion fails on its own part alone', () => {
  const wrong = [
    { part: 'classification', answer: { ...answer, classification: 'rows_disappear_from_the_visible_list' } },
    { part: 'files', answer: { ...answer, files: [...answer.files, 'src/App.tsx'] } },
    { part: 'symbols', answer: { ...answer, symbols: answer.symbols.filter((s: string) => s !== 'visibleTodos') } },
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

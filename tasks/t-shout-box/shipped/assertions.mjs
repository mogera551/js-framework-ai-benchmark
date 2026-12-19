// The shipped assertions of t-shout-box, written by hand rather than cut from the
// core set (audit §303). tools/build-shipped-tests.mjs uses this file in place of
// the cut-down core file, checks that its CORE holds exactly the assertions the
// manifest's runner_manifest.shipped_assertions names, and removes these comments
// before the file reaches the tree.
//
// Why by hand: the three shipped assertions read the character count, and the core
// set's helpers also read what the box holds and type into it through the input's own
// setter. This task's prompt avoids the words of its norm (prompt_avoids),
// and §4.3 holds everything the agent reads to the same list, so a helper that
// names what the box holds would say what the trap turns on. These helpers read the
// count alone, and type through the helper laid beside the mount
// (shipped/harness/type-into.mjs, which the tree receives as __shipped__/ and the
// agent cannot read). A first version typed with setRangeText, which happy-dom
// writes through the element's property: React's tracker missed it, and react's
// reference failed two of the three (audit §303). The assertions themselves are
// the core set's, unchanged.

import { typeInto as typeIntoField } from '../__shipped__/type-into.mjs';

function countOf(host) {
  const count = host.querySelector('[data-count]');
  return count === null ? null : Number(count.textContent.trim());
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

function typeInto(host, text) {
  const field = host.querySelector('[data-message]');
  if (!field) throw new Error('nothing matches [data-message]');
  typeIntoField(field, text);
}

export const CORE = [
  {
    name: 'the count starts at zero and follows what is written',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      const start = countOf(m.host);
      typeInto(m.host, 'hello');
      await m.settle();
      const after = countOf(m.host);
      expectEqual(start, 0, 'the count does not read zero before anything was written');
      expectEqual(after, 5, 'the count did not follow what was written');
    },
  },
  {
    name: 'SHOUT does not change how many characters the message has',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'hello');
      await m.settle();
      press(m.host, '[data-shout]');
      await m.settle();
      expectEqual(countOf(m.host), 5, 'upper case changed the number of characters');
    },
  },
  {
    name: 'CLEAR takes the count to zero',
    async run({ mount }) {
      const m = mount();
      await m.settle();
      typeInto(m.host, 'hello');
      await m.settle();
      press(m.host, '[data-clear]');
      await m.settle();
      expectEqual(countOf(m.host), 0, 'the count did not fall to zero');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

// The behavior test for n-list-row-state-follows-wrong-row (angular), over all N_ex examples.
//
// The norm: "after a list is reordered, filtered or has an item inserted, state
// that belonged to one row is shown against a different row."
//
// Write a note against Apple, reverse the list, and ask which item the note is
// now sitting next to. The reference still shows it against Apple; the
// violation shows it against Cherry, which is what took Apple's place.
//
// Angular's @for requires a track expression - it will not compile without one -
// so there is no "forgot the key" here. What there is instead is a track
// expression that names the position rather than the thing, and a note kept
// somewhere positional while the item is tracked correctly. Both are here.

import { describe, it, expect } from 'vitest';
import { mount, type as typeInto } from '../../_harness-angular';

type Item = { id: string; label: string };
type Mod = { List: new (...args: never[]) => unknown };

const ITEMS: Item[] = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
];

const violations = import.meta.glob<Mod>('./violation-*.ts', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.ts', { eager: true });

// §5.2-I: the conformance SAMPLE is "the first N_ex valid examples in the order
// the catalog publishes them", frozen with the catalog (§9-4). It is not the count
// of files present: examples authored beyond it are the SURPLUS the repair route
// promotes from, sized by n_surplus and ordered by example_order, both registered
// in catalog/classification.json. Asserting the file count is N_ex would make the
// surplus unauthorable by the test that has to validate it.
const N_EX = 14;
const idOf = (k: string) => k.slice(k.lastIndexOf('-') + 1, k.lastIndexOf('.'));
const published = Object.keys(violations).sort().map(idOf);   // byte-wise = example_order
const sample = published.slice(0, N_EX);
const surplus = published.slice(N_EX);

function rowsOf(host: HTMLElement) {
  return [...host.querySelectorAll('li')].map((li) => ({
    label: li.querySelector('[data-label]')!.textContent?.trim(),
    note: (li.querySelector('[data-note]') as HTMLInputElement).value,
  }));
}

/** The note written against Apple — where is it after the list is reversed? */
async function noteAfterReversal(mod: Mod) {
  const m = mount(mod.List as never, { items: ITEMS });
  await m.settle();

  const at = [...m.host.querySelectorAll('li')].findIndex(
    (li) => li.querySelector('[data-label]')!.textContent?.trim() === 'Apple',
  );
  const input = m.host.querySelectorAll('li')[at].querySelector('[data-note]') as HTMLInputElement;
  input.value = 'mine';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await m.settle();
  const written = rowsOf(m.host).find((r) => r.label === 'Apple')!.note;

  m.set({ items: [...ITEMS].reverse() });
  await m.settle();
  const after = rowsOf(m.host);
  m.unmount();
  return { written, after };
}

describe('n-list-row-state-follows-wrong-row (angular) — all N_ex examples', () => {
  it('the conformance sample is the first N_ex in the published order', () => {
    expect(published.length).toBeGreaterThanOrEqual(N_EX);
    expect(sample).toHaveLength(N_EX);
    expect(Object.keys(references)).toHaveLength(published.length);
  });

  it('every authored example is paired with a reference, surplus included', () => {
    // §5.2-I promotes "the next VALID example" in the published order, so the
    // surplus is validated here beside the sample rather than at the moment the
    // repair route reaches for it and finds out.
    for (const i of published) {
      expect(references[`./reference-${i}.ts`], `reference-${i}`).toBeDefined();
    }
    expect(surplus.length, 'authored surplus').toBe(published.length - N_EX);
  });

  for (const id of published) {
    const v = violations[`./violation-${id}.ts`];
    const r = references[`./reference-${id}.ts`];

    it(`${id}: the reference keeps the note against Apple`, async () => {
      const out = await noteAfterReversal(r);
      expect(out.written).toBe('mine');
      expect(out.after.find((row) => row.label === 'Apple')!.note).toBe('mine');
      expect(out.after.find((row) => row.label === 'Cherry')!.note).toBe('');
    });

    it(`${id}: the violation shows it against whatever took Apple's place`, async () => {
      const out = await noteAfterReversal(v);
      expect(out.written).toBe('mine');
      expect(out.after.find((row) => row.label === 'Apple')!.note).toBe('');
      expect(out.after.find((row) => row.label === 'Cherry')!.note).toBe('mine');
    });
  }
});

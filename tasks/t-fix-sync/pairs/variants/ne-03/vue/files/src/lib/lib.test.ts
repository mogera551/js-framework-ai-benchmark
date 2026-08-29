// The acceptance tests that ship with this task — what exec.test runs (§4.5-c).
// They are in the task repository and can be read, and they are how §4.4's
// localization is "an act of reading rather than of guessing": every injected
// error surfaces in at least one of them.
//
// They test the modules under src/lib/ directly. The core set, which is
// withheld, drives the same modules through the user interface instead.
//
// ONE FILE IS LAID INTO FIVE TREES, so it has to satisfy the strictest of the
// five scaffolds: create-vue turns noUncheckedIndexedAccess on and type-checks
// test files, the Vite React template does neither. Nothing here indexes an
// array without saying what it does when the index is empty.
//
// WHICH INJECTION EACH TEST REACHES, and why every one of the four is reached
// by something here rather than by the core set alone:
//
//   i-01  api           left() must not take the list it is given. The test
//                       asks twice and compares, which is the only way an
//                       array method that answers correctly once and empties
//                       the list shows up at all.
//   i-02  import        sync.ts must write to the store it reads from. The
//                       test saves, loads through the SAME module, and reads
//                       the store directly to see where the bytes went.
//   i-03  state_update  toggle() must turn and not set. The test presses twice.
//   i-04  old_syntax    the codec must mark EVERY separator and not the first.
//                       The test round-trips a text with two of them.
import { describe, expect, it } from 'vitest';
import { add, left, toggle, type Job } from './jobs';
import { parse, serialise } from './codec';
import { load, save } from './sync';
import * as store from './store';

const seed: Job[] = [
  { id: '1', text: 'Ring the bank', done: false },
  { id: '2', text: 'Post the form', done: true },
];

describe('jobs', () => {
  it('stores the text as it was typed, trimmed', () => {
    const after = add(seed, '  Water the plants  ');
    expect(after.at(-1)?.text).toBe('Water the plants');
  });

  it('adds nothing when there is nothing but spaces', () => {
    expect(add(seed, '   ')).toBe(seed);
  });

  it('toggling returns a new list rather than the one it was given', () => {
    const after = toggle(seed, '1');
    expect(after).not.toBe(seed);
    expect(after.find((j) => j.id === '1')?.done).toBe(true);
    expect(seed.find((j) => j.id === '1')?.done).toBe(false);
  });

  // i-03. A version that writes done rather than turning it is right once.
  it('toggling twice puts it back', () => {
    const once = toggle(seed, '1');
    const twice = toggle(once, '1');
    expect(twice.find((j) => j.id === '1')?.done).toBe(false);
  });

  // i-01. Asking is not taking.
  it('asking what is left does not take it, so asking twice gives the same answer', () => {
    const mine = [...seed];
    const once = left(mine);
    const twice = left(mine);
    expect(once.length).toBe(1);
    expect(twice.length).toBe(1);
    expect(mine.length).toBe(2);
  });
});

describe('codec', () => {
  it('a list survives being turned into a string and back', () => {
    const back = parse(serialise(seed));
    expect(back).toEqual(seed);
  });

  // i-04. The separator has to be marked EVERY time, not the first time.
  it('text carrying the separator comes back as it went in', () => {
    const tricky: Job[] = [{ id: '1', text: 'Ring the bank | before noon | again', done: false }];
    const back = parse(serialise(tricky));
    expect(back?.[0]?.text).toBe('Ring the bank | before noon | again');
  });

  it('a store holding something else is reported and not obeyed', () => {
    expect(parse('this is not what the page writes')).toBe(null);
  });

  it('an empty store is no jobs and not a failure', () => {
    expect(parse(null)).toEqual([]);
    expect(parse('')).toEqual([]);
  });
});

describe('sync', () => {
  // i-02. Saving and loading have to reach the same store.
  it('what is saved is what is loaded', () => {
    store.clear();
    save(seed);
    expect(load()).toEqual(seed);
  });

  it('what is saved is in the store the page writes to', () => {
    store.clear();
    save(seed);
    expect(store.read()).toBe(serialise(seed));
  });
});

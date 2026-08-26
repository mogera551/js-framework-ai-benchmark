// The acceptance tests that ship with this task - what exec.test runs (§4.5-c).
// They are in the task repository and can be read, and they are how §4.4's
// localization is "an act of reading rather than of guessing": every injected
// error surfaces in at least one of them.
//
// They test the modules under src/lib/ directly. The core set, which is
// withheld, drives the same modules through the user interface instead.
import { describe, expect, it } from 'vitest';
import { addTodo, remaining, removeTodo, toggleTodo, type Todo } from './todo';
import { byNewestFirst } from './order';
import { shareLink } from './share';

const seed: Todo[] = [
  { id: '1', text: 'Buy milk', done: false },
  { id: '2', text: 'Post the letter', done: true },
];

describe('todo', () => {
  it('stores the text as it was typed, trimmed', () => {
    const after = addTodo(seed, '  Call the plumber  ');
    expect(after.at(-1)?.text).toBe('Call the plumber');
  });

  it('toggling returns a new list rather than the one it was given', () => {
    const after = toggleTodo(seed, '1');
    expect(after).not.toBe(seed);
    expect(after[0].done).toBe(true);
    expect(seed[0].done).toBe(false);
  });

  it('removing leaves the others', () => {
    expect(removeTodo(seed, '1').map((t) => t.id)).toEqual(['2']);
  });

  it('counts what is left to do', () => {
    expect(remaining(seed)).toBe(1);
  });
});

describe('order', () => {
  it('gives newest first without disturbing the list it was given', () => {
    const before = seed.map((t) => t.id);
    expect(byNewestFirst(seed).map((t) => t.id)).toEqual(['2', '1']);
    expect(seed.map((t) => t.id)).toEqual(before);
  });
});

describe('share', () => {
  it('encodes a text that needs encoding', () => {
    expect(shareLink('a + b')).toBe('/share?text=a%20%2B%20b');
  });
});

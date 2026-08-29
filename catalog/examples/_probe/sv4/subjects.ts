// The fourteen candidates for svelte's version boundary, and how to read each.
//
// The list is deliberately longer than what will survive: this norm asks for
// code that RUNS under the current version and MEANS something else, and which
// candidates do that is a measurement. The vue pair found three of fourteen;
// the react pair found fourteen of fourteen. Whatever svelte turns out to be,
// it is read here first and written up afterwards.
//
// Every candidate is written in the syntax Svelte 4 had — `export let`, `$:`,
// `on:click`, `$$props` — which is exactly the code Svelte 5 still compiles,
// in what it calls legacy mode. That is the whole point: if it did not compile,
// the norm would not apply, because the reader would be told.
export type Subject = {
  key: string;
  what: string;
  props?: Record<string, unknown>;
  click?: boolean;
};

export const CANARY: Subject = { key: 'C00', what: 'which Svelte is actually loaded (the canary, not a candidate)' };

export const SUBJECTS: Subject[] = [
  { key: 'C01', what: 'a reactive statement whose read is behind a branch that is not taken', click: true },
  { key: 'C02', what: 'two reactive statements written in the opposite order to their dependency' },
  { key: 'C03', what: 'a prop handed undefined where a fallback is declared', props: { label: undefined } },
  { key: 'C04', what: 'assigning a variable its own object back', click: true },
  { key: 'C05', what: 'the order of the lifecycle callbacks around the first render' },
  { key: 'C06', what: 'mutating an object in place without assigning it back', click: true },
  { key: 'C07', what: 'pushing to an array without assigning it back', click: true },
  { key: 'C08', what: 'a store read behind a branch that is not taken', click: true },
  { key: 'C09', what: 'a handler writing over a value a reactive statement derives', click: true },
  { key: 'C10', what: 'reading a prop nobody declared', props: { extra: 'given' } },
  { key: 'C11', what: 'what is left over after the declared props', props: { known: 'k', a: 1, b: 2 } },
  { key: 'C12', what: 'a reactive statement that clamps what it reads', click: true },
  { key: 'C13', what: 'a keyed list reversed in place', click: true },
  { key: 'C14', what: 'a handler writing over a prop from inside', props: { value: 'from parent' }, click: true },
  { key: 'C15', what: 'a mutation made through a local alias, which no compiler sees', click: true },
  { key: 'C16', what: 'how many times beforeUpdate runs across three updates' },
  { key: 'C17', what: 'a mutation made from outside the component', props: { outside: { n: 1 } }, click: true },
  { key: 'C18', what: 'two writes in one handler, counted by a reactive statement', click: true },
  { key: 'C19', what: 'writing into the bag of all props from inside', props: { extra: 'given' }, click: true },
  { key: 'C20', what: 'a nested array pushed to in place', click: true },
];

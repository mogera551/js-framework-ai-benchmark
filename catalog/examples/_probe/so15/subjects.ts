// The candidates for solid's version boundary, and how to read each.
//
// The list is deliberately longer than what will survive: this norm asks for
// code that RUNS under the current version and MEANS something else, and which
// candidates do that is a measurement. The vue pair found three of fourteen;
// the react pair found fourteen of fourteen; the svelte pair found none of
// twenty. Whatever solid turns out to be, it is read here first and written up
// afterwards.
//
// Every candidate is written in the way Solid 1.5 was written, which is the way
// Solid 1.9 is still written - there has been no 2.0 and no dialect change, so
// unlike the svelte pair there is no question of the code being refused. If the
// meanings have moved, they have moved quietly.
export type Subject = {
  key: string;
  what: string;
  click?: boolean;
  waitMs?: number;
};

export const CANARY: Subject = {
  key: 'C00',
  what: 'which Solid is actually loaded (the canary, not a candidate)',
};

export const SUBJECTS: Subject[] = [
  { key: 'C01', what: 'whether a signal set to the value it already holds notifies' },
  { key: 'C02', what: 'a memo told two values are always equal', click: true },
  { key: 'C03', what: 'on() with defer, and whether the first run is skipped', click: true },
  { key: 'C04', what: 'what a store does when an array is written over a shorter one', click: true },
  { key: 'C05', what: 'whether a setter given a function calls it or stores it', click: true },
  { key: 'C06', what: 'a read inside batch(), before and after a write in the same batch', click: true },
  { key: 'C07', what: 'the order of createEffect against onMount on the first pass' },
  { key: 'C08', what: 'what mergeProps does with a getter on the later object' },
  { key: 'C09', what: 'what splitProps leaves in the rest object' },
  { key: 'C10', what: 'a resource read before it has answered, and what it says', waitMs: 20 },
  { key: 'C11', what: 'produce over an array, and whether length changes are seen', click: true },
  { key: 'C12', what: 'a keyed Show, and whether the block is rebuilt when the value moves', click: true },
  { key: 'C13', what: 'createSelector against a value that is not in the list', click: true },
  { key: 'C14', what: 'children() over a list, and what it hands back' },
  { key: 'C15', what: 'untrack around a write, and whether the write still notifies', click: true },
  { key: 'C16', what: 'a signal holding undefined, set to undefined again', click: true },
  { key: 'C17', what: 'a non-keyed Show callback: is the argument the value or an accessor' },
  { key: 'C18', what: 'the second argument For hands its callback: a number or an accessor' },
  { key: 'C19', what: 'whether a resource carries a state, and what it says once answered', waitMs: 20 },
  { key: 'C20', what: 'a failure inside an effect, handed to a handler on the owner' },
  { key: "C21", what: "a Match callback: is the argument the value or an accessor" },
  { key: "C22", what: "mergeProps with an explicit undefined on the later object" },
  { key: "C23", what: "splitProps with more than one key list" },
  { key: "C24", what: "a style object given a number, and whether a unit is added" },
  { key: "C25", what: "class and classList together on one element" },
  { key: "C26", what: "the shape of createUniqueId" },
  { key: "C27", what: "setStore given a function at the top level", click: true },
  { key: "C28", what: "on() with several sources, and what the callback is handed", click: true },
  { key: "C29", what: "a store array whose length is written directly", click: true },
  { key: "C30", what: "whether a ref callback runs with the element already on the page" },
  { key: "C31", what: "a boolean attribute given false" },
  { key: "C32", what: "a resource whose source is false", waitMs: 20 },
  { key: "C33", what: "children() over a single child" },
  { key: "C34", what: "a signal holding a function, set through the updater form", click: true },
];

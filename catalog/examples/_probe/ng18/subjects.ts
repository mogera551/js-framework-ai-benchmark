// The candidates for angular's version boundary, and how to read each.
//
// The list is deliberately longer than what will survive: this norm asks for
// code that RUNS under the current version and MEANS something else, and which
// candidates do that is a measurement. react gave fourteen of fourteen, vue
// three, svelte none of twenty, solid two of thirty-four.
//
// Two constraints shaped what can be in here. Both sides are compiled by
// Angular's just-in-time compiler rather than the ahead-of-time one, because
// the ahead-of-time plugin for Angular 20 reaches into private API that Angular
// 18 does not have. JIT handles decorators but not input(), which is a
// compile-time construct - so none of these use component inputs. What they use
// instead is the injector, which is how a root component gets anything anyway.
export type Subject = {
  key: string;
  what: string;
  click?: boolean;
  waitMs?: number;
};

export const CANARY: Subject = {
  key: 'C00',
  what: 'which Angular is actually loaded (the canary, not a candidate)',
};

export const SUBJECTS: Subject[] = [
  { key: 'C01', what: 'when an effect runs relative to the write that triggered it', waitMs: 20 },
  { key: 'C02', what: 'whether an effect may write to a signal without being told it may', waitMs: 20 },
  { key: 'C03', what: 'the order of an effect against afterNextRender', waitMs: 20 },
  { key: 'C04', what: 'a computed whose equality always agrees', click: true },
  { key: 'C05', what: 'a signal set to the value it already holds', click: true, waitMs: 20 },
  { key: 'C06', what: 'toSignal read before the stream has answered', waitMs: 20 },
  { key: 'C07', what: 'an effect that reads a signal it also writes', waitMs: 30 },
  { key: 'C08', what: 'what a signal holding an object does when the same object is set again', click: true, waitMs: 20 },
  { key: 'C09', what: 'whether a component can be created with no change detection at all' },
  { key: 'C10', what: 'the order of ngOnInit against the first effect run', waitMs: 20 },
  { key: 'C11', what: 'what untracked returns when handed a signal directly' },
  { key: 'C12', what: 'a computed read from outside any reactive context', click: true },
  { key: 'C13', what: 'whether an effect is torn down with the component that made it', waitMs: 30 },
  { key: 'C14', what: 'the value a signal reports while an effect that writes it is mid-flight', waitMs: 20 },
];

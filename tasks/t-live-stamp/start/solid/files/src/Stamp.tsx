// The starting tree of t-live-stamp for solid - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: a stamp that reads the same thing wherever
// it is made, so there is no boundary for anything to disagree across. It builds,
// and it fails the core acceptance set.
//
// It does not import readEnv and does not name the value that carries the mark.
// That is not tidying: this project's tsconfig has noUnusedLocals, and a starting
// tree that carried either would not compile.
import type { JSX } from 'solid-js';
import { classFor } from './env';

export function Stamp(): JSX.Element {
  const value = 'catalogue';

  return <span data-stamp class={classFor(value)}>{value}</span>;
}

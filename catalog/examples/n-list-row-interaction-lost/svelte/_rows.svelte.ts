// Builds a row component. Called once in the reference and once per change in
// the violation, which is the whole difference: a component identity that moves
// makes Svelte rebuild everything rendered through it.
import RowEven from './RowEven.svelte';

export function makeRow() {
  // A distinct wrapper object each call, around the same rendering.
  return ((...args: Parameters<typeof RowEven>) => RowEven(...args)) as typeof RowEven;
}

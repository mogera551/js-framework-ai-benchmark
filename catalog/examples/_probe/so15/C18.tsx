// The second argument <For> hands its callback: a number, or an accessor?
import { For } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const rows = ['a', 'b'];
  let seen = '';
  return (
    <>
      <For each={rows}>
        {(row, at: unknown) => {
          if (row === 'a') seen = typeof at;
          return <i>{row}</i>;
        }}
      </For>
      <span data-out>{seen}</span>
    </>
  );
}

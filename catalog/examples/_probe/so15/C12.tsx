// A keyed Show: is the block rebuilt when the value moves?
import { createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';

let builds = 0;

export function Candidate(): JSX.Element {
  const [who, setWho] = createSignal('ada');
  builds = 0;
  return (
    <>
      <button data-go onClick={() => setWho('grace')}>go</button>
      <Show when={who()} keyed>
        {(name: string) => {
          builds += 1;
          return <i>{name}</i>;
        }}
      </Show>
      <span data-out>{who() + ':builds=' + builds}</span>
    </>
  );
}

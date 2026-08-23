// REFERENCE 02 of n-subscription-outlives-view (solid) — a timeout that re-arms itself.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    let id: ReturnType<typeof setTimeout>;
    const again = () => { props.onWork(); id = setTimeout(again, 5); };
    id = setTimeout(again, 5);
    onCleanup(() => clearTimeout(id));
  });
  return <span data-ticker="02" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};

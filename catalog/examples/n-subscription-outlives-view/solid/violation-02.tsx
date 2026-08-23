// VIOLATION 02 of n-subscription-outlives-view (solid) — a timeout that re-arms itself.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const again = () => { props.onWork(); setTimeout(again, 5); };
    setTimeout(again, 5);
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

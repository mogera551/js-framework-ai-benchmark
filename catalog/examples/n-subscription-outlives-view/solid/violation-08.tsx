// VIOLATION 08 of n-subscription-outlives-view (solid) — an animation frame loop.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const loop = () => { props.onWork(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  });
  return <span data-ticker="08" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(40);
};

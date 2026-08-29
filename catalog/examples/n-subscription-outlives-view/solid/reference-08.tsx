// REFERENCE 08 of n-subscription-outlives-view (solid) — an animation frame loop.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    let frame = 0;
    const loop = () => { props.onWork(); frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    onCleanup(() => cancelAnimationFrame(frame));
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

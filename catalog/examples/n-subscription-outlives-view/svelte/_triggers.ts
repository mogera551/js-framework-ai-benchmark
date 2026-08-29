import { wake, runPump } from './_surplus.svelte';

// One trigger per variant: what makes that variant's mechanism do its work.
//
// Kept out of the components deliberately. Svelte's <script module> block
// cannot see the instance script's imports, and putting the imports in the
// module block instead makes the instance script reference them, which the
// toolchain compiles into something vitest's SSR transform rejects. A plain
// module beside the components has neither problem.
import { bump, bus, store, CHANNEL } from './_world';
import { pulse } from './_world.svelte';

type Sleep = (ms: number) => Promise<void>;
type Tick = () => Promise<void>;

export const TRIGGERS: Record<string, (sleep: Sleep, tick: Tick) => Promise<void>> = {
  '01': async (sleep, tick) => {
    await sleep(25);
    void sleep; void tick;
  },
  '02': async (sleep, tick) => {
    await sleep(25);
    void sleep; void tick;
  },
  '03': async (sleep, tick) => {
    window.dispatchEvent(new Event('world:ping'));
    await tick();
    void sleep; void tick;
  },
  '04': async (sleep, tick) => {
    document.dispatchEvent(new Event('world:ping'));
    await tick();
    void sleep; void tick;
  },
  '05': async (sleep, tick) => {
    bump();
    await tick();
    await tick();
    void sleep; void tick;
  },
  '06': async (sleep, tick) => {
    window.dispatchEvent(new Event('world:ping'));
    await tick();
    void sleep; void tick;
  },
  '07': async (sleep, tick) => {
    window.postMessage('x', '*');
    await tick();
    await tick();
    void sleep; void tick;
  },
  '08': async (sleep, tick) => {
    await sleep(40);
    void sleep; void tick;
  },
  '09': async (sleep, tick) => {
    bus.dispatchEvent(new Event('tick'));
    await tick();
    void sleep; void tick;
  },
  '10': async (sleep, tick) => {
    window.dispatchEvent(new Event('world:ping'));
    await tick();
    void sleep; void tick;
  },
  '11': async (sleep, tick) => {
    const out = new BroadcastChannel('aoi-world');
    out.postMessage('x');
    out.close();
    await tick();
    await tick();
    void sleep; void tick;
  },
  '12': async (sleep, tick) => {
    await sleep(25);
    void sleep; void tick;
  },
  '13': async (sleep, tick) => {
    store.emit();
    await tick();
    void sleep; void tick;
  },
  '14': async (sleep, tick) => {
    pulse.count += 1;
    await tick();
    await tick();
    void sleep; void tick;
  },
  // The surplus §5.2-I s repair route promotes from.
  '15': async (sleep, tick) => { void sleep; wake(); await tick(); await tick(); },
  '16': async (sleep, tick) => { void sleep; runPump(); await tick(); },
};

// Named so the imports are used whichever variants are running.
void bus; void store; void CHANNEL; void bump; void pulse;

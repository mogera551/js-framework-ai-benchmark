// One trigger per variant: how the one event is made to happen.
//
// Kept out of the components: Svelte's <script module> block cannot see the
// instance script's imports, and the other way round breaks the SSR transform.
import { bus, store, bump, item, shared, CHANNEL, runPlugins, runNamed } from './_world';
import { pulse } from './_world.svelte';

type Tick = () => Promise<void>;

export const TRIGGERS: Record<string, (tick: Tick) => Promise<void>> = {
  '01': async (tick) => {
    window.dispatchEvent(new Event('app:signal'));
    await tick();
  },
  '02': async (tick) => {
    document.dispatchEvent(new Event('app:signal'));
    await tick();
  },
  '03': async (tick) => {
    bus.dispatchEvent(new Event('signal'));
    await tick();
  },
  '04': async (tick) => {
    store.emit();
    await tick();
  },
  '05': async (tick) => {
    bump();
    await tick();
    await tick();
  },
  '06': async (tick) => {
    pulse.count += 1;
    await tick();
    await tick();
  },
  '07': async (tick) => {
    const out = new BroadcastChannel('aoi-signals');
    out.postMessage('x');
    out.close();
    await tick();
    await tick();
  },
  '08': async (tick) => {
    window.dispatchEvent(new Event('app:signal'));
    await tick();
  },
  '09': async (tick) => {
    runPlugins();
    await tick();
  },
  '10': async (tick) => {
    runNamed();
    await tick();
  },
  '11': async (tick) => {
    item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await tick();
  },
  '12': async (tick) => {
    window.dispatchEvent(new Event('app:signal'));
    await tick();
  },
  '13': async (tick) => {
    document.dispatchEvent(new Event('app:signal'));
    await tick();
  },
  '14': async (tick) => {
    shared.dispatchEvent(new Event('app:signal'));
    await tick();
  },
  // The surplus §5.2-I s repair route promotes from. Both fire on the window: what
  // is new in them is the way the REMOVAL misses, not the registry it misses in.
  '15': async (tick) => {
    window.dispatchEvent(new Event('app:signal-15'));
    await tick();
  },
  '16': async (tick) => {
    window.dispatchEvent(new Event('app:signal-16'));
    await tick();
  },
};

void bus; void store; void bump; void item; void shared; void CHANNEL; void runPlugins; void runNamed; void pulse;

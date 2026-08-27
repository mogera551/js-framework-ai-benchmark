// The mounting shim for solid.
import { render } from 'solid-js/web';
import { RefreshOrder } from '../src/RefreshOrder';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const dispose = render(() => RefreshOrder() as never, host);
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { dispose(); host.remove(); },
  };
}

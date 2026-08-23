// The mounting shim for solid.
import { render } from 'solid-js/web';
import { ShortcutPanel } from '../src/ShortcutPanel';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const dispose = render(() => ShortcutPanel() as never, host);
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { dispose(); host.remove(); },
  };
}

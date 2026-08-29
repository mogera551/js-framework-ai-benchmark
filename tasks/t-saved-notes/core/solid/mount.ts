// The mounting shim for solid. It hands the store to the assertions along with
// the host; this task is about what survives between one page and the next.
import { render } from 'solid-js/web';
import { SavedNotes } from '../src/SavedNotes';
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const dispose = render(() => SavedNotes() as never, host);
  return {
    host,
    store,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { dispose(); host.remove(); },
  };
}

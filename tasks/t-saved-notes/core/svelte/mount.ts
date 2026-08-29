// The mounting shim for svelte. It hands the store to the assertions along with
// the host; this task is about what survives between one page and the next.
import { mount as mountComponent, unmount, tick } from 'svelte';
import SavedNotes from '../src/lib/SavedNotes.svelte';
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = mountComponent(SavedNotes, { target: host });
  return {
    host,
    store,
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { unmount(instance); host.remove(); },
  };
}

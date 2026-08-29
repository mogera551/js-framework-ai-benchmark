// The mounting shim for svelte.
//
// IT HANDS THE STORE to the assertions along with the host. What survives
// between one page and the next is the whole point of this task, so an
// assertion has to be able to empty the store before it starts and to put
// something in it the page did not write — which is the case a store meets in
// the field, since it outlives the version that wrote it.
import { mount as mountComponent, unmount, tick } from 'svelte';
import Sync from '../src/lib/Sync.svelte';
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = mountComponent(Sync, { target: host });
  return {
    host,
    store,
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { unmount(instance); host.remove(); },
  };
}

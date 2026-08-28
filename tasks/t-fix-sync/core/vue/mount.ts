// The mounting shim for vue.
//
// IT HANDS THE STORE to the assertions along with the host. What survives
// between one page and the next is the whole point of this task, so an
// assertion has to be able to empty the store before it starts and to put
// something in it the page did not write — which is the case a store meets in
// the field, since it outlives the version that wrote it.
import { createApp, nextTick } from 'vue';
import Sync from '../src/Sync.vue';
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(Sync);
  app.mount(host);
  return {
    host,
    store,
    settle: async () => { await nextTick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

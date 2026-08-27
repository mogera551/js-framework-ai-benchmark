// The mounting shim for vue.
//
// settle yields a macrotask after nextTick. vue's nextTick is a microtask, so a
// settle built on it alone never lets a setTimeout run — which cost a day on
// t-reload-key, where the service under test used one and the reference looked
// like it was answering the wrong number. Nothing here uses a timer; the yield
// is here so that a later revision of this task cannot be bitten by the same
// thing without anyone noticing.
import { createApp, nextTick } from 'vue';
import UndoRename from '../src/UndoRename.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(UndoRename);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

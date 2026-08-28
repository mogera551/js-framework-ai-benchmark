// The mounting shim for vue. It hands the store to the assertions along with
// the host; this task is about what survives between one page and the next.
import { createApp, nextTick } from 'vue';
import SavedNotes from '../src/SavedNotes.vue';
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(SavedNotes);
  app.mount(host);
  return {
    host,
    store,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

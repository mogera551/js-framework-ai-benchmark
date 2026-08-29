// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import NoteList from '../src/NoteList.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(NoteList);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import DropFirst from '../src/DropFirst.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(DropFirst);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

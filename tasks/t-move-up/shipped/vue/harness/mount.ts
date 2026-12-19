// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import MoveUp from '../src/MoveUp.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(MoveUp);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

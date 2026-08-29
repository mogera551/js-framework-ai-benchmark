// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import TallyBoard from '../src/TallyBoard.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(TallyBoard);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

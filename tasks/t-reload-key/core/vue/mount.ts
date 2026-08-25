// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import ReloadPanel from '../src/ReloadPanel.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(ReloadPanel);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

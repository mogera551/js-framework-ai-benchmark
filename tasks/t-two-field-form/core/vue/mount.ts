// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import TwoFieldForm from '../src/TwoFieldForm.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(TwoFieldForm);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

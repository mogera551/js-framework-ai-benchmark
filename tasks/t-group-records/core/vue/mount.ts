// The mounting shim for vue.
import { createApp, nextTick } from 'vue';
import GroupedRecords from '../src/GroupedRecords.vue';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(GroupedRecords);
  app.mount(host);
  return {
    host,
    settle: async () => { await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

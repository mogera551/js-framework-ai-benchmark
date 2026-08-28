// The mounting shim for vue.
//
// IT HANDS THE TRANSPORT to the assertions along with the host. A page that
// loads has to be able to fail, and a failure that depends on a network is not
// a failure a test can arrange — so src/lib/transport.ts is the seam, and an
// assertion says what the next answer is before it makes the page ask.
import { createApp } from 'vue';
import { nextTick } from 'vue';
import Feed from '../src/Feed.vue';
import * as transport from '../src/lib/transport';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(Feed);
  app.mount(host);
  return {
    host,
    transport,
    settle: async () => { await nextTick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { app.unmount(); host.remove(); },
  };
}

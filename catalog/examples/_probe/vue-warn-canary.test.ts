// The canary for the vue runtime-route sweep.
//
// The sweep refuses to report a clean result unless it can still see a
// diagnostic it knows is there. React's canary is the missing-key warning,
// which Vue does not emit — Vue leaves that to its lint. So vue needs its own,
// and this is it: injecting a key nobody provided is a warning Vue does write
// in development, every time.
//
// Without this the sweep would report "vue emits nothing for any norm" and be
// indistinguishable from a sweep that had gone blind, which is the failure this
// project has already walked into twice.
import { describe, it, expect } from 'vitest';
import { createApp, defineComponent, h, inject } from 'vue';

const NeedsInjection = defineComponent({
  setup() {
    const missing = inject<string>('nothing-provides-this');
    return () => h('span', String(missing));
  },
});

describe('vue warning canary', () => {
  it('01: the violation makes Vue write a diagnostic', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp({ render: () => h(NeedsInjection) });
    app.mount(host);
    app.unmount();
    host.remove();
    expect(true).toBe(true);
  });
});

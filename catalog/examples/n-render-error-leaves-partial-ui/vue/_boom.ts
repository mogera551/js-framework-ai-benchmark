// A component whose render throws, produced by a call rather than imported,
// so one variant can run it in the wrong place.
import { defineComponent, h } from 'vue';

export function boomNow() {
  throw new Error('while producing this part');
  return defineComponent({ render: () => h('span') });
}

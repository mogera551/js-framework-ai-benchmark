// A "two handlers on one click" violation example — one handler on the control,
// one on the container the same click reaches on its way up — cannot be built
// in Vue here, and this records why.
//
// The DOM propagates, and a capture listener on the target fires beside a
// bubble one (see _probe/event-propagation.test.ts), so neither of those is the
// reason. The reason is that the shape does not answer the same way twice: the
// authored reference-15.vue counted both handlers when it was the first thing
// mounted and one when another app had already come and gone, while the fixture
// beside this file counts both either way. What separates them was not run down.
//
// That is enough to withdraw the shape. §5.2-I asks that "every violation
// example produces the behavior-level failure it claims", and an example whose
// answer depends on what ran before it in the suite is making a claim about the
// suite. The withdrawal rests on the instability, not on a diagnosis of it.
//
// What is asserted below is the part that IS stable, and TwoHandlers.vue is kept
// as the fixture a later diagnosis would start from.
//
// A shape that does not turn on listener plumbing was authored instead.
import { it, expect } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { mount, click } from '../_harness-vue';
import TwoHandlers from './TwoHandlers.vue';

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

/** A handler on the control and a handler on the container around it. */
const Two = defineComponent({
  setup() {
    const seen = ref<string[]>([]);
    const bump = (who: string) => () => { seen.value = [...seen.value, who]; };
    return () =>
      h('div', { onClick: bump('container') }, [
        h('button', { 'data-btn': '', onClick: bump('control') }, seen.value.join(',')),
      ]);
  },
});


it('the first app in the document sees both handlers', async () => {
  const m = mount(Two as never);
  click(m.q('[data-btn]')!);
  await m.settle();
  const shown = m.q('[data-btn]')!.textContent;
  m.unmount();
  expect(shown).toBe('control,container');
});

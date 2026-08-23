<!-- VIOLATION 04 of n-late-response-writes-to-gone-view (vue) — the answer is awaited twice.
     The answer arrives after the part is gone and is written into the slot
     that part owned, because nothing on this path asks whether it is there. -->
<script lang="ts">
export type Slot = { text: string };

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha (checked)";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

(async () => {
  const first = await load(props.id);
  const second = await Promise.resolve(first + ' (checked)');
  props.slot.text = second;
})();
</script>

<template><span data-detail="04">{{ id }}</span></template>

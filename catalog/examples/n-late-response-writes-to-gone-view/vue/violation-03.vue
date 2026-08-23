<!-- VIOLATION 03 of n-late-response-writes-to-gone-view (vue) — the answer passes through two steps of a chain.
     The answer arrives after the part is gone and is written into the slot
     that part owned, because nothing on this path asks whether it is there. -->
<script lang="ts">
export type Slot = { text: string };

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha (formatted)";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
</script>

<script setup lang="ts">

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

load(props.id).then((r) => r + ' (formatted)').then((r) => { props.slot.text = r; });
</script>

<template><span data-detail="03">{{ id }}</span></template>

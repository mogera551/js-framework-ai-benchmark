<!-- VIOLATION 11 of n-late-response-writes-to-gone-view (vue) — the write goes through a callback held in a box.
     The answer arrives after the part is gone and is written into the slot
     that part owned, because nothing on this path asks whether it is there. -->
<script lang="ts">
export type Slot = { text: string };

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};

type Box = { write: ((r: string) => void) | null };
</script>

<script setup lang="ts">

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

const box: Box = { write: (r) => { props.slot.text = r; } };
load(props.id).then((r) => { box.write?.(r); });
</script>

<template><span data-detail="11">{{ id }}</span></template>

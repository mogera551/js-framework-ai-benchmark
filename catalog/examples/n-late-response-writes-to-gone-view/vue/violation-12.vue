<!-- VIOLATION 12 of n-late-response-writes-to-gone-view (vue) — the guard asks whether there was a component, not whether it is still there.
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
</script>

<script setup lang="ts">
import { getCurrentInstance } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

const instance = getCurrentInstance();
load(props.id).then((r) => {
  // True for the whole life of the promise: there WAS an instance.
  if (instance) props.slot.text = r;
});
</script>

<template><span data-detail="12">{{ id }}</span></template>

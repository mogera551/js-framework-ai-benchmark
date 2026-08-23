<!-- REFERENCE 10 of n-late-response-writes-to-gone-view (vue) — the answer is written on the next animation frame.
     The answer still arrives after the part is gone. The write is guarded on
     the path it actually takes, so nothing lands in the slot. -->
<script lang="ts">
export type Slot = { text: string };

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(40);
  await tick();
};
</script>

<script setup lang="ts">
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

let cancelled = false;
onUnmounted(() => { cancelled = true; });
load(props.id).then((r) => { requestAnimationFrame(() => { if (!cancelled) props.slot.text = r; }); });
</script>

<template><span data-detail="10">{{ id }}</span></template>

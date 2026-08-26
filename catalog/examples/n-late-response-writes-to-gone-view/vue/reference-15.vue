<!-- REFERENCE 15 of n-late-response-writes-to-gone-view (vue) — the write is put on a queue that something else drains.
     The answer still arrives after the part is gone. The write is guarded on
     the path it actually takes, so nothing lands in the slot. -->
<script lang="ts">
export type Slot = { text: string };

const queue: Array<() => void> = [];
const drain = () => { while (queue.length) queue.shift()!(); };

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
  drain();
};
</script>

<script setup lang="ts">
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load, slot } = props;

let cancelled = false;
onUnmounted(() => { cancelled = true; });

load(props.id).then((r) => { queue.push(() => { if (!cancelled) slot.text = r; }); });
</script>

<template><span data-detail="15">{{ id }}</span></template>

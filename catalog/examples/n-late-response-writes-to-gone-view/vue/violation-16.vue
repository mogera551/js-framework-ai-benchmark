<!-- VIOLATION 16 of n-late-response-writes-to-gone-view (vue) — the guard is read when the request is made, not when the answer lands.
     The guard exists and is the right guard. It is consulted before the removal
     can have happened, so the answer is written into the slot. -->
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
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load, slot } = props;

let cancelled = false;
onUnmounted(() => { cancelled = true; });

const alive = !cancelled;   // read here, where it cannot yet be false

load(props.id).then((r) => { if (alive) slot.text = r; });
</script>

<template><span data-detail="16">{{ id }}</span></template>

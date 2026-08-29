<!-- REFERENCE 11 of n-late-response-writes-to-gone-view (vue) — the write goes through a callback held in a box.
     The answer still arrives after the part is gone. The write is guarded on
     the path it actually takes, so nothing lands in the slot. -->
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
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

const box: Box = { write: (r) => { props.slot.text = r; } };
onUnmounted(() => { box.write = null; });
load(props.id).then((r) => { box.write?.(r); });
</script>

<template><span data-detail="11">{{ id }}</span></template>

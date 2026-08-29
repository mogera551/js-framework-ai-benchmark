<!-- REFERENCE 07 of n-late-response-writes-to-gone-view (vue) — the request carries an abort signal the write never consults.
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
</script>

<script setup lang="ts">
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

const controller = new AbortController();
onUnmounted(() => { controller.abort(); });
load(props.id).then((r) => { if (!controller.signal.aborted) props.slot.text = r; });
</script>

<template><span data-detail="07">{{ id }}</span></template>

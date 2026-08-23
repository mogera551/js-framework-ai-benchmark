<!-- REFERENCE 13 of n-late-response-writes-to-gone-view (vue) — the write is debounced past the removal.
     The answer still arrives after the part is gone. The write is guarded on
     the path it actually takes, so nothing lands in the slot. -->
<script lang="ts">
export type Slot = { text: string };

/** What the slot holds once this variant's answer has been written. */
export const expected = "detail of alpha";

/** Let this variant's delivery path finish. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(25);
  await tick();
};
</script>

<script setup lang="ts">
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

let timer = 0;
let cancelled = false;
onUnmounted(() => { cancelled = true; clearTimeout(timer); });
load(props.id).then((r) => {
  clearTimeout(timer);
  timer = setTimeout(() => { if (!cancelled) props.slot.text = r; }, 5) as unknown as number;
});
</script>

<template><span data-detail="13">{{ id }}</span></template>

<!-- REFERENCE 09 of n-late-response-writes-to-gone-view (vue) — the request is shared through an in-flight table.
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

const inflight = new Map<string, Promise<string>>();
</script>

<script setup lang="ts">
import { onUnmounted } from 'vue';

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

let cancelled = false;
onUnmounted(() => { cancelled = true; });
let pending = inflight.get(props.id);
if (!pending) { pending = load(props.id); inflight.set(props.id, pending); }
pending.then((r) => { if (!cancelled) props.slot.text = r; });
</script>

<template><span data-detail="09">{{ id }}</span></template>

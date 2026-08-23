<!-- VIOLATION 09 of n-late-response-writes-to-gone-view (vue) — the request is shared through an in-flight table.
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

const inflight = new Map<string, Promise<string>>();
</script>

<script setup lang="ts">

const props = defineProps<{ id: string; load: (id: string) => Promise<string>; slot: Slot }>();
const { load } = props;

let pending = inflight.get(props.id);
if (!pending) { pending = load(props.id); inflight.set(props.id, pending); }
pending.then((r) => { props.slot.text = r; });
</script>

<template><span data-detail="09">{{ id }}</span></template>

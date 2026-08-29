<!-- REFERENCE 15 of n-partial-state-observed (vue) — the halves straddle a message from a channel.
     The pair moves in one step, so no reader can land between the two halves. -->
<script lang="ts">
/** One pass per entry, waiting that many milliseconds. */
export const steps = [0, 0];
</script>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{ onObserve: (a: number, b: number) => void }>();
const onObserve = props.onObserve;

const a = ref(0);
const b = ref(0);

const shown = computed(() => {
  onObserve(a.value, b.value);
  return `${a.value}:${b.value}`;
});

const channel = new MessageChannel();

onMounted(() => {
  channel.port1.onmessage = () => { a.value = 1; b.value = 1; };
  channel.port1.start();
});
onUnmounted(() => { channel.port1.onmessage = null; channel.port1.close(); });

const advance = () => {
  channel.port2.postMessage('both halves');
};
</script>

<template>
  <button data-btn="15" @click="advance">{{ shown }}</button>
</template>

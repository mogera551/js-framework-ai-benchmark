<!-- VIOLATION 15 of n-partial-state-observed (vue) — the halves straddle a message from a channel.
     A reader that looks between the two writes sees a combination the pair was
     never meant to be in. -->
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
  channel.port1.onmessage = () => { b.value = 1; };
  channel.port1.start();
});
onUnmounted(() => { channel.port1.onmessage = null; channel.port1.close(); });

const advance = () => {
  a.value = 1;
  channel.port2.postMessage('the other half');
};
</script>

<template>
  <button data-btn="15" @click="advance">{{ shown }}</button>
</template>

<!-- VIOLATION 15 of n-derived-value-from-stale-input (vue) — the number shown is the one the update before this one worked out.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);

const shown = ref(total.value);
let previous = total.value;

watch(total, () => {
  shown.value = previous;   // one behind: the bookkeeping is shown, not the result
  previous = total.value;
});
</script>

<template><span data-total="15">{{ shown }}</span></template>

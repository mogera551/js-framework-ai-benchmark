<!-- REFERENCE 15 of n-derived-value-from-stale-input (vue) — the number shown is the one the update before this one worked out.
     The computation is told about everything it reads, so the shown result always
     follows from its inputs. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{ price: number; quantity: number }>();

const total = computed(() => props.price * props.quantity);

const shown = ref(total.value);
let previous = total.value;

watch(total, (v) => {
  shown.value = v;
  previous = v;
});
</script>

<template><span data-total="15">{{ shown }}</span></template>

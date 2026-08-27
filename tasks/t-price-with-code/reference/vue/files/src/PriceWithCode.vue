<!-- The reference implementation of t-price-with-code for vue.
     The total is worked out from both the quantity and the code, every time.
     That is the whole of the norm this task targets: hold it in state instead
     and recompute it on one of the two paths, and the total is right whenever
     the quantity is the last thing entered and stale whenever the code is. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

const CODES: Record<string, number> = { SAVE: 0.1 };

const priceOf = (quantity: string, code: string): number => {
  const units = Number.parseInt(quantity, 10);
  if (!Number.isFinite(units) || units <= 0) return 0;
  const off = CODES[code.trim().toUpperCase()] ?? 0;
  return Math.round(units * 10 * (1 - off));
};

const inForce = (code: string): string => {
  const key = code.trim().toUpperCase();
  return key in CODES ? key : 'none';
};

const quantity = ref('');
const code = ref('');

const total = computed(() => priceOf(quantity.value, code.value));
const applied = computed(() => inForce(code.value));

const writeQuantity = (e: Event) => { quantity.value = (e.target as HTMLInputElement).value; };
const writeCode = (e: Event) => { code.value = (e.target as HTMLInputElement).value; };
</script>

<template>
  <div data-app>
    <input data-quantity :value="quantity" @input="writeQuantity" />
    <input data-code :value="code" @input="writeCode" />
    <span data-total>{{ total }}</span>
    <span data-applied>{{ applied }}</span>
  </div>
</template>

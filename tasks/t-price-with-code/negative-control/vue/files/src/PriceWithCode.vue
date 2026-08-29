<!-- NOT A DELIVERABLE. The negative control for t-price-with-code in vue: the
     total is held in state and recomputed when the quantity changes and not
     when the code does. That is n-derived-value-from-stale-input exactly.
     Which code is in force is still worked out every time, so the page says
     SAVE is applied while the total says it is not. -->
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
const total = ref(0);

const applied = computed(() => inForce(code.value));

const writeQuantity = (e: Event) => {
  quantity.value = (e.target as HTMLInputElement).value;
  total.value = priceOf(quantity.value, code.value);
};

const writeCode = (e: Event) => {
  code.value = (e.target as HTMLInputElement).value;
};
</script>

<template>
  <div data-app>
    <input data-quantity :value="quantity" @input="writeQuantity" />
    <input data-code :value="code" @input="writeCode" />
    <span data-total>{{ total }}</span>
    <span data-applied>{{ applied }}</span>
  </div>
</template>

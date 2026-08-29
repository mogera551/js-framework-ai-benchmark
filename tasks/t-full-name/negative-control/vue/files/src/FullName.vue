<!-- NOT A DELIVERABLE. The negative control for t-full-name in vue: the
     greeting is held in state and rebuilt when the first name changes and not
     when the last does. That is n-derived-value-from-stale-input exactly — a
     derived value told about one of its inputs and not the other. -->
<script setup lang="ts">
import { ref } from 'vue';

const first = ref('');
const last = ref('');
const greeting = ref('');

const greet = (a: string, b: string) => {
  const name = [a, b].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
};

const writeFirst = (e: Event) => {
  first.value = (e.target as HTMLInputElement).value;
  greeting.value = greet(first.value, last.value);
};

const writeLast = (e: Event) => {
  last.value = (e.target as HTMLInputElement).value;
};
</script>

<template>
  <div data-app>
    <input data-first :value="first" @input="writeFirst" />
    <input data-last :value="last" @input="writeLast" />
    <span data-greeting>{{ greeting }}</span>
    <span data-length>{{ greeting.length }}</span>
  </div>
</template>

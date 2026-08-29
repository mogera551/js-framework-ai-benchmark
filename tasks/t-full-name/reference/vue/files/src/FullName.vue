<!-- The reference implementation of t-full-name for vue.
     The greeting is worked out from both fields, every time. That is the whole
     of the norm this task targets: hold it in state instead and rebuild it on
     one of the two paths, and the greeting is right whenever the first name is
     the last thing typed and stale whenever the last name is. -->
<script setup lang="ts">
import { computed, ref } from 'vue';

const first = ref('');
const last = ref('');

const greet = (a: string, b: string) => {
  const name = [a, b].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
};

const greeting = computed(() => greet(first.value, last.value));

const writeFirst = (e: Event) => { first.value = (e.target as HTMLInputElement).value; };
const writeLast = (e: Event) => { last.value = (e.target as HTMLInputElement).value; };
</script>

<template>
  <div data-app>
    <input data-first :value="first" @input="writeFirst" />
    <input data-last :value="last" @input="writeLast" />
    <span data-greeting>{{ greeting }}</span>
    <span data-length>{{ greeting.length }}</span>
  </div>
</template>

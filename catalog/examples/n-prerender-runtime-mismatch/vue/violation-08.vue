<!-- VIOLATION 08 of n-prerender-runtime-mismatch (vue) — style: the read is the initial state of a reactive store.
     The output made ahead of time and the output made live differ, and the
     difference is neither reconciled nor reported. Vue never patches a
     mismatched style during hydration — the server's value stays on the
     page — and data-allow-mismatch takes away the warning it would otherwise
     have written. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) =>
  (el.getAttribute('style') ?? '')
    .replace(/^--stamp:\s*/, '')
    .replace(/;\s*$/, '')
    .replace(/-/g, ' ');
export { read };
</script>

<script setup lang="ts">
import { reactive } from 'vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;

const store = reactive({ stamp: readEnv() });
</script>

<template>
  <span data-stamp="08" data-allow-mismatch="style" :style="{ '--stamp': store.stamp.replace(/ /g, '-') }">fixed</span>
</template>

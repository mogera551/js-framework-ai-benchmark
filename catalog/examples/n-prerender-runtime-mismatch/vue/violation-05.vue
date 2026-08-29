<!-- VIOLATION 05 of n-prerender-runtime-mismatch (vue) — class: the read happens behind a provide and inject.
     The output made ahead of time and the output made live differ, and the
     difference is neither reconciled nor reported. Vue never patches a
     mismatched class during hydration — the server's value stays on the
     page — and data-allow-mismatch takes away the warning it would otherwise
     have written. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) => (el.getAttribute('class') ?? '').replace(/-/g, ' ');
export { read };
</script>

<script setup lang="ts">
import { provide } from 'vue';
import StampFromContext from './StampFromContext.vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;

provide('stamp', readEnv());
</script>

<template>
  <StampFromContext />
</template>

<!-- VIOLATION 09 of n-prerender-runtime-mismatch (vue) — style: the read is inside an expression evaluated in the markup.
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

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;
</script>

<template>
  <span data-stamp="09" data-allow-mismatch="style" :style="{ '--stamp': (() => readEnv())().replace(/ /g, '-') }">fixed</span>
</template>

<!-- VIOLATION 11 of n-prerender-runtime-mismatch (vue) — attribute: an attribute the environment decides to write at all.
     The output made ahead of time and the output made live differ, and the
     difference is neither reconciled nor reported. Vue never patches a
     mismatched attribute during hydration — the server's value stays on the
     page — and data-allow-mismatch takes away the warning it would otherwise
     have written. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) => el.getAttribute('title') ?? '';
export { read };
</script>

<script setup lang="ts">

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;

const extra = readEnv().includes('ahead') ? { title: readEnv() } : {};
</script>

<template>
  <span data-stamp="11" data-allow-mismatch="attribute" v-bind="extra">fixed</span>
</template>

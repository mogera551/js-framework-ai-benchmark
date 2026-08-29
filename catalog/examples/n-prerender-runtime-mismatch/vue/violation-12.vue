<!-- VIOLATION 12 of n-prerender-runtime-mismatch (vue) — attribute: the same, decided inside a computed value.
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
import { computed } from 'vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;

const extra = computed(() => (readEnv().includes('ahead') ? { title: readEnv() } : {}));
</script>

<template>
  <span data-stamp="12" data-allow-mismatch="attribute" v-bind="extra">fixed</span>
</template>

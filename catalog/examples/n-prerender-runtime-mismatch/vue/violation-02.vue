<!-- VIOLATION 02 of n-prerender-runtime-mismatch (vue) — class: the read sits inside a computed value.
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
import { computed } from 'vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;

const stamp = computed(() => readEnv());
</script>

<template>
  <span data-stamp="02" data-allow-mismatch="class" :class="stamp.replace(/ /g, '-')">fixed</span>
</template>

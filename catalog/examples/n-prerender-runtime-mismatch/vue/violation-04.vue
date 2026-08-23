<!-- VIOLATION 04 of n-prerender-runtime-mismatch (vue) — class: the read is the initial value of a piece of state.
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
import { ref } from 'vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;

const stamp = ref(readEnv());
</script>

<template>
  <span data-stamp="04" data-allow-mismatch="class" :class="stamp.replace(/ /g, '-')">fixed</span>
</template>

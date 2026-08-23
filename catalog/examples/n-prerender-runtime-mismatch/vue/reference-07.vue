<!-- REFERENCE 07 of n-prerender-runtime-mismatch (vue) — style.
     The first output does not depend on the environment; the environment is
     read once the interface is live, so the two sides never disagree and there
     is nothing for Vue to leave behind. -->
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
import { onMounted, ref } from 'vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;

const stamp = ref('pending');
onMounted(() => { stamp.value = readEnv(); });
</script>

<template>
  <span data-stamp="07" :style="{ '--stamp': stamp.replace(/ /g, '-') }">fixed</span>
</template>

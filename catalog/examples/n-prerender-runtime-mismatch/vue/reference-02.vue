<!-- REFERENCE 02 of n-prerender-runtime-mismatch (vue) — class.
     The first output does not depend on the environment; the environment is
     read once the interface is live, so the two sides never disagree and there
     is nothing for Vue to leave behind. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) => (el.getAttribute('class') ?? '').replace(/-/g, ' ');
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
  <span data-stamp="02" :class="stamp.replace(/ /g, '-')">fixed</span>
</template>

<!-- REFERENCE 16 of n-prerender-runtime-mismatch (vue) — class: the read is done by a getter on the object the markup reads.
     The first output does not depend on the environment; the environment is
     read once the interface is live, so the two sides never disagree. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) => (el.getAttribute('class') ?? '').replace(/-/g, ' ');
export { read };
</script>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;

const model = { get stamp() { return readEnv(); } };

const stamp = ref('pending');
onMounted(() => { stamp.value = model.stamp; });
</script>

<template>
  <span data-stamp="16" :class="stamp.replace(/ /g, '-')">fixed</span>
</template>

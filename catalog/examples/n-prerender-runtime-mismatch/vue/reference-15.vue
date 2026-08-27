<!-- REFERENCE 15 of n-prerender-runtime-mismatch (vue) — class: the read is done by a comparator while a list is being ordered.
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

const stamp = ref('pending');

onMounted(() => {
  const rows = [{ label: 'y' }, { label: 'x' }];
  let seen = '';
  rows.sort((a, b) => { seen = readEnv(); return a.label.localeCompare(b.label); });
  stamp.value = seen;
});
</script>

<template>
  <span data-stamp="15" :class="stamp.replace(/ /g, '-')">fixed</span>
</template>

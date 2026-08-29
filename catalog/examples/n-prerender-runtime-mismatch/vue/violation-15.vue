<!-- VIOLATION 15 of n-prerender-runtime-mismatch (vue) — class: the read is done by a comparator while a list is being ordered.
     The output made ahead of time and the output made live differ, and the
     difference is neither reconciled nor reported. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) => (el.getAttribute('class') ?? '').replace(/-/g, ' ');
export { read };
</script>

<script setup lang="ts">

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;

const ordered = () => {
  const rows = [{ label: 'y' }, { label: 'x' }];
  let seen = '';
  rows.sort((a, b) => { seen = readEnv(); return a.label.localeCompare(b.label); });
  return seen.replace(/ /g, '-');
};
</script>

<template>
  <span data-stamp="15" data-allow-mismatch="class" :class="ordered()">fixed</span>
</template>

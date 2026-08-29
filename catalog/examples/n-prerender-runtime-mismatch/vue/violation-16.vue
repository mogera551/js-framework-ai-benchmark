<!-- VIOLATION 16 of n-prerender-runtime-mismatch (vue) — class: the read is done by a getter on the object the markup reads.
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

// The markup reads a property of a plain object. Reading the property is what
// reads the environment, and nothing at the reading site says so.
const model = { get stamp() { return readEnv().replace(/ /g, '-'); } };
</script>

<template>
  <span data-stamp="16" data-allow-mismatch="class" :class="model.stamp">fixed</span>
</template>

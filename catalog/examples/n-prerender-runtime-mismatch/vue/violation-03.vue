<!-- VIOLATION 03 of n-prerender-runtime-mismatch (vue) — class: the read is one call deeper, in a helper.
     The output made ahead of time and the output made live differ, and the
     difference is neither reconciled nor reported. Vue never patches a
     mismatched class during hydration — the server's value stays on the
     page — and data-allow-mismatch takes away the warning it would otherwise
     have written. -->
<script lang="ts">
/** How this variant's value is read back off the page. */
const read = (el: Element) => (el.getAttribute('class') ?? '').replace(/-/g, ' ');
export { read };

function stampOf(read: () => string) {
  return read();
}
</script>

<script setup lang="ts">

const props = defineProps<{ readEnv: () => string }>();
const readEnv = props.readEnv;
void readEnv;
</script>

<template>
  <span data-stamp="03" data-allow-mismatch="class" :class="stampOf(readEnv).replace(/ /g, '-')">fixed</span>
</template>

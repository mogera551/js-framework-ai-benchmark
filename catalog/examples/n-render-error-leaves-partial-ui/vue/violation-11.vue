<!-- VIOLATION 11 of n-render-error-leaves-partial-ui (vue) — the failure happens inside a computed read during render.
     The norm asks for two things: that the failure is contained, and that it is
     reported to the application. This one fails on: both. -->
<script lang="ts">
/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody checks.
 */
export const failsBy = "both";
</script>

<script setup lang="ts">
import BoomInComputed from './BoomInComputed.vue';

const props = defineProps<{ report: (e: unknown) => void }>();
const report = props.report;
void report;
</script>

<template>
  <div>
    <header data-header>still here</header>
    <BoomInComputed />
  </div>
</template>

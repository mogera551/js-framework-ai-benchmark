<!-- VIOLATION 07 of n-render-error-leaves-partial-ui (vue) — the failing part is produced before it is handed to the boundary.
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
import CatchingBoundary from './CatchingBoundary.vue';
import { boomNow } from './_boom';

const props = defineProps<{ report: (e: unknown) => void }>();
const report = props.report;
void report;

// boomNow() runs here, in this component's own setup, so the boundary
// below is never the one given the chance to catch it.
const child = boomNow();
</script>

<template>
  <div>
    <header data-header>still here</header>
    <CatchingBoundary :report="report"><component :is="child" /></CatchingBoundary>
  </div>
</template>

<!-- VIOLATION 14 of n-render-error-leaves-partial-ui (vue) — containment covers one failing part and a second one is outside it.
     The norm asks for two things: that the failure is contained, and that it is
     reported to the application. This one fails on: containment. -->
<script lang="ts">
/**
 * Which half of the norm this example breaks. The test recomputes it from what
 * it observed and compares, so a wrong label here is a test failure rather than
 * a comment nobody checks.
 */
export const failsBy = "containment";
</script>

<script setup lang="ts">
import AlsoBoom from './AlsoBoom.vue';
import FailingPart from './FailingPart.vue';
import CatchingBoundary from './CatchingBoundary.vue';

const props = defineProps<{ report: (e: unknown) => void }>();
const report = props.report;
void report;
</script>

<template>
  <div>
    <header data-header>still here</header>
    <CatchingBoundary :report="report"><FailingPart /></CatchingBoundary>
    <AlsoBoom />
  </div>
</template>

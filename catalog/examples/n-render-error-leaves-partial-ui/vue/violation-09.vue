<!-- VIOLATION 09 of n-render-error-leaves-partial-ui (vue) — the try is around building the element, not around rendering it.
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
import { h } from 'vue';
import FailingPart from './FailingPart.vue';

const props = defineProps<{ report: (e: unknown) => void }>();
const report = props.report;
void report;

let child: unknown;
try {
  // Building the element does not run the component, so this never throws.
  child = h(FailingPart);
} catch (e) {
  report(e);
  child = h('span', { 'data-failed': '' }, 'unavailable');
}
</script>

<template>
  <div>
    <header data-header>still here</header>
    <component :is="child" />
  </div>
</template>

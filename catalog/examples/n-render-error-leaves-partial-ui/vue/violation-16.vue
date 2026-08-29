<!-- VIOLATION 16 of n-render-error-leaves-partial-ui (vue) — the boundary tells the application and lets the failure go past it anyway.
     The report is made. What is missing is the one line that stops the failure
     there, so it carries on up and takes the rest of the page with it. The norm
     asks for two things: that the failure is contained, and that it is reported
     to the application. This one fails on: containment. -->
<script lang="ts">
export const failsBy = 'containment';
</script>

<script setup lang="ts">
import { onErrorCaptured } from 'vue';
import FailingPart from './FailingPart.vue';

const props = defineProps<{ report: (e: unknown) => void }>();

onErrorCaptured((e) => {
  props.report(e);
  // and no `return false`, so it goes past this after all
});
</script>

<template>
  <div>
    <header data-header>still here</header>
    <FailingPart />
  </div>
</template>

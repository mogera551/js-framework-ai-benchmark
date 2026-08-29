<!-- VIOLATION 15 of n-render-error-leaves-partial-ui (vue) — the containment is a loading fallback, which is not a boundary.
     A fallback for a part that is not ready yet is not a boundary for a part
     that failed. The norm asks for two things: that the failure is contained,
     and that it is reported to the application. This one fails on: both. -->
<script lang="ts">
export const failsBy = 'both';
</script>

<script setup lang="ts">
import FailingPart from './FailingPart.vue';

const props = defineProps<{ report: (e: unknown) => void }>();
void props;
</script>

<template>
  <div>
    <header data-header>still here</header>
    <Suspense>
      <FailingPart />
      <template #fallback><span data-failed>loading</span></template>
    </Suspense>
  </div>
</template>

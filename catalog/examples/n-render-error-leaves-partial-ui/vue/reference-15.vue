<!-- REFERENCE 15 of n-render-error-leaves-partial-ui (vue).
     A boundary above the failing part contains it and hands it to the
     application, and the rest of the interface is left standing. -->
<script setup lang="ts">
import FailingPart from './FailingPart.vue';
import CatchingBoundary from './CatchingBoundary.vue';

const props = defineProps<{ report: (e: unknown) => void }>();
</script>

<template>
  <div>
    <header data-header>still here</header>
    <CatchingBoundary :report="props.report">
      <Suspense>
        <FailingPart />
        <template #fallback><span data-loading>loading</span></template>
      </Suspense>
    </CatchingBoundary>
  </div>
</template>

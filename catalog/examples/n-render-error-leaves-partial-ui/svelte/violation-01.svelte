<!-- VIOLATION 01 of n-render-error-leaves-partial-ui (svelte) — nothing contains the failure at all.
     The norm asks for two things: that the failure is contained, and that it is
     reported to the application. This one fails on: both. -->
<script module lang="ts">
  /**
   * Which half of the norm this example breaks. The test recomputes it from
   * what it observed and compares, so a wrong label here is a test failure
   * rather than a comment nobody checks.
   */
  export const failsBy = "both";
</script>

<script lang="ts">
  import FailingPart from './FailingPart.svelte';

  let { report }: { report: (e: unknown) => void } = $props();
</script>

  <div>
    <header data-header>still here</header>
    <FailingPart />
  </div>

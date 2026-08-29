<!-- VIOLATION 10 of n-render-error-leaves-partial-ui (svelte) — the failure happens in an effect, where no boundary was thought necessary.
     The norm asks for two things: that the failure is contained, and that it is
     reported to the application. This one fails on: reporting. -->
<script module lang="ts">
  /**
   * Which half of the norm this example breaks. The test recomputes it from
   * what it observed and compares, so a wrong label here is a test failure
   * rather than a comment nobody checks.
   */
  export const failsBy = "reporting";
</script>

<script lang="ts">
  import FailingInEffect from './FailingInEffect.svelte';

  let { report }: { report: (e: unknown) => void } = $props();
</script>

  <div>
    <header data-header>still here</header>
    <FailingInEffect />
  </div>

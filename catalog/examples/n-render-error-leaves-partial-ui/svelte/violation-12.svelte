<!-- VIOLATION 12 of n-render-error-leaves-partial-ui (svelte) — the boundary handles what it recognises and rethrows the rest.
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
  import FailingPart from './FailingPart.svelte';

  let { report }: { report: (e: unknown) => void } = $props();

  class KnownFailure extends Error {}
</script>

  <div>
    <header data-header>still here</header>
    <svelte:boundary onerror={(e) => {
      if (!(e instanceof KnownFailure)) throw e;
      report(e);
    }}>
      <FailingPart />
      {#snippet failed()}
        <span data-failed>unavailable</span>
      {/snippet}
    </svelte:boundary>
  </div>

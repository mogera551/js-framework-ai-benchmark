<!-- VIOLATION 07 of n-render-error-leaves-partial-ui (svelte) — the failing part is produced before it is handed to the boundary.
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
  import { failNow } from './_fail';

  let { report }: { report: (e: unknown) => void } = $props();

  // failNow() runs here, in this component's own setup, so the boundary
    // below is never the one given the chance to catch it.
    const child = failNow();
</script>

  <div>
    <header data-header>still here</header>
    <svelte:boundary onerror={report}>
      {child}
      {#snippet failed()}
        <span data-failed>unavailable</span>
      {/snippet}
    </svelte:boundary>
  </div>

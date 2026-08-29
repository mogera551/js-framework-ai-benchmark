<!-- VIOLATION 14 of n-render-error-leaves-partial-ui (svelte) — containment covers one failing part and a second one is outside it.
     The norm asks for two things: that the failure is contained, and that it is
     reported to the application. This one fails on: containment. -->
<script module lang="ts">
  /**
   * Which half of the norm this example breaks. The test recomputes it from
   * what it observed and compares, so a wrong label here is a test failure
   * rather than a comment nobody checks.
   */
  export const failsBy = "containment";
</script>

<script lang="ts">
  import FailingPart from './FailingPart.svelte';
  import AlsoFailingPart from './AlsoFailingPart.svelte';

  let { report }: { report: (e: unknown) => void } = $props();
</script>

  <div>
    <header data-header>still here</header>
    <svelte:boundary onerror={report}>
      <FailingPart />
      {#snippet failed()}
        <span data-failed>unavailable</span>
      {/snippet}
    </svelte:boundary>
    <AlsoFailingPart />
  </div>

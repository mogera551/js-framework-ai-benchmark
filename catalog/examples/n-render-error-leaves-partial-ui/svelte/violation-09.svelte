<!-- VIOLATION 09 of n-render-error-leaves-partial-ui (svelte) — the try is around building the value, not around rendering it.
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

  let child: unknown;
    try {
      // Naming the component does not run it, so this never throws.
      child = FailingPart;
    } catch (e) {
      report(e);
      child = null;
    }
    const Child = child as typeof FailingPart;
</script>

  <div>
    <header data-header>still here</header>
    <Child />
  </div>

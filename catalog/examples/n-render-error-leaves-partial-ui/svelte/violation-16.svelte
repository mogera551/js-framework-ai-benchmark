<!-- VIOLATION 16 of n-render-error-leaves-partial-ui (svelte) — the boundary is placed above everything, so containing the failure removes the rest.
     The failure is caught and reported. What the boundary replaces is the whole
     page, so nothing is left standing — containment of the failure is not the
     same as containment of the damage. This one fails on: containment. -->
<script module lang="ts">
  /** Which half of the norm this example breaks. */
  export const failsBy = "containment";
</script>

<script lang="ts">
  import FailingPart from './FailingPart.svelte';

  let { report }: { report: (e: unknown) => void } = $props();
</script>

<svelte:boundary onerror={report}>
  <div>
    <header data-header>still here</header>
    <FailingPart />
  </div>
  {#snippet failed()}
    <span data-failed>unavailable</span>
  {/snippet}
</svelte:boundary>

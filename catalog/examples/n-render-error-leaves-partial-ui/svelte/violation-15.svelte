<!-- VIOLATION 15 of n-render-error-leaves-partial-ui (svelte) — the containment is a boundary with only a pending branch, which is about waiting rather than failing.
     A boundary is there, and what it was given is the branch for a part that
     has not arrived yet. Nothing was given for a part that failed, so the
     failure goes past it. The norm asks for two things: that the failure is
     contained, and that it is reported to the application. This one fails on:
     both. -->
<script module lang="ts">
  /** Which half of the norm this example breaks. */
  export const failsBy = "both";
</script>

<script lang="ts">
  import FailingPart from './FailingPart.svelte';

  let { report }: { report: (e: unknown) => void } = $props();
  void report;
</script>

<div>
  <header data-header>still here</header>
  <svelte:boundary>
    <FailingPart />
    {#snippet pending()}
      <span data-loading>loading</span>
    {/snippet}
  </svelte:boundary>
</div>

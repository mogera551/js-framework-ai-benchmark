<!-- REFERENCE 13 of n-render-error-leaves-partial-ui (svelte).
     A boundary above the failing part contains it and hands it to the
     application, and the rest of the interface is left standing. -->
<script lang="ts">
  import FailingPart from './FailingPart.svelte';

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
</div>

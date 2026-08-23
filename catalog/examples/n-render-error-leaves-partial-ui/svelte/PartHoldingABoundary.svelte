<!-- Fails while producing itself, and the boundary it was carrying never
     exists to catch anything. -->
<script lang="ts">
  let { report }: { report: (e: unknown) => void } = $props();

  throw new Error('while producing this part');
</script>

<svelte:boundary onerror={report}>
  <span></span>
  {#snippet failed()}
    <span data-failed>unavailable</span>
  {/snippet}
</svelte:boundary>

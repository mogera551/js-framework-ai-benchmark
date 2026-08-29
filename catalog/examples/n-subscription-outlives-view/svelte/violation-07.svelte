<!-- VIOLATION 07 of n-subscription-outlives-view (svelte) — a window message listener.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    window.addEventListener('message', work);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="07"></span>

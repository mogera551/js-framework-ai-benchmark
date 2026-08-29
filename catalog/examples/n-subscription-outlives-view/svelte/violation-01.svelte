<!-- VIOLATION 01 of n-subscription-outlives-view (svelte) — a repeating timer.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const id = setInterval(work, 5);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="01"></span>

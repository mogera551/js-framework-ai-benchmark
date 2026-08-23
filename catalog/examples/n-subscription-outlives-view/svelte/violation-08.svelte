<!-- VIOLATION 08 of n-subscription-outlives-view (svelte) — an animation frame loop.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    let frame = 0;
    const loop = () => { work(); frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="08"></span>

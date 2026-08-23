<!-- REFERENCE 08 of n-subscription-outlives-view (svelte) — an animation frame loop.
     Started for this part of the interface and stopped with it. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    let frame = 0;
    const loop = () => { work(); frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); };
  });
</script>

<span data-ticker="08"></span>

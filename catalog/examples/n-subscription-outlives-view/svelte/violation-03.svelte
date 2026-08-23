<!-- VIOLATION 03 of n-subscription-outlives-view (svelte) — a listener on the window.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    window.addEventListener('world:ping', work);
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="03"></span>

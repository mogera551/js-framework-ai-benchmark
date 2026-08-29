<!-- VIOLATION 06 of n-subscription-outlives-view (svelte) — a cleanup that removes a different function than the one registered.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    window.addEventListener('world:ping', () => work());
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="06"></span>

<!-- VIOLATION 10 of n-subscription-outlives-view (svelte) — a listener given an abort signal that is never aborted.
     Started for this part of the interface and never stopped, so its work
     continues after the part is gone. -->
<script lang="ts">
  let { onWork }: { onWork: () => void } = $props();

  const work = () => onWork();

  $effect(() => {
    const controller = new AbortController();
    window.addEventListener('world:ping', work, { signal: controller.signal });
    // Nothing is returned, so nothing stops it.
  });
</script>

<span data-ticker="10"></span>

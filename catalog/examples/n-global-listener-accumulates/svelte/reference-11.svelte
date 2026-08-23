<!-- REFERENCE 11 of n-global-listener-accumulates (svelte) — a delegated listener on the document body.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    const delegated = (e: Event) => {
      if ((e.target as HTMLElement).matches('[data-item]')) h();
    };
    document.body.addEventListener('click', delegated);
    return () => { document.body.removeEventListener('click', delegated); };
  });
</script>

<span data-watcher="11"></span>

<!-- REFERENCE 09 of n-global-listener-accumulates (svelte) — an entry pushed onto a registry outside the view.
     Registered when the view appears and removed when it goes, so showing the
     view twice still answers one event once. -->
<script lang="ts">
  import { plugins } from './_world';

  let { onSignal }: { onSignal: () => void } = $props();

  const h = () => onSignal();

  $effect(() => {
    plugins.push(h);
    return () => { plugins.splice(plugins.indexOf(h), 1); };
  });
</script>

<span data-watcher="09"></span>

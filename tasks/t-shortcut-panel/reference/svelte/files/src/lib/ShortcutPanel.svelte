<!-- The reference implementation of t-shortcut-panel for svelte.

     The function $effect returns is its cleanup: svelte runs it before the
     effect re-runs and again when the component is destroyed, which covers both
     closing the panel and leaving the page. -->
<script lang="ts">
  let open = $state(false);
  let tally = $state(0);

  $effect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') tally += 1;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<div data-app>
  <button data-open onclick={() => (open = true)}>Open</button>
  <span data-tally>{tally}</span>
  {#if open}
    <div data-panel>
      <button data-close onclick={() => (open = false)}>Close</button>
    </div>
  {/if}
</div>

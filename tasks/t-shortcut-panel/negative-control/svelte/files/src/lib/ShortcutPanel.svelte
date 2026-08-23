<!-- NOT A DELIVERABLE. The negative control for t-shortcut-panel in svelte: the
     reference with the effect's returned cleanup taken away. -->
<script lang="ts">
  let open = $state(false);
  let tally = $state(0);

  $effect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') tally += 1;
    };
    window.addEventListener('keydown', onKey);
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

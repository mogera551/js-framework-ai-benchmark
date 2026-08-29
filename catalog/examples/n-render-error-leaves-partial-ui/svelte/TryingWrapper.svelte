<!-- A try around the children. They are not produced here — Svelte produces
     them later — so nothing this try can see ever throws. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { report, children }: { report: (e: unknown) => void; children: Snippet } = $props();

  let rendered = true;
  try {
    rendered = true;
  } catch (e) {
    report(e);
    rendered = false;
  }
</script>

{#if rendered}
  {@render children()}
{:else}
  <span data-failed>unavailable</span>
{/if}

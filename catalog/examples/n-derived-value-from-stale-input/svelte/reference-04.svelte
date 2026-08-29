<!-- REFERENCE 04 of n-derived-value-from-stale-input (svelte) — the result is computed when the component mounts.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="04">{total}</span>

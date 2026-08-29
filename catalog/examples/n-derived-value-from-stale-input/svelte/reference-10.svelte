<!-- REFERENCE 10 of n-derived-value-from-stale-input (svelte) — the computation reads a plain mirror kept up to date for one input.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="10">{total}</span>

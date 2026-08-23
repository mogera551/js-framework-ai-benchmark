<!-- REFERENCE 07 of n-derived-value-from-stale-input (svelte) — the computation is captured in a closure made at setup.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="07">{total}</span>

<!-- REFERENCE 13 of n-derived-value-from-stale-input (svelte) — the inputs are read through a derived that untracks them.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="13">{total}</span>

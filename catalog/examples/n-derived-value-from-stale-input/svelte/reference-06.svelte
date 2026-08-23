<!-- REFERENCE 06 of n-derived-value-from-stale-input (svelte) — the source is raw state and only its inner field moves.
     The computation reads its inputs where it uses them, so the shown result
     always follows from them. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<span data-total="06">{total}</span>

<!-- VIOLATION 06 of n-derived-value-from-stale-input (svelte) — the source is raw state and only its inner field moves.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const inputs = $state.raw({ price, quantity });
  $effect(() => {
    // Mutating inside raw state notifies nothing.
    inputs.quantity = quantity;
  });
  const total = $derived(inputs.price * inputs.quantity);
</script>

<span data-total="06">{total}</span>

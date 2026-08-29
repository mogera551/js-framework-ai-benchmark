<!-- VIOLATION 09 of n-derived-value-from-stale-input (svelte) — an effect writes the result and reads only one of the inputs.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const qAtSetup = quantity;

  let total = $state(price * quantity);
  $effect(() => {
    // Only price is read here, so only price makes this run again.
    const p = price;
    total = p * qAtSetup;
  });
</script>

<span data-total="09">{total}</span>

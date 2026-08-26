<!-- VIOLATION 16 of n-derived-value-from-stale-input (svelte) — the result is worked out afresh every time and painted into the element once.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);   // right, and stays right

  let el: HTMLSpanElement;

  $effect(() => {
    el.textContent = String(untrack(() => total));   // and reaches the screen once
  });
</script>

<span data-total="16" bind:this={el}></span>

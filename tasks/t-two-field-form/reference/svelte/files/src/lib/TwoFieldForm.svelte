<!-- The reference implementation of t-two-field-form for svelte. -->
<script lang="ts">
  const OK_QUANTITY = /^[1-9][0-9]*$/;

  let name = $state('');
  let quantity = $state('');
  let items = $state<string[]>([]);

  const canAdd = $derived(name.trim() !== '' && OK_QUANTITY.test(quantity.trim()));

  const add = () => {
    items = [...items, `${name.trim()} x${quantity.trim()}`];
    name = '';
    quantity = '';
  };
</script>

<div data-app>
  <input data-name value={name} oninput={(e) => (name = (e.target as HTMLInputElement).value)} />
  <input data-quantity value={quantity} oninput={(e) => (quantity = (e.target as HTMLInputElement).value)} />
  <button data-add disabled={!canAdd} onclick={add}>Add</button>
  <ul>
    {#each items as item, i (i)}
      <li data-row><span data-label>{item}</span></li>
    {/each}
  </ul>
</div>

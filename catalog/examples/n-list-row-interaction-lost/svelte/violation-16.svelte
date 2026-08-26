<!-- VIOLATION 16 of n-list-row-interaction-lost (svelte) — the rows are painted by hand into a container that is emptied first.
     The change throws the row that was holding the focus away and builds a new
     one, so the interaction the row was holding goes with it. -->
<script lang="ts">
  type Item = { id: string; label: string };

  let { items }: { items: Item[] } = $props();

  let box: HTMLUListElement;

  const build = (item: Item): HTMLLIElement => {
    const li = document.createElement('li');
    const input = document.createElement('input');
    input.setAttribute('data-field', '');
    input.setAttribute('data-for', item.id);
    input.setAttribute('data-variant', '16');
    li.appendChild(input);
    return li;
  };

  $effect(() => {
    const list = items;
    box.textContent = '';                  // and everything the rows held with it
    for (const item of list) box.appendChild(build(item));
  });
</script>

<ul bind:this={box}></ul>

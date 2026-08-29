<!-- REFERENCE 16 of n-list-row-interaction-lost (svelte) — the rows are painted by hand into a container that is emptied first.
     The row keeps its identity across the change, so the field that had the
     focus still has it after an item is inserted in front of it.

     Note what "keeps its identity" has to mean at this level: a row moved with
     appendChild is removed and re-inserted, and that blurs it. So the rows that
     were already there are not touched at all — only what is new is put in. -->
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
    const held = new Map<string, Element>();
    for (const li of Array.from(box.children)) {
      const id = li.firstElementChild?.getAttribute('data-for');
      if (id) held.set(id, li);
    }
    let cursor: Element | null = box.firstElementChild;
    for (const item of list) {
      const existing = held.get(item.id);
      if (existing) { cursor = existing.nextElementSibling; continue; }
      box.insertBefore(build(item), cursor);
    }
  });
</script>

<ul bind:this={box}></ul>

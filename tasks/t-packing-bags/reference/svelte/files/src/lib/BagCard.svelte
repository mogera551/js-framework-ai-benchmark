<script lang="ts">
  import { packed, type Bag } from './bags';

  type Props = { bag: Bag; add: (thing: string) => void; tick: (id: number) => void; takeOff: () => void };
  let { bag, add, tick, takeOff }: Props = $props();
  let typed = $state('');

  const addThing = () => {
    if (typed.trim() === '') return;
    add(typed.trim());
    typed = '';
  };
</script>

<section data-bag>
  <h2 data-bag-name>{bag.name}</h2>
  <p data-packed>{packed(bag.things)}</p>
  <input data-new-thing bind:value={typed} />
  <button data-add-thing onclick={addThing}>Add</button>
  <button data-take-off onclick={takeOff}>Take off</button>
  <ul>
    {#each bag.things as t (t.id)}
      <li data-thing>
        <input type="checkbox" data-tick checked={t.packed} onchange={() => tick(t.id)} /> <span data-thing-name>{t.name}</span>
      </li>
    {/each}
  </ul>
</section>

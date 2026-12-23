<!-- The reference implementation of t-bill-split for svelte. -->
<script lang="ts">
  import { split, TIPS } from './split';

  let bill = $state('');
  let people = $state('1');
  let percent = $state(10);
  const figures = $derived(split(bill, people, percent));
</script>

<div data-app>
  <label>Bill <input data-bill bind:value={bill} /></label>
  <label>People <input data-people bind:value={people} /></label>
  {#each TIPS as t (t)}
    <label><input type="radio" name="tip" data-tip value={t} bind:group={percent} /> {t}%</label>
  {/each}
  <p>Tip <span data-tip-amount>{figures.tip}</span></p>
  <p>Total <span data-total>{figures.total}</span></p>
  <p>Each pays <span data-each>{figures.each}</span></p>
  <p>Left over <span data-over>{figures.over}</span></p>
</div>

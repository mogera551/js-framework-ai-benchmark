<!-- The register of pupils, for svelte: the page holds the list, and every change to
     it goes through ./register.ts. -->
<script lang="ts">
  import { add, removePupil, type Pupil } from './register'; // @1-1
  import { add, removePupil, togglePresent, type Pupil } from './register'; // @2-2
  import { add, removePupil, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './register'; // @3-3
  import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './register'; // @4+
  import { read, write } from './store'; // @4+

  let pupils = $state.raw<Pupil[]>([]);
  let fresh = $state('');
  let filter = $state<Filter>('All'); // @3+
  let status = $state(''); // @4+
  let history = $state.raw<Pupil[][]>([]); // @5+

  const change = (next: Pupil[]) => { pupils = next; }; // @1-4
  const change = (next: Pupil[]) => { history = [...history, pupils]; pupils = next; }; // @5+

  const addPupil = () => {
    const next = add(pupils, fresh);
    if (next === null) return;
    change(next);
    fresh = '';
  };
  // @4{

  const save = () => { write(serialise(pupils)); status = 'saved'; };
  const load = () => {
    const held = parse(read());
    if (held === null) { status = 'the register could not be read'; return; }
    change(held);
    status = 'loaded';
  };
  // }@
  // @5{

  const undo = () => {
    if (history.length === 0) { status = 'nothing to take back'; return; }
    pupils = history[history.length - 1];
    history = history.slice(0, -1);
  };
  // }@

  const shown = $derived(pupils); // @1-2
  const shown = $derived(shownBy(pupils, filter)); // @3+
</script>

<div data-app>
  <input data-name bind:value={fresh} />
  <button data-add onclick={addPupil}>Add</button>
  <!-- @3{ -->
  <button data-show-all onclick={() => (filter = 'All')}>All</button>
  <button data-show-red onclick={() => (filter = 'Red')}>Red</button>
  <button data-show-blue onclick={() => (filter = 'Blue')}>Blue</button>
  <!-- }@ -->
  <!-- @4{ -->
  <button data-save onclick={save}>Save</button>
  <button data-load onclick={load}>Load</button>
  <!-- }@ -->
  <button data-undo onclick={undo}>Take back</button><!-- @5+ -->
  <p data-status>{status}</p><!-- @4+ -->
  <p>Pupils <span data-count>{shown.length}</span></p>
  <p>Present <span data-present-count>{shown.filter((p) => p.present).length}</span></p><!-- @2+ -->
  <ul>
    {#each shown as p (p.id)}
      <li data-pupil>
        <span data-pupil-name>{p.name}</span>
        <span data-mark>{p.present ? 'present' : 'absent'}</span><!-- @2+ -->
        <button data-present onclick={() => change(togglePresent(pupils, p.id))}>Present</button><!-- @2+ -->
        <span data-group>{p.group}</span><!-- @3+ -->
        <button data-switch onclick={() => change(switchGroup(pupils, p.id))}>Switch</button><!-- @3+ -->
        <button data-remove onclick={() => change(removePupil(pupils, p.id))}>Remove</button>
      </li>
    {/each}
  </ul>
</div>

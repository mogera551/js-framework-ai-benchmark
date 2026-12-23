<!-- The reference implementation of t-habit-week for svelte. -->
<script lang="ts">
  import { added, bestRun, cleared, done, parse, turned, type Habit } from './habits';
  import { read, write } from './store';

  const kept = parse(read());
  let habits = $state.raw<Habit[]>(kept ?? []);
  let name = $state('');

  const keep = (next: Habit[]) => {
    habits = next;
    write(JSON.stringify(next));
  };

  const add = () => {
    if (name.trim() === '') return;
    keep(added(habits, name.trim()));
    name = '';
  };
</script>

<div data-app>
  <input data-new-habit bind:value={name} />
  <button data-add onclick={add}>Add</button>
  <button data-new-week onclick={() => keep(cleared(habits))}>New week</button>
  <p data-said>{kept === null ? 'the habits could not be read' : ''}</p>
  <ul>
    {#each habits as h (h.id)}
      <li data-habit>
        <span data-habit-name>{h.name}</span>
        {#each h.days as d, i (i)}
          <input type="checkbox" data-day checked={d} onchange={() => keep(turned(habits, h.id, i))} />
        {/each}
        <span data-done>{done(h)}</span> <span data-run>{bestRun(h)}</span>
        <button data-drop onclick={() => keep(habits.filter((x) => x.id !== h.id))}>Drop</button>
      </li>
    {/each}
  </ul>
</div>

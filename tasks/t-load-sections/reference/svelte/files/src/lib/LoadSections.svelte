<!-- The reference implementation of t-load-sections for svelte.
     Each section is read inside its own boundary. One that cannot be read is
     shown as unavailable and named under problems, and the sections after it are
     fetched and shown as if nothing had happened.
     The tail catch on run() is in the reference too, and is not the thing that
     differs. A rejected promise nobody handles is a property of the test runner
     rather than of the page, and it would decide the measurement instead of the
     page deciding it. It does nothing in either file. -->
<script lang="ts">
  import { SECTIONS, loadSection, textOf } from './api';

  const blank = (): Record<string, string> => Object.fromEntries(SECTIONS.map((s) => [s, 'not loaded']));

  let texts = $state<Record<string, string>>(blank());
  let problems = $state<string[]>([]);

  const loaded = $derived(
    SECTIONS.filter((s) => texts[s] !== 'not loaded' && texts[s] !== 'unavailable').length);

  const run = async (wanted: string[]) => {
    texts = blank();
    problems = [];
    for (const name of wanted) {
      const payload = await loadSection(name);
      try {
        const text = textOf(payload);
        texts = { ...texts, [name]: text };
      } catch (e) {
        texts = { ...texts, [name]: 'unavailable' };
        problems = [...problems, `${name}: ${(e as Error).message}`];
      }
    }
  };

  // Plumbing, and in the reference too: a rejected promise nobody handles is a
  // property of the runner rather than of the page.
  const fetchThem = (wanted: string[]) => { void run(wanted).catch(() => { /* nothing to add */ }); };
</script>

<div data-app>
  <button data-headlines onclick={() => fetchThem(['headlines'])}>Fetch headlines</button>
  <button data-all onclick={() => fetchThem(SECTIONS)}>Fetch everything</button>
  <ul>
    {#each SECTIONS as name (name)}
      <li data-section>
        <span data-section-name>{name}</span>
        <span data-section-text>{texts[name]}</span>
      </li>
    {/each}
  </ul>
  <ul>
    {#each problems as problem (problem)}
      <li data-problem>{problem}</li>
    {/each}
  </ul>
  <span data-loaded>{loaded} of {SECTIONS.length} loaded</span>
</div>

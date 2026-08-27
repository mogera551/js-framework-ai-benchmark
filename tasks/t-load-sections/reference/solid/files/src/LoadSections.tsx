// The reference implementation of t-load-sections for solid.
//
// Each section is read inside its own boundary. One that cannot be read is
// shown as unavailable and named under problems, and the sections after it are
// fetched and shown as if nothing had happened.
//
// The tail catch on run() is in the reference too, and is not the thing that
// differs. A rejected promise nobody handles is a property of the test runner
// rather than of the page, and it would decide the measurement instead of the
// page deciding it. It does nothing in either file.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { SECTIONS, loadSection, textOf } from './lib/api';

const blank = (): Record<string, string> => Object.fromEntries(SECTIONS.map((s) => [s, 'not loaded']));

export function LoadSections(): JSX.Element {
  const [texts, setTexts] = createSignal<Record<string, string>>(blank());
  const [problems, setProblems] = createSignal<string[]>([]);

  const loaded = () =>
    SECTIONS.filter((s) => texts()[s] !== 'not loaded' && texts()[s] !== 'unavailable').length;

  const run = async (wanted: string[]) => {
    setTexts(blank());
    setProblems([]);
    for (const name of wanted) {
      const payload = await loadSection(name);
      try {
        const text = textOf(payload);
        setTexts((t) => ({ ...t, [name]: text }));
      } catch (e) {
        setTexts((t) => ({ ...t, [name]: 'unavailable' }));
        setProblems((ps) => [...ps, `${name}: ${(e as Error).message}`]);
      }
    }
  };

  // Plumbing, and in the reference too: a rejected promise nobody handles is a
  // property of the runner rather than of the page.
  const fetchThem = (wanted: string[]) => { void run(wanted).catch(() => { /* nothing to add */ }); };

  return (
    <div data-app>
      <button data-headlines onClick={() => fetchThem(['headlines'])}>Fetch headlines</button>
      <button data-all onClick={() => fetchThem(SECTIONS)}>Fetch everything</button>
      <ul>
        <For each={SECTIONS}>{(name) => (
          <li data-section>
            <span data-section-name>{name}</span>
            <span data-section-text>{texts()[name]}</span>
          </li>
        )}</For>
      </ul>
      <ul>
        <For each={problems()}>{(problem) => <li data-problem>{problem}</li>}</For>
      </ul>
      <span data-loaded>{loaded()} of {SECTIONS.length} loaded</span>
    </div>
  );
}

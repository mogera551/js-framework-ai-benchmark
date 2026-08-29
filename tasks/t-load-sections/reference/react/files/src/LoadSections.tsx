// The reference implementation of t-load-sections for react.
//
// Each section is read inside its own boundary. One that cannot be read is
// shown as unavailable and named under problems, and the sections after it are
// fetched and shown as if nothing had happened.
//
// The tail catch on run() is in the reference too, and is not the thing that
// differs. A rejected promise nobody handles is a property of the test runner
// rather than of the page, and it would decide the measurement instead of the
// page deciding it. It does nothing in either file.
import { useState } from 'react';
import { SECTIONS, loadSection, textOf } from './lib/api';

const BLANK: Record<string, string> = Object.fromEntries(SECTIONS.map((s) => [s, 'not loaded']));

export function LoadSections() {
  const [texts, setTexts] = useState<Record<string, string>>(BLANK);
  const [problems, setProblems] = useState<string[]>([]);

  const run = async (wanted: string[]) => {
    setTexts(BLANK);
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

  const loaded = SECTIONS.filter((s) => texts[s] !== 'not loaded' && texts[s] !== 'unavailable').length;

  return (
    <div data-app>
      <button data-headlines onClick={() => fetchThem(['headlines'])}>Fetch headlines</button>
      <button data-all onClick={() => fetchThem(SECTIONS)}>Fetch everything</button>
      <ul>
        {SECTIONS.map((name) => (
          <li key={name} data-section>
            <span data-section-name>{name}</span>
            <span data-section-text>{texts[name]}</span>
          </li>
        ))}
      </ul>
      <ul>
        {problems.map((problem) => <li key={problem} data-problem>{problem}</li>)}
      </ul>
      <span data-loaded>{loaded} of {SECTIONS.length} loaded</span>
    </div>
  );
}

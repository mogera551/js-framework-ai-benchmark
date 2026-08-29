// NOT A DELIVERABLE. The negative control for t-load-sections in angular: THE BOUNDARY
// AROUND EACH SECTION IS GONE and nothing else is changed. The first section
// that cannot be read ends the whole run, so the sections after it are never
// even fetched, and nothing is said about any of it. That is
// n-render-error-leaves-partial-ui exactly - both halves of it.
//
// The tail catch on run() is in the reference too, and is not the thing that
// differs. A rejected promise nobody handles is a property of the test runner
// rather than of the page, and it would decide the measurement instead of the
// page deciding it. It does nothing in either file.
import { Component, computed, signal } from '@angular/core';
import { SECTIONS, loadSection, textOf } from './lib/api';

const blank = (): Record<string, string> => Object.fromEntries(SECTIONS.map((s) => [s, 'not loaded']));

@Component({
  selector: 'app-load-sections',
  standalone: true,
  template: `
    <div data-app>
      <button data-headlines (click)="fetchThem(['headlines'])">Fetch headlines</button>
      <button data-all (click)="fetchThem(sections)">Fetch everything</button>
      <ul>
        @for (name of sections; track name) {
          <li data-section>
            <span data-section-name>{{ name }}</span>
            <span data-section-text>{{ texts()[name] }}</span>
          </li>
        }
      </ul>
      <ul>
        @for (problem of problems(); track problem) {
          <li data-problem>{{ problem }}</li>
        }
      </ul>
      <span data-loaded>{{ loaded() }} of {{ sections.length }} loaded</span>
    </div>
  `,
})
export class LoadSections {
  protected readonly sections = SECTIONS;
  protected readonly texts = signal<Record<string, string>>(blank());
  protected readonly problems = signal<string[]>([]);

  protected readonly loaded = computed(() =>
    SECTIONS.filter((s) => this.texts()[s] !== 'not loaded' && this.texts()[s] !== 'unavailable').length);

  private async run(wanted: string[]): Promise<void> {
    this.texts.set(blank());
    this.problems.set([]);
    for (const name of wanted) {
      const payload = await loadSection(name);
      const text = textOf(payload);
      this.texts.update((t) => ({ ...t, [name]: text }));
    }
  }

  // Plumbing, and in the reference too: a rejected promise nobody handles is a
  // property of the runner rather than of the page.
  protected fetchThem(wanted: string[]): void {
    void this.run(wanted).catch(() => { /* nothing to add */ });
  }
}

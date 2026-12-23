// The reference implementation of t-parcel-lookup for angular.
import { Component, signal } from '@angular/core';
import { track, type Parcel } from '../lib/api';

type LookUp = { code: string; standing: '' | 'looking' | 'found' | 'no parcel with this code' | 'could not ask'; parcel?: Parcel };

@Component({
  selector: 'app-parcel-lookup',
  standalone: true,
  template: `
    <div data-app>
      <input data-code [value]="code()" (input)="type($event)" />
      <button data-look-up (click)="lookUp(code())">Look up</button>
      <p data-standing>{{ at().standing }}</p>
      @if (at().standing === 'could not ask') {
        <button data-try-again (click)="lookUp(at().code)">Try again</button>
      }
      @if (at().parcel; as parcel) {
        <section data-parcel>
          <h2 data-parcel-code>{{ parcel.code }}</h2>
          <p data-parcel-status>{{ parcel.status }}</p>
          <p data-parcel-place>{{ parcel.place }}</p>
        </section>
      }
      @for (c of found(); track c) {
        <button data-found (click)="lookUp(c)">{{ c }}</button>
      }
    </div>
  `,
})
export class ParcelLookup {
  protected readonly code = signal('');
  protected readonly at = signal<LookUp>({ code: '', standing: '' });
  protected readonly found = signal<string[]>([]);
  private latest = 0;

  protected type(e: Event): void {
    this.code.set((e.target as HTMLInputElement).value);
  }

  protected async lookUp(typed: string): Promise<void> {
    const asked = typed.trim();
    if (asked === '') return;
    const mine = ++this.latest;
    this.at.set({ code: asked, standing: 'looking' });
    try {
      const parcel = await track(asked);
      if (mine !== this.latest) return;
      if (parcel === null) return this.at.set({ code: asked, standing: 'no parcel with this code' });
      this.at.set({ code: asked, standing: 'found', parcel });
      this.found.update((was) => [parcel.code, ...was.filter((c) => c !== parcel.code)]);
    } catch {
      if (mine === this.latest) this.at.set({ code: asked, standing: 'could not ask' });
    }
  }
}

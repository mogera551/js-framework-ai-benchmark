// A list of songs, played one after another.
import { Component, computed, signal } from '@angular/core';
import { SONGS } from '../lib/songs';

@Component({
  selector: 'app-song-list',
  standalone: true,
  template: `
    <div data-app>
      <p data-now>{{ now() }}</p>
      <button data-next (click)="next()">Next</button>
      <ol>
        @for (s of songs; track s.id; let i = $index) {
          <li data-song>
            <span data-title>{{ s.title }}</span> <span data-mark>{{ i === at() ? 'playing' : '' }}</span>
            <button data-play (click)="at.set(i)">Play</button>
          </li>
        }
      </ol>
    </div>
  `,
})
export class SongList {
  protected readonly songs = SONGS;
  protected readonly at = signal<number | null>(null);
  protected readonly now = computed(() => { const at = this.at(); return at === null ? '' : SONGS[at].title; });

  protected next(): void {
    const at = this.at();
    if (at !== null) this.at.set(at + 1 < SONGS.length ? at + 1 : null);
  }
}

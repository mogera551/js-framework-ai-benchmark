// A list of songs, played one after another, that can be changed while it plays.
import { Component, computed, signal } from '@angular/core';
import { after, moved, SONGS } from '../lib/songs';

@Component({
  selector: 'app-song-list',
  standalone: true,
  template: `
    <div data-app>
      <p data-now>{{ now() }}</p>
      <button data-next (click)="next()">Next</button>
      <button data-repeat (click)="repeated.set(!repeated())">Repeat</button> <span data-repeating>{{ repeated() ? 'on' : 'off' }}</span>
      <ol>
        @for (s of songs(); track s.id) {
          <li data-song>
            <span data-title>{{ s.title }}</span> <span data-mark>{{ s.id === playing() ? 'playing' : '' }}</span>
            <button data-play (click)="playing.set(s.id)">Play</button>
            <button data-up (click)="move(s.id, -1)">Move up</button>
            <button data-down (click)="move(s.id, 1)">Move down</button>
            <button data-take-out (click)="takeOut(s.id)">Take out</button>
          </li>
        }
      </ol>
    </div>
  `,
})
export class SongList {
  protected readonly songs = signal(SONGS);
  protected readonly playing = signal<string | null>(null);
  protected readonly repeated = signal(false);
  protected readonly now = computed(() => this.songs().find((s) => s.id === this.playing())?.title);

  protected next(): void {
    const now = this.playing();
    if (now !== null) this.playing.set(after(this.songs(), now, this.repeated()));
  }

  protected move(id: string, by: -1 | 1): void {
    this.songs.set(moved(this.songs(), id, by));
  }

  protected takeOut(id: string): void {
    if (id === this.playing()) {
      const then = after(this.songs(), id, this.repeated());
      this.playing.set(then === id ? null : then);
    }
    this.songs.set(this.songs().filter((s) => s.id !== id));
  }
}

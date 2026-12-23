// An album's photos on one page, several of which can be chosen and deleted together.
import { Component, computed, signal } from '@angular/core';
import { PHOTOS, type Photo } from '../lib/photos';

@Component({
  selector: 'app-photo-album',
  standalone: true,
  template: `
    <div data-app>
      <button data-liked-only (click)="show(photos(), !likedOnly())">Liked only</button>
      <p data-count>{{ many(shown().length) }}</p>
      <button data-choose-all (click)="chooseAll()">Choose all</button>
      <p data-chosen>{{ chosen().length }} chosen</p>
      <button data-delete-chosen (click)="asking.set(chosen().length > 0)">Delete chosen</button>
      @if (asking()) {
        <p data-question>Delete {{ many(chosen().length) }}?</p>
        <button data-yes (click)="answer(true)">Yes</button>
        <button data-no (click)="answer(false)">No</button>
      }
      <ul>
        @for (p of shown(); track p.id) {
          <li data-photo>
            <input type="checkbox" data-choose [checked]="chosen().includes(p.id)" (change)="choose(p.id)" />
            <span data-title>{{ p.title }}</span> <span data-liked>{{ p.liked ? 'liked' : '' }}</span>
            <button data-like (click)="like(p.id)">Like</button>
            <button data-delete (click)="remove(p.id)">Delete</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class PhotoAlbum {
  protected readonly photos = signal(PHOTOS);
  protected readonly likedOnly = signal(false);
  protected readonly chosen = signal<number[]>([]);
  protected readonly asking = signal(false);
  protected readonly shown = computed(() => this.photos().filter((p) => p.liked || !this.likedOnly()));

  protected many(n: number): string {
    return n === 1 ? '1 photo' : `${n} photos`;
  }

  /** Every change that can take a photo out of view: one that is not shown is not chosen. */
  protected show(all: readonly Photo[], only: boolean): void {
    this.photos.set(all);
    this.likedOnly.set(only);
    this.chosen.update((was) => was.filter((id) => this.shown().some((p) => p.id === id)));
  }

  protected like(id: number): void {
    this.show(this.photos().map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)), this.likedOnly());
  }

  protected remove(id: number): void {
    this.show(this.photos().filter((p) => p.id !== id), this.likedOnly());
  }

  protected choose(id: number): void {
    this.chosen.update((was) => (was.includes(id) ? was.filter((c) => c !== id) : [...was, id]));
  }

  protected chooseAll(): void {
    this.chosen.set(this.shown().map((p) => p.id));
  }

  protected answer(yes: boolean): void {
    if (yes) this.show(this.photos().filter((p) => !this.chosen().includes(p.id)), this.likedOnly());
    this.asking.set(false);
  }
}

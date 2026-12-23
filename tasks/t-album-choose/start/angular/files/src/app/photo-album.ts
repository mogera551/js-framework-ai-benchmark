// An album's photos on one page.
import { Component, computed, signal } from '@angular/core';
import { PHOTOS } from '../lib/photos';

@Component({
  selector: 'app-photo-album',
  standalone: true,
  template: `
    <div data-app>
      <button data-liked-only (click)="likedOnly.set(!likedOnly())">Liked only</button>
      <p data-count>{{ many(shown().length) }}</p>
      <ul>
        @for (p of shown(); track p.id) {
          <li data-photo>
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
  protected readonly shown = computed(() => this.photos().filter((p) => p.liked || !this.likedOnly()));

  protected many(n: number): string {
    return n === 1 ? '1 photo' : `${n} photos`;
  }

  protected like(id: number): void {
    this.photos.update((was) => was.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)));
  }

  protected remove(id: number): void {
    this.photos.update((was) => was.filter((p) => p.id !== id));
  }
}

import { Component } from '@angular/core';
import { PhotoAlbum } from './photo-album';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PhotoAlbum],
  template: `<app-photo-album />`,
})
export class App {}

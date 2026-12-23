import { Component } from '@angular/core';
import { SongList } from './song-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SongList],
  template: `<app-song-list />`,
})
export class App {}

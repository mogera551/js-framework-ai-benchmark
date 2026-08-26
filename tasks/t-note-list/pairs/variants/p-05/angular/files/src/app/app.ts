import { Component } from '@angular/core';
import { NoteList } from './note-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NoteList],
  template: `<app-note-list />`,
})
export class App {}

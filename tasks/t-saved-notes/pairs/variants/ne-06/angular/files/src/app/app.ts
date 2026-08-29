import { Component } from '@angular/core';
import { SavedNotes } from './saved-notes';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SavedNotes],
  template: `<app-saved-notes />`,
})
export class App {}

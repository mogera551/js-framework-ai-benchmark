import { Component } from '@angular/core';
import { RowShortcut } from './row-shortcut';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RowShortcut],
  template: `<app-row-shortcut />`,
})
export class App {}

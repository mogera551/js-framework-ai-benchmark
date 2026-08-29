import { Component } from '@angular/core';
import { ShortcutPanel } from './shortcut-panel';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ShortcutPanel],
  template: `<app-shortcut-panel />`,
})
export class App {}

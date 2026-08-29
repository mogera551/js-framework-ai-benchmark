import { Component } from '@angular/core';
import { MarkDone } from './mark-done';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MarkDone],
  template: `<app-mark-done />`,
})
export class App {}

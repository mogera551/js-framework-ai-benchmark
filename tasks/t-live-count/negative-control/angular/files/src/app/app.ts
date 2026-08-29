import { Component } from '@angular/core';
import { LiveCount } from './live-count';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LiveCount],
  template: `<app-live-count />`,
})
export class App {}

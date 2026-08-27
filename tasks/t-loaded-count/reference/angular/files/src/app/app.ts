import { Component } from '@angular/core';
import { LoadedCount } from './loaded-count';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LoadedCount],
  template: `<app-loaded-count />`,
})
export class App {}

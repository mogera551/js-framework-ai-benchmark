import { Component } from '@angular/core';
import { FilteredSummary } from './filtered-summary';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FilteredSummary],
  template: `<app-filtered-summary />`,
})
export class App {}

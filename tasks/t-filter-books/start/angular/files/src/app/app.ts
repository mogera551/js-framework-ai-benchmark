import { Component } from '@angular/core';
import { FilterBooks } from './filter-books';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FilterBooks],
  template: `<app-filter-books />`,
})
export class App {}

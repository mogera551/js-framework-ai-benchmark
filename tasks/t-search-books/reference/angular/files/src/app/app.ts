import { Component } from '@angular/core';
import { SearchBooks } from './search-books';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SearchBooks],
  template: `<app-search-books />`,
})
export class App {}

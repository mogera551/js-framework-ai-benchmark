import { Component } from '@angular/core';
import { BookShelf } from './book-shelf';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BookShelf],
  template: `<app-book-shelf />`,
})
export class App {}

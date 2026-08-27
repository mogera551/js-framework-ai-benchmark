import { Component } from '@angular/core';
import { RowFeed } from './row-feed';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RowFeed],
  template: `<app-row-feed />`,
})
export class App {}

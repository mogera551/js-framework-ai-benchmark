import { Component } from '@angular/core';
import { FeedModule } from './feed';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FeedModule],
  template: `<app-feed />`,
})
export class App {}

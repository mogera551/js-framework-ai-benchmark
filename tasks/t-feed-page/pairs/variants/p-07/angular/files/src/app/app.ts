import { Component } from '@angular/core';
import { Feed } from './feed';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Feed],
  template: `<app-feed />`,
})
export class App {}

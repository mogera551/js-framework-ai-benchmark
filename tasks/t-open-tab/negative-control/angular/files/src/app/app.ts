import { Component } from '@angular/core';
import { OpenTab } from './open-tab';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [OpenTab],
  template: `<app-open-tab />`,
})
export class App {}

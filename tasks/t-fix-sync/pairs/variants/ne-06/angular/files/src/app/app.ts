import { Component } from '@angular/core';
import { Sync } from './sync';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Sync],
  template: `<app-sync />`,
})
export class App {}

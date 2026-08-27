import { Component } from '@angular/core';
import { PickARow } from './pick-a-row';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PickARow],
  template: `<app-pick-a-row />`,
})
export class App {}

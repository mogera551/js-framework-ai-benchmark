import { Component } from '@angular/core';
import { LoadSections } from './load-sections';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LoadSections],
  template: `<app-load-sections />`,
})
export class App {}

import { Component } from '@angular/core';
import { AddToTop } from './add-to-top';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AddToTop],
  template: `<app-add-to-top />`,
})
export class App {}

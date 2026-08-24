import { Component } from '@angular/core';
import { TwoFieldForm } from './two-field-form';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TwoFieldForm],
  template: `<app-two-field-form />`,
})
export class App {}

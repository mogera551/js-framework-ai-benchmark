// What a component shows before anyone has asked for change detection.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'aoi-c09',
  standalone: true,
  template: `<span data-out>{{ shown() }}</span>`,
})
export class Candidate {
  protected readonly shown = signal('rendered');
}

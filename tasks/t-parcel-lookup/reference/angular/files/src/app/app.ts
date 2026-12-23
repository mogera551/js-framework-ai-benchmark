import { Component } from '@angular/core';
import { ParcelLookup } from './parcel-lookup';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ParcelLookup],
  template: `<app-parcel-lookup />`,
})
export class App {}

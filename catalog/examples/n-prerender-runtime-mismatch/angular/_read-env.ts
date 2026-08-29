// How the examples ask what the environment says.
//
// A token rather than an input, because these components are bootstrapped as
// roots on both sides of the boundary - once by the server renderer and once by
// the browser - and a root has nobody to hand it an input.
import { InjectionToken } from '@angular/core';

export const READ_ENV = new InjectionToken<() => string>('aoi.readEnv');

// How a reported failure reaches the test.
//
// Angular resolves the ErrorHandler from the ENVIRONMENT injector, not from the
// component's, so an example cannot simply be handed a callback as an input and
// report through it - the handler that hears the failure is built by the
// injector, not by the component. This token is what the two are joined by: the
// test provides the callback, and whatever handler an example installs asks for
// it.
import { InjectionToken } from '@angular/core';

export const REPORT = new InjectionToken<(e: unknown) => void>('aoi.report');

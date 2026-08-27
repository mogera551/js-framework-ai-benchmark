// NOT A DELIVERABLE. The negative control for t-stamp-page in react: THE
// ENVIRONMENT IS READ WHILE THE FIRST OUTPUT IS BEING MADE, so the output made
// ahead of time says one thing and the output made live would say another, and
// the difference is neither reconciled nor reported. That is
// n-prerender-runtime-mismatch exactly — both halves of it.
//
// suppressHydrationWarning is the second half and not a second fault. React
// DOES report a difference here, and on a reported difference it throws the
// prerendered output away and renders again, which reconciles it. The norm is
// "neither reconciled NOR REPORTED", so a control that let react report would
// not be exhibiting the norm at all — it would be exhibiting react handling it.
// vue needs the same for the same reason (data-allow-mismatch); svelte, solid
// and angular need nothing, because they say nothing.
import { classFor, readEnv } from './env';

const AHEAD = 'made ahead of time';

export function Stamp() {
  const value = readEnv();

  return (
    <span
      data-stamp
      suppressHydrationWarning
      className={classFor(value)}
      {...(value === AHEAD ? { 'data-early': '' } : {})}
    >
      {value}
    </span>
  );
}

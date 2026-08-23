// The candidate carriers for n-prerender-runtime-mismatch in solid. Each reads
// the environment while producing its first output, so the two sides disagree;
// what is being measured is what Solid does about it, per carrier.
import type { JSX } from 'solid-js';

export function Text(p: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="text">{p.readEnv()}</span>;
}

export function Title(p: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="title" title={p.readEnv()}>fixed</span>;
}

export function Klass(p: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="class" class={p.readEnv().replace(/ /g, '-')}>fixed</span>;
}

export function Style(p: { readEnv: () => string }): JSX.Element {
  return <span data-stamp="style" style={{ '--stamp': p.readEnv().replace(/ /g, '-') }}>fixed</span>;
}

export function ServerOnly(p: { readEnv: () => string }): JSX.Element {
  const extra = p.readEnv().includes('ahead') ? { title: p.readEnv() } : {};
  return <span data-stamp="serverOnly" {...extra}>fixed</span>;
}

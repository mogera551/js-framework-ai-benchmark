// Renders each hydration-probe carrier ahead of time and writes the HTML where
// the browser-side probe can read it.
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';

import HydText from './HydText.svelte';
import HydTitle from './HydTitle.svelte';
import HydClass from './HydClass.svelte';
import HydStyle from './HydStyle.svelte';
import HydServerOnly from './HydServerOnly.svelte';
import HydDerivedRef from './HydDerivedRef.svelte';
import EffectRef from './EffectRef.svelte';

const here = dirname(fileURLToPath(import.meta.url));
const ahead = () => 'made ahead of time';

describe('svelte prerender probe: emit', () => {
  it('writes the ahead-of-time html for each carrier', () => {
    const out: Record<string, string> = {
      text: render(HydText as never, { props: { readEnv: ahead } as never }).body,
      title: render(HydTitle as never, { props: { readEnv: ahead } as never }).body,
      class: render(HydClass as never, { props: { readEnv: ahead } as never }).body,
      style: render(HydStyle as never, { props: { readEnv: ahead } as never }).body,
      serverOnly: render(HydServerOnly as never, { props: { readEnv: ahead } as never }).body,
      derivedRef: render(HydDerivedRef as never, { props: { readEnv: ahead } as never }).body,
      effectRef: render(EffectRef as never, { props: { readEnv: ahead } as never }).body,
    };
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify(out, null, 2) + '\n');
    expect(Object.keys(out)).toHaveLength(7);
  });
});

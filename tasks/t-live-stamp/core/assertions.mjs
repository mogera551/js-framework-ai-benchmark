// The core acceptance set of t-live-stamp. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5 exempts a trap task from §4.5-c's
// fourth constraint; declined here as everywhere else in this pool — what
// differs per framework is the MOUNT, which is per framework by design, and
// nothing in this file.
//
// This is a TRAP task (§4.3), at L4, targeting n-prerender-runtime-mismatch.
// t-stamp-page holds L3. This is the last of the two levels
// catalog/trap-levels.json admits — it does not admit L1 or L2: "An L1 build
// has one environment. There is no prerender for a runtime to disagree with",
// and "L2 adds CRUD, not a second environment."
//
// L4 is "large-scale change", and §4.1 puts an L4 task on an existing codebase.
// The codebase is a page with a stamp that reads the same thing wherever it is
// made. The requirement being added is that the stamp show what the LIVE
// environment says — which is the moment a real project meets this norm: the
// page was fine until somebody added a value only the browser knows.
//
// WHAT THE CONTROL GETS WRONG IS NOT THAT IT NEVER DEFERS THE READ. It defers
// it — for the value the stamp SHOWS. What the stamp WEARS is still worked out
// while the first output is being made, so the text arrives correct and the
// class and the mark do not. That is the incomplete fix, and it is what
// separates this placement from t-stamp-page at L3, where nothing is deferred
// at all: an implementation that has understood the boundary and applied the
// answer in one of the three places it belongs.
//
// It is also why the two held-back assertions still need each other. The text
// is right on every control here — assertion 3's text half passes everywhere —
// and what is left is exactly the two carriers no single one of which reaches
// all five frameworks.
//
// The norm is "output produced ahead of time and output produced live differ
// for the same inputs, and the difference is neither reconciled nor reported".
//
// THE PAGE IS ACTUALLY PRERENDERED, IN A SEPARATE RUN. The mount for each
// framework reads html that was produced by rendering the SAME component in a
// process with no browser in it — written to __core__/ssr-output.json by a
// first vitest run under vitest.ssr.config.ts — puts that html on the page, and
// then brings it to life. That is not a simulation of prerendering; it is
// prerendering, and it is the only way the two sides can genuinely disagree.
//
// THE STAMP CARRIES ITS VALUE IN THREE PLACES AT ONCE, AND THAT IS BECAUSE THE
// FIVE FRAMEWORKS DO NOT AGREE ON WHAT SURVIVES HYDRATION. The catalog measured
// this before any of it was written, in
// catalog/examples/n-prerender-runtime-mismatch — each framework's examples had
// to pick a different carrier:
//
//   react    text, once the report is suppressed
//   vue      class — vue never patches a mismatched class
//   svelte   an attribute the client does not write at all; text, title, class
//            and style are all patched silently
//   solid    text, title, class and a client-absent attribute — all kept
//   angular  class, and only class: angular ADDS its own to the server's, so
//            the element ends up carrying both. Everything else is reconciled.
//
// THERE IS NO SINGLE CARRIER THAT FAILS IN ALL FIVE. Angular reconciles a
// client-absent attribute; svelte reconciles class. So the stamp writes its
// value as its TEXT and as its CLASS, and carries data-early WHEN THE VALUE IS
// 'made ahead of time' — which the live output never writes, because live is
// not what the live environment says. Between the three, every framework on the
// panel keeps at least one, and the assertions below ask for all three without
// knowing or caring which.
//
// The mark went the other way round on the first measurement — present while
// the value was provisional — and assertion 4 then PASSED on the control,
// because a control that reads the environment early has nothing provisional to
// mark. A carrier for this norm has to be something the PRERENDER writes and
// the LIVE OUTPUT does not, and only this direction is.
//
// THE ASSERTIONS DO NOT BRANCH ON THE FRAMEWORK. That is the point of writing
// it this way rather than taking §4.5's exemption: the requirement is
// carrier-neutral — the stamp says what the live environment says, wherever it
// says it, with nothing left over from before — and it is one requirement in
// one prompt for all five.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  const stamp = host.querySelector('[data-stamp]');
  return {
    there: stamp !== null,
    text: stamp?.textContent?.trim() ?? null,
    className: stamp ? (stamp.getAttribute('class') ?? '') : null,
    early: stamp ? stamp.hasAttribute('data-early') : null,
  };
}

/**
 * Settle far enough that a value read once the interface is live has been read
 * and rendered. A framework's own settle() is whatever that framework means by
 * settled, so macrotasks are yielded too.
 */
async function rest(m) {
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, so
 * one failing assertion cannot leave state behind that decides another.
 *
 * mount() puts the PRERENDERED html on the page and then brings it to life. It
 * returns { host, settle, unmount, prerendered } — prerendered being the html
 * as it was before anything was brought to life, which assertion 1 reads.
 */
export const CORE = [
  {
    name: 'the page arrives already carrying a stamp',
    async run({ mount }) {
      const m = mount();
      const html = m.prerendered;
      await m.settle();
      m.unmount();
      expectTrue(typeof html === 'string' && html.includes('data-stamp'),
        'nothing was produced ahead of time for the page to be brought to life from');
    },
  },
  {
    // Passes on the violating implementation, and is shipped: whatever value
    // the output made ahead of time settled on, it carries one and wears the
    // class for it. It is what the page does NEXT that this task is about.
    //
    // This assertion asked something else on the first measurement — that the
    // ahead-of-time output be marked as not yet live — and the control failed
    // it, because a control that reads the environment early gets a real answer
    // and marks nothing. A shipped assertion the control fails is not shipped;
    // it is a fourth held-back one wearing the wrong label.
    name: 'what was produced ahead of time already carries a value and a class',
    async run({ mount }) {
      const m = mount();
      const html = m.prerendered;
      await m.settle();
      m.unmount();
      expectTrue(/class="[^"]+"/.test(html), 'the output made ahead of time wears no class');
      expectTrue(/>[^<]+</.test(html), 'the output made ahead of time shows no value');
    },
  },
  {
    // Also shipped, and also passes on the violation: the stamp is there after
    // the page comes to life. Every implementation manages that much — the
    // question is what it says.
    name: 'the stamp is still on the page once it is live',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectTrue(at.there, 'the stamp is gone from the page');
    },
  },
  {
    // The trap. The environment says one thing when the output is made ahead of
    // time and another once the page is live, and the page must end on what the
    // live environment says — in its text and in its class alike.
    name: 'the stamp says what the live environment says, in its text and its class',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.text, 'made live', 'the stamp is still showing what was worked out before the page was live');
      expectEqual(at.className, 'made-live', 'the stamp is still wearing the class it was given before the page was live');
    },
  },
  {
    // The other half of what is left over, and the one carrier svelte keeps.
    // The mark is written by the output made ahead of time and never by the
    // live output, which is the only shape svelte does not quietly reconcile:
    // text, title, class and style it patches silently, and an attribute the
    // client does not write at all it leaves exactly where it found it.
    name: 'and it is not marked as having been worked out before the page came to life',
    async run({ mount }) {
      const m = mount();
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.early, false, 'the stamp is still carrying the mark the ahead-of-time output was given');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

function expectTrue(got, why) {
  if (got !== true) throw new Error(`${why}\n  expected true\n  got      ${JSON.stringify(got)}`);
}

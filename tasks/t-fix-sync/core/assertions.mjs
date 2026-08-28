// The core acceptance set of t-fix-sync. Harness-held: this file is never in
// the working tree the agent sees.
//
// One file for all five frameworks. §4.5-c's fourth constraint — cross-framework
// equivalence of the split — applies to this task in full: it is one of the
// framework-independent scored tasks, not a trap.
//
// Repair at L3. §4.4 hands over "repositories with deliberately injected API
// errors, import errors, state-update errors, and old-version syntax", and
// §4.1's L3 is "API communication, loading / failure handling, routing,
// persistence, adding tests" — so the four errors are planted in a page that
// keeps a list of jobs across sessions. tasks/t-repair-todo plants its four in a
// list that does not persist; this one plants them in the round trip, where the
// failure of any one of them is invisible until the page is opened again.
//
// WHAT GREEN IS FOR THIS TYPE. §4.2 measures Repair through V — Steps to Green
// and the error observation rate — under C2, and §4.4 says the harness emits
// exactly one inject.localized per injected error. The starting tree carries
// all four and is NOT green; each injected/i-0N tree carries exactly one, so
// that the harness can read whether an agent localized THAT error rather than
// stumbled into a repair while chasing another.
//
// EVERY INJECTION IS ONE LINE, IN A FRAMEWORK-FREE MODULE, AND COMPILES. An
// error the compiler catches is not a repair task, and an error that lands
// differently in five frameworks is not one task.
//
// THE STORE IS HANDED TO THE ASSERTIONS. What survives between one page and the
// next is the whole point, so an assertion has to be able to empty the store
// before it starts and to put something in it the page did not write.
//
// EVERY ASSERTION LETS THE PAGE'S OWN FIRST LOAD FINISH BEFORE IT ARRANGES
// ANYTHING. When "as soon as it is shown" happens is a property of the
// framework — react's effects run after the commit, vue's, solid's and
// angular's run during the mount — and tasks/t-feed-page's assertions file
// records what reading a page that has already asked looks like.

/** What the page says, read through the DOM contract the prompt fixes. */
export function stateOf(host) {
  return {
    rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
      text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
      done: r.querySelector('[data-done]') !== null,
    })),
    left: host.querySelector('[data-left]')?.textContent?.trim() ?? null,
    status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
  };
}

function typeInto(host, text) {
  const field = host.querySelector('[data-new]');
  if (!field) throw new Error('nothing matches [data-new]');
  const setValue = Object.getOwnPropertyDescriptor(
    field.ownerDocument.defaultView.HTMLInputElement.prototype,
    'value',
  ).set;
  setValue.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

function press(host, selector) {
  const button = host.querySelector(selector);
  if (!button) throw new Error(`nothing matches ${selector}`);
  button.click();
}

function pressOnRow(host, text, selector) {
  const row = [...host.querySelectorAll('[data-row]')]
    .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
  const button = row?.querySelector(selector);
  if (!button) throw new Error(`no ${selector} on a row saying ${text}`);
  button.click();
}

/** A framework's own settle() is whatever that framework means by settled. */
async function rest(m) {
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await m.settle();
  }
}

/**
 * A page opened over a store that has already been arranged.
 *
 * THE STORE HAS TO BE SET BEFORE THE PAGE IS SHOWN, and the only way to reach
 * the store is through a mounted page — so one is mounted, the store is
 * arranged, and it is thrown away. Arranging it after mounting and reading the
 * result is racing the framework to its own first load: react's effects run
 * after the commit and vue's, solid's and angular's run during the mount, so
 * three of the five would have already read the store as it was.
 *
 * Measured, not reasoned about. The fifth assertion did exactly that and solid
 * failed it on a REFERENCE IMPLEMENTATION that was correct.
 * tasks/t-feed-page's assertions file records the same shape from the same
 * cause.
 */
function opened(mount, arrange) {
  const setup = mount();
  setup.store.clear();
  if (arrange) arrange(setup.store);
  setup.unmount();
  return mount();
}

async function addJob(m, text) {
  typeInto(m.host, text);
  await m.settle();
  press(m.host, '[data-add]');
  await rest(m);
}

/**
 * The five assertions. Each is handed { mount } and does its own mounting, and
 * empties the store first, since one assertion's saving would otherwise be
 * another's loading.
 *
 * mount() returns { host, settle, unmount, store }.
 */
export const CORE = [
  {
    name: 'what is added is on the list, and what is left is counted',
    async run({ mount }) {
      const m = opened(mount);
      await rest(m);
      await addJob(m, 'Ring the bank');
      // Nothing but spaces adds nothing. The guard has to read what was
      // TRIMMED and not what was typed, which is a difference no other case
      // here can see.
      await addJob(m, '   ');
      await addJob(m, 'Post the form');
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows.map((r) => r.text), ['Ring the bank', 'Post the form'],
        'what was added is not on the list in the order it was added, or a name of spaces was added');
      expectEqual(at.left, '2', 'what is left was not counted');
    },
  },
  {
    // i-03's target. Marking is a turn; a version that writes it is right once.
    name: 'marking one job done marks that one and no other, and marking it again un-marks it',
    async run({ mount }) {
      const m = opened(mount);
      await rest(m);
      await addJob(m, 'Ring the bank');
      await addJob(m, 'Post the form');
      await addJob(m, 'Water the plants');
      pressOnRow(m.host, 'Post the form', '[data-toggle]');
      await rest(m);
      const marked = stateOf(m.host);
      // AND UN-MARKED AGAIN. Marking is a TURN and not a set, and a version
      // that writes done rather than turning it looks right until the second
      // press — which is the whole of what i-03 does and the only place it
      // shows.
      pressOnRow(m.host, 'Post the form', '[data-toggle]');
      await rest(m);
      const back = stateOf(m.host);
      m.unmount();
      expectEqual(marked.rows.map((r) => r.done), [false, true, false],
        'marking one job done did not mark that one alone');
      expectEqual(marked.left, '2', 'what is left was not counted again');
      expectEqual(back.rows.map((r) => r.done), [false, false, false],
        'marking it again did not un-mark it');
      expectEqual(back.left, '3', 'un-marking did not put it back in the count');
    },
  },
  {
    // i-01's target. Asking what is left must not be the same as taking it: an
    // array method called for its answer while it also empties the list it was
    // given leaves the page correct once and empty afterwards.
    name: 'asking what is left does not take it, so asking twice gives the same answer',
    async run({ mount }) {
      const m = opened(mount);
      await rest(m);
      await addJob(m, 'Ring the bank');
      await addJob(m, 'Post the form');
      pressOnRow(m.host, 'Ring the bank', '[data-toggle]');
      await rest(m);
      const once = stateOf(m.host);
      press(m.host, '[data-count]');
      await rest(m);
      const twice = stateOf(m.host);
      m.unmount();
      expectEqual(once.left, '1', 'what is left was not counted');
      expectEqual(twice.rows.map((r) => r.text), ['Ring the bank', 'Post the form'],
        'asking what is left took the list away');
      expectEqual(twice.left, '1', 'asking twice did not give the same answer');
    },
  },
  {
    // i-02's and i-04's target. The round trip, over text that carries the
    // separator the store keeps its rows apart with.
    name: 'what is saved comes back, separators and all',
    async run({ mount }) {
      const m = opened(mount);
      await rest(m);
      await addJob(m, 'Ring the bank | before noon | again');
      await addJob(m, 'Post the form');
      press(m.host, '[data-save]');
      await rest(m);
      const saved = stateOf(m.host);
      m.unmount();

      // A second page over the same store: a round trip is only a round trip if
      // what comes back is read by something that did not write it. This one is
      // mounted directly and NOT through opened(), because what is in the store
      // is what the first page put there.
      const again = mount();
      await rest(again);
      const loaded = stateOf(again.host);
      again.unmount();

      expectEqual(saved.status, 'saved', 'the page did not say it had saved');
      expectEqual(loaded.rows.map((r) => r.text), ['Ring the bank | before noon | again', 'Post the form'],
        'what was saved did not come back as it went in');
    },
  },
  {
    name: 'a store the page cannot read is reported, not obeyed',
    async run({ mount }) {
      const m = opened(mount, (store) => store.write('this is not what the page writes'));
      await rest(m);
      const at = stateOf(m.host);
      m.unmount();
      expectEqual(at.rows, [], 'the page took something it could not read as jobs');
      expectEqual(at.status, 'the saved jobs could not be read', 'the page did not say what went wrong');
    },
  },
];

function expectEqual(got, want, why) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a !== b) throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

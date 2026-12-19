// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const SETTLES = 3;
async function rest(m) {
    for (let i = 0; i < SETTLES; i++) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        await m.settle();
    }
}
export function stateOf(host) {
    const asked = host.querySelector('[data-asked]');
    const state = host.querySelector('[data-state]');
    return {
        open: host.querySelector('[data-panel]') !== null,
        asked: asked === null ? null : Number(asked.textContent.trim()),
        state: state === null ? null : state.textContent.trim(),
        rows: [...host.querySelectorAll('[data-row]')].map((r) => r.textContent.trim()),
    };
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
function pressKey(host, key) {
    const doc = host.ownerDocument;
    doc.body.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}
export const CORE = [
    {
        name: 'the panel is not there until it is opened, and nothing has been asked for',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            const before = stateOf(m.host);
            expectEqual(before.open, false, 'the panel is showing before anything opened it');
            expectEqual(before.asked, 0, 'the list has been asked for before the panel was opened');
        },
    },
    {
        name: 'opening the panel asks once and the rows arrive',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            press(m.host, '[data-open]');
            await rest(m);
            const after = stateOf(m.host);
            expectEqual(after.open, true, 'the open control did not show the panel');
            expectEqual(after.asked, 1, 'opening the panel did not ask for the list exactly once');
            expectEqual(after.state, 'ready', 'the panel is not showing the answer as arrived');
            expectEqual(after.rows, ['Alpha', 'Bravo', 'Charlie'], 'the rows are not the ones the service answered with');
        },
    },
    {
        name: 'while the panel is open, one press of r asks again',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            press(m.host, '[data-open]');
            await rest(m);
            pressKey(m.host, 'r');
            await rest(m);
            const after = stateOf(m.host);
            expectEqual(after.asked, 2, 'one press of r while the panel was open did not ask exactly once more');
            expectEqual(after.rows, ['Alpha', 'Bravo', 'Charlie'], 'the rows did not survive the reload');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

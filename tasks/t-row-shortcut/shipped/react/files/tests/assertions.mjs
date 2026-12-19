// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    const tally = host.querySelector('[data-tally]');
    return {
        open: host.querySelector('[data-detail]') !== null,
        tally: tally === null ? null : Number(tally.textContent.trim()),
        labels: [...host.querySelectorAll('[data-pick]')].map((b) => b.textContent.trim()),
    };
}
function press(host, selector, index = 0) {
    const buttons = [...host.querySelectorAll(selector)];
    const button = buttons[index];
    if (!button)
        throw new Error(`nothing matches ${selector} at ${index}`);
    button.click();
}
function pressKey(host, key) {
    const doc = host.ownerDocument;
    const view = doc.defaultView;
    doc.body.dispatchEvent(new view.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}
function typeInto(host, selector, text) {
    const field = host.querySelector(selector);
    if (!field)
        throw new Error(`nothing matches ${selector}`);
    const setValue = Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set;
    setValue.call(field, text);
    field.dispatchEvent(new InputEvent('input', { bubbles: true }));
    field.dispatchEvent(new InputEvent('change', { bubbles: true }));
}
async function withApplesAndPears(m) {
    for (const name of ['Apple', 'Pear']) {
        typeInto(m.host, '[data-new]', name);
        await m.settle();
        press(m.host, '[data-add]');
        await m.settle();
    }
}
export const CORE = [
    {
        name: 'the detail is not there until a row is picked, and goes when it is closed',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await withApplesAndPears(m);
            expectEqual(stateOf(m.host).open, false, 'the detail is showing before any row was picked');
            press(m.host, '[data-pick]', 0);
            await m.settle();
            expectEqual(stateOf(m.host).open, true, 'picking a row did not show the detail');
            press(m.host, '[data-close]');
            await m.settle();
            const after = stateOf(m.host).open;
            expectEqual(after, false, 'the close control did not take the detail away');
        },
    },
    {
        name: 'the tally is shown at all times and starts at zero',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const empty = stateOf(m.host);
            await withApplesAndPears(m);
            press(m.host, '[data-pick]', 0);
            await m.settle();
            const open = stateOf(m.host);
            expectEqual(empty.tally, 0, 'the tally does not read zero before anything was pressed');
            expectEqual(open.tally, 0, 'picking a row moved the tally');
        },
    },
    {
        name: 'while a row is picked, one press of + adds exactly one',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await withApplesAndPears(m);
            press(m.host, '[data-pick]', 0);
            await m.settle();
            pressKey(m.host, '+');
            await m.settle();
            const tally = stateOf(m.host).tally;
            expectEqual(tally, 1, 'one press did not add exactly one');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

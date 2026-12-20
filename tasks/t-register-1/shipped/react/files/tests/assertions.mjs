// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    const text = (el, sel) => el.querySelector(sel)?.textContent?.trim() ?? null;
    return {
        names: [...host.querySelectorAll('[data-pupil]')].map((r) => text(r, '[data-pupil-name]')),
        rows: [...host.querySelectorAll('[data-pupil]')].map((r) => [text(r, '[data-pupil-name]'), text(r, '[data-mark]'), text(r, '[data-group]')]),
        count: text(host, '[data-count]'),
        present: text(host, '[data-present-count]'),
        status: text(host, '[data-status]'),
    };
}
function typeName(host, value) {
    const field = host.querySelector('[data-name]');
    if (!field)
        throw new Error('nothing matches [data-name]');
    Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function add(m, name) {
    typeName(m.host, name);
    await m.settle();
    press(m.host, '[data-add]');
    await rest(m);
}
export const CORE = [
    {
        name: 'the register starts empty, with a count of nothing',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            const at = stateOf(m.host);
            expectEqual([at.names, at.count], [[], '0'], 'the register did not start empty with a count of nothing');
        },
    },
    {
        name: 'a pupil added goes at the end and empties the field, and a blank name or one already on the register adds nothing',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            await add(m, 'Ada');
            await add(m, 'Ben');
            const field = m.host.querySelector('[data-name]')?.value ?? null;
            await add(m, '   ');
            await add(m, 'Ada');
            const at = stateOf(m.host);
            expectEqual(field, '', 'adding a pupil did not empty the field');
            expectEqual([at.names, at.count], [['Ada', 'Ben'], '2'], 'the pupils are not listed in the order added, or a blank or repeated name was added');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

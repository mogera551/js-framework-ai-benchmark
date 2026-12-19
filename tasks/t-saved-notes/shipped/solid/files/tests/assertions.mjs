// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return {
        rows: [...host.querySelectorAll('[data-row]')].map((r) => r.querySelector('[data-text]')?.textContent?.trim() ?? null),
        status: host.querySelector('[data-status]')?.textContent?.trim() ?? null,
    };
}
function typeInto(host, text) {
    const field = host.querySelector('[data-new]');
    if (!field)
        throw new Error('nothing matches [data-new]');
    const setValue = Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set;
    setValue.call(field, text);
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
async function addNote(m, text) {
    typeInto(m.host, text);
    await m.settle();
    press(m.host, '[data-add]');
    await rest(m);
}
export const CORE = [
    {
        name: 'the page starts with no notes and nothing to report',
        async run({ mount }) {
            const m = mount();
            m.store.clear();
            await m.settle();
            const at = stateOf(m.host);
            expectEqual(at.rows, [], 'the page did not start with no notes');
            expectEqual(at.status, 'ready', 'the page did not start ready');
        },
    },
    {
        name: 'a note that is written down is on the list, and the field is cleared',
        async run({ mount }) {
            const m = mount();
            m.store.clear();
            await m.settle();
            await addNote(m, 'Ring the bank');
            await addNote(m, 'Post the form');
            const at = stateOf(m.host);
            const field = m.host.querySelector('[data-new]');
            const left = field ? field.value : null;
            expectEqual(at.rows, ['Ring the bank', 'Post the form'], 'the notes are not on the list in the order they were written');
            expectEqual(left, '', 'the field was not cleared after writing a note down');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return [...host.querySelectorAll('[data-row]')].map((r) => ({
        text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
        note: r.querySelector('[data-note]')?.value ?? null,
    }));
}
function writeIn(host, v1, text) {
    const rows = [...host.querySelectorAll('[data-row]')];
    const field = rows[v1]?.querySelector('[data-note]');
    if (!field)
        throw new Error(`no box on row ${v1}`);
    const setValue = Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set;
    setValue.call(field, text);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
function moveUp(host, v1) {
    const rows = [...host.querySelectorAll('[data-row]')];
    const button = rows[v1]?.querySelector('[data-up]');
    if (!button)
        throw new Error(`no way to move row ${v1} up`);
    button.click();
}
function canMoveUp(host, v1) {
    const rows = [...host.querySelectorAll('[data-row]')];
    const button = rows[v1]?.querySelector('[data-up]');
    if (!button)
        throw new Error(`no way to move row ${v1} up`);
    return !button.hasAttribute('disabled');
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
export const CORE = [
    {
        name: 'the three rows are listed, each with an empty box',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const at = stateOf(m.host);
            expectEqual(at, [
                { text: 'Kestrel', note: '' },
                { text: 'Heron', note: '' },
                { text: 'Wren', note: '' },
            ], 'the page did not start as three rows with three empty boxes');
        },
    },
    {
        name: 'what is written in a box stays in it',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            writeIn(m.host, 1, 'nest');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.map((r) => r.note), ['', 'nest', ''], 'writing in one box did not leave it there, or reached another');
        },
    },
    {
        name: 'Move up swaps a row with the one above it, and the first row cannot move up',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const firstFixed = !canMoveUp(m.host, 0);
            moveUp(m.host, 1);
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(firstFixed, true, 'the first row offers to move above itself');
            expectEqual(at.map((r) => r.text), ['Heron', 'Kestrel', 'Wren'], 'Move up did not swap the row with the one above it');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

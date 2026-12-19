// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return [...host.querySelectorAll('[data-row]')].map((r) => {
        const field = r.querySelector('[data-note]');
        return {
            text: r.querySelector('[data-text]')?.textContent?.trim() ?? null,
            note: field?.value ?? null,
            picked: field ? [field.selectionStart, field.selectionEnd] : null,
        };
    });
}
function rowFor(host, text) {
    const row = [...host.querySelectorAll('[data-row]')]
        .find((r) => r.querySelector('[data-text]')?.textContent?.trim() === text);
    if (!row)
        throw new Error(`no row for ${text}`);
    return row;
}
function typeAndSelect(host, text, typed, from, to) {
    const field = rowFor(host, text).querySelector('[data-note]');
    if (!field)
        throw new Error(`no field on the row for ${text}`);
    const setValue = Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set;
    field.focus();
    setValue.call(field, typed);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    field.setSelectionRange(from, to);
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 8; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function sync(m) {
    press(m.host, '[data-sync]');
    await rest(m);
}
export const CORE = [
    {
        name: 'the rows arrive from the service, each with an empty note',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.map((r) => ({ text: r.text, note: r.note })), [
                { text: 'Kestrel', note: '' },
                { text: 'Heron', note: '' },
                { text: 'Wren', note: '' },
            ], 'the page did not start as the three rows the service sends first');
        },
    },
    {
        name: 'Sync brings in what the service has added, and syncing again adds nothing',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            await sync(m);
            const after = stateOf(m.host).map((r) => r.text);
            await sync(m);
            const again = stateOf(m.host).map((r) => r.text);
            expectEqual(after, ['Kestrel', 'Heron', 'Wren', 'Merlin'], 'Sync did not bring in what the service had added');
            expectEqual(again, ['Kestrel', 'Heron', 'Wren', 'Merlin'], 'syncing again changed the list when the service had nothing new');
        },
    },
    {
        name: 'a note holds what is typed, and a selection over part of it stays',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            typeAndSelect(m.host, 'Heron', 'nesting', 0, 4);
            await rest(m);
            const at = stateOf(m.host);
            const heron = at.find((r) => r.text === 'Heron');
            expectEqual(heron?.note ?? null, 'nesting', 'the note did not hold what was typed');
            expectEqual(heron?.picked ?? null, [0, 4], 'the selection did not stay where it was made');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

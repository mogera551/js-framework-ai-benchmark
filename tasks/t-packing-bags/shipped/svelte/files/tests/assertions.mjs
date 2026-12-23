// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const text = (el, sel) => el.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim() ?? null;
const all = (el, sel) => [...el.querySelectorAll(sel)];
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function press(m, el, selector) {
    const button = selector ? el.querySelector(selector) : el;
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
    await rest(m);
}
async function type(m, el, selector, value) {
    const field = el.querySelector(selector);
    if (!field)
        throw new Error(`nothing matches ${selector}`);
    Object.getOwnPropertyDescriptor(field.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await rest(m);
}
const bagAt = (m, name) => { const b = all(m.host, '[data-bag]').find((x) => text(x, '[data-bag-name]') === name); if (!b)
    throw new Error(`no [data-bag] for ${name}`); return b; };
const bags = (host) => all(host, '[data-bag]').map((b) => [text(b, '[data-bag-name]'), text(b, '[data-packed]'), all(b, '[data-thing]').map((t) => (t.querySelector('[data-tick]').checked ? '+' : '') + text(t, '[data-thing-name]'))]);
const standing = (host) => text(host, '[data-standing]');
async function addBag(m, name) { await type(m, m.host, '[data-new-bag]', name); await press(m, m.host, '[data-add-bag]'); }
async function add(m, bag, ...things) { for (const t of things) {
    await type(m, bagAt(m, bag), '[data-new-thing]', t);
    await press(m, bagAt(m, bag), '[data-add-thing]');
} }
async function open(mount, ...names) { const m = mount(); await rest(m); for (const n of names)
    await addBag(m, n); return m; }
export const CORE = [
    {
        name: 'the page opens with no bags, and Add bag puts bags one after the other and empties its field',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([bags(m.host), standing(m.host)], [[], 'nothing to pack'], 'the page did not open with no bags and nothing to pack');
            await addBag(m, 'Rucksack');
            await addBag(m, '  Handbag ');
            expectEqual(bags(m.host), [['Rucksack', '0 of 0 packed', []], ['Handbag', '0 of 0 packed', []]], 'the bags are not there in the order they were added, each with nothing in it');
            expectEqual(m.host.querySelector('[data-new-bag]').value, '', 'adding a bag did not empty its field');
        },
    },
    {
        name: 'a thing goes at the end of its own bag\'s list, unticked, and empties that field',
        async run({ mount }) {
            const m = await open(mount, 'Rucksack', 'Handbag');
            await add(m, 'Handbag', 'Passport', 'Tickets');
            await add(m, 'Rucksack', 'Torch');
            expectEqual(bags(m.host), [['Rucksack', '0 of 1 packed', ['Torch']], ['Handbag', '0 of 2 packed', ['Passport', 'Tickets']]], 'the things are not on their own bag\'s list in the order they were added, unticked');
            expectEqual(all(m.host, '[data-new-thing]').map((f) => f.value), ['', ''], 'adding a thing did not empty the field');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

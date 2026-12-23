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
const contacts = (host) => all(host, '[data-contact]').map((c) => (c.querySelector('[data-edit-name]')
    ? ['editing', c.querySelector('[data-edit-name]').value, c.querySelector('[data-edit-phone]')?.value ?? null]
    : [text(c, '[data-name]'), text(c, '[data-phone]')]));
const at = (m, name) => { const c = all(m.host, '[data-contact]').find((x) => text(x, '[data-name]') === name); if (!c)
    throw new Error(`no [data-contact] showing ${name}`); return c; };
const said = (host) => text(host, '[data-said]') ?? '';
const edit = (m, name) => press(m, at(m, name), '[data-edit]');
async function add(m, name, phone) { await type(m, m.host, '[data-new-name]', name); await type(m, m.host, '[data-new-phone]', phone); await press(m, m.host, '[data-add]'); }
async function open(mount) { const m = mount(); await rest(m); return m; }
const OPENED = [['Bogdan', '555 0177'], ['Mira', '555 0142'], ['Selma', '555 0110']];
export const CORE = [
    {
        name: 'the page lists by name, adds and removes as it did',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual(contacts(m.host), OPENED, 'the contacts are not listed by name');
            await add(m, ' lena ', '555 0123');
            expectEqual(contacts(m.host), [OPENED[0], ['lena', '555 0123'], OPENED[1], OPENED[2]], 'a contact that is added does not stand where its name belongs');
            expectEqual(['[data-new-name]', '[data-new-phone]'].map((s) => m.host.querySelector(s).value), ['', ''], 'adding a contact did not empty the fields');
            await add(m, '  ', '555 0199');
            expectEqual(contacts(m.host).length, 4, 'a contact with a blank name was added');
            await press(m, at(m, 'Mira'), '[data-remove]');
            expectEqual(contacts(m.host), [OPENED[0], ['lena', '555 0123'], OPENED[2]], 'removing a contact did not take that one alone off');
        },
    },
    {
        name: 'Edit puts fields with the name and number in their place, and Save and Cancel for Edit and Remove',
        async run({ mount }) {
            const m = await open(mount);
            await edit(m, 'Mira');
            expectEqual(contacts(m.host), [OPENED[0], ['editing', 'Mira', '555 0142'], OPENED[2]], 'the contact is not in its place with its name and number in fields');
            const c = all(m.host, '[data-contact]')[1];
            expectEqual(['[data-save]', '[data-cancel]', '[data-name]', '[data-phone]', '[data-edit]', '[data-remove]'].map((s) => c.querySelector(s) !== null), [true, true, false, false, false, false], 'the contact being edited does not have Save and Cancel in the place of what was there');
            expectEqual(said(m.host), '', 'the page said something of an edit that has just begun');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

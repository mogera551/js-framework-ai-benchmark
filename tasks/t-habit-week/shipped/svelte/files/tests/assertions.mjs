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
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const habitAt = (m, name) => { const h = all(m.host, '[data-habit]').find((x) => text(x, '[data-habit-name]') === name); if (!h)
    throw new Error(`no [data-habit] for ${name}`); return h; };
const habits = (host) => all(host, '[data-habit]').map((h) => [text(h, '[data-habit-name]'), all(h, '[data-day]').flatMap((d, i) => (d.checked ? [WEEK[i]] : [])).join(' '), text(h, '[data-done]'), text(h, '[data-run]')]);
const said = (host) => text(host, '[data-said]');
async function add(m, ...names) { for (const n of names) {
    await type(m, m.host, '[data-new-habit]', n);
    await press(m, m.host, '[data-add]');
} }
async function tick(m, name, ...days) { for (const d of days)
    await press(m, all(habitAt(m, name), '[data-day]')[WEEK.indexOf(d)]); }
async function open(mount, opts = { storeHolds: null }) { const m = mount(opts); await rest(m); return m; }
export const CORE = [
    {
        name: 'the page opens with no habits, and Add puts one at the end with no day done and empties the field',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual([habits(m.host), said(m.host)], [[], ''], 'the page did not open with no habits and nothing said over an empty store');
            await add(m, 'Walk', 'Read');
            expectEqual(habits(m.host), [['Walk', '', '0 of 7', '0'], ['Read', '', '0 of 7', '0']], 'the habits are not listed in the order they were added with no day done');
            expectEqual(m.host.querySelector('[data-new-habit]').value, '', 'adding a habit did not empty the field');
            expectEqual(all(habitAt(m, 'Walk'), '[data-day]').length, 7, 'a habit has not one checkbox for each day of the week');
            await add(m, '   ');
            expectEqual(habits(m.host).length, 2, 'a habit with a blank name was added');
        },
    },
    {
        name: 'ticking a day counts it for that habit alone, and unticking it takes it back',
        async run({ mount }) {
            const m = await open(mount);
            await add(m, 'Walk', 'Read');
            await tick(m, 'Read', 'Tue', 'Sun');
            expectEqual(habits(m.host), [['Walk', '', '0 of 7', '0'], ['Read', 'Tue Sun', '2 of 7', '1']], 'ticking a day did not count for that habit alone');
            await tick(m, 'Read', 'Tue');
            expectEqual(habits(m.host)[1], ['Read', 'Sun', '1 of 7', '1'], 'unticking a day did not take it back');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

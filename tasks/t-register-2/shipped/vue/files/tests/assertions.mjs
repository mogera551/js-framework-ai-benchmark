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
function pressOnPupil(host, name, selector) {
    const row = [...host.querySelectorAll('[data-pupil]')].find((r) => r.querySelector('[data-pupil-name]')?.textContent?.trim() === name);
    const button = row?.querySelector(selector);
    if (!button)
        throw new Error(`no ${selector} on the row of ${name}`);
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
async function on(m, name, selector) { pressOnPupil(m.host, name, selector); await rest(m); }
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
        name: 'a new pupil is absent, Present marks them and the present count follows, and pressing again marks them absent',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            await add(m, 'Ada');
            await add(m, 'Ben');
            const fresh = stateOf(m.host);
            await on(m, 'Ben', '[data-present]');
            const marked = stateOf(m.host);
            await on(m, 'Ben', '[data-present]');
            const again = stateOf(m.host);
            expectEqual([fresh.rows.map((r) => r[1]), fresh.present], [['absent', 'absent'], '0'], 'a new pupil is not absent, or the present count is not nothing');
            expectEqual([marked.rows.map((r) => r[1]), marked.present], [['absent', 'present'], '1'], 'Present did not mark that pupil alone, or the present count did not follow');
            expectEqual([again.rows.map((r) => r[1]), again.present], [['absent', 'absent'], '0'], 'pressing Present again did not mark the pupil absent');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

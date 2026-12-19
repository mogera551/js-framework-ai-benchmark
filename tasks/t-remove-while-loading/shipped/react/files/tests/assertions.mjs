// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
const SETTLES = 8;
const STEP = 15;
async function rest(m) {
    for (let i = 0; i < SETTLES; i++) {
        await new Promise((resolve) => setTimeout(resolve, STEP));
        await m.settle();
    }
}
export function stateOf(host) {
    const detail = host.querySelector('[data-detail]');
    const state = host.querySelector('[data-state]');
    return {
        rows: [...host.querySelectorAll('[data-row]')].map((r) => r.getAttribute('data-row-id')),
        detail: detail === null ? null : detail.textContent.trim(),
        state: state === null ? null : state.textContent.trim(),
    };
}
function clickWithId(host, attribute, id) {
    const button = [...host.querySelectorAll(`[${attribute}]`)].find((b) => b.getAttribute(`${attribute}-id`) === id);
    if (!button)
        throw new Error(`no [${attribute}] for ${id}`);
    button.click();
}
const select = (host, id) => clickWithId(host, 'data-select', id);
const remove = (host, id) => clickWithId(host, 'data-remove', id);
export const CORE = [
    {
        name: 'the rows are shown, and selecting one shows its detail',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            const start = stateOf(m.host);
            select(m.host, 'b');
            await rest(m);
            const after = stateOf(m.host);
            expectEqual(start.rows, ['a', 'b', 'c'], 'the three rows are not shown');
            expectEqual(start.detail, '', 'the panel is showing a detail before a row was selected');
            expectEqual(after.detail, 'Detail of B', 'the panel is not showing the selected row’s detail');
            expectEqual(after.state, 'ready', 'the panel does not say the answer has arrived');
        },
    },
    {
        name: 'removing a row takes it off the list and leaves the others',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            remove(m.host, 'b');
            await rest(m);
            const after = stateOf(m.host);
            expectEqual(after.rows, ['a', 'c'], 'removing one row did not leave the other two');
        },
    },
    {
        name: 'removing a row that is not the selected one leaves the panel alone',
        async run({ mount }) {
            const m = mount();
            await rest(m);
            select(m.host, 'b');
            await rest(m);
            remove(m.host, 'c');
            await rest(m);
            const after = stateOf(m.host);
            expectEqual(after.rows, ['a', 'b'], 'the wrong row was removed');
            expectEqual(after.detail, 'Detail of B', 'removing another row took the panel’s detail with it');
            expectEqual(after.state, 'ready', 'removing another row moved the panel’s state');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

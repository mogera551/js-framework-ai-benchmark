// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return {
        rows: [...host.querySelectorAll('[data-row]')].map((r) => ({
            label: r.querySelector('[data-label]')?.textContent?.trim() ?? null,
            count: Number(r.querySelector('[data-count]')?.textContent?.trim() ?? 'NaN'),
        })),
        total: Number(host.querySelector('[data-total]')?.textContent?.trim() ?? 'NaN'),
    };
}
async function bump(m, label, times = 1) {
    for (let i = 0; i < times; i++) {
        const row = [...m.host.querySelectorAll('[data-row]')]
            .find((r) => r.querySelector('[data-label]')?.textContent?.trim() === label);
        const button = row?.querySelector('[data-bump]');
        if (!button)
            throw new Error(`no counter for ${label}`);
        button.click();
        await rest(m);
    }
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
export const CORE = [
    {
        name: 'the board starts with every tally at nothing, and a total of nothing',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            const at = stateOf(m.host);
            expectEqual(at.rows, [
                { label: 'Apples', count: 0 },
                { label: 'Pears', count: 0 },
            ], 'the board did not start as two tallies at nothing');
            expectEqual(at.total, 0, 'the total did not start at nothing');
        },
    },
    {
        name: 'counting one tally raises that one and leaves the other alone',
        async run({ mount }) {
            const m = mount();
            await m.settle();
            await bump(m, 'Apples');
            const at = stateOf(m.host);
            expectEqual(at.rows, [
                { label: 'Apples', count: 1 },
                { label: 'Pears', count: 0 },
            ], 'counting one tally did not raise exactly that one');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

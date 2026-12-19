// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    return {
        state: host.querySelector('[data-state]')?.textContent?.trim() ?? null,
        problem: host.querySelector('[data-problem]')?.textContent?.trim() ?? null,
        posts: [...host.querySelectorAll('[data-post]')]
            .map((p) => p.querySelector('[data-title]')?.textContent?.trim() ?? null),
    };
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 5; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
export const CORE = [
    {
        name: 'what comes back is on the page in the order it came, and the page says it is ready',
        async run({ mount }) {
            const m = mount();
            m.transport.reset();
            await rest(m);
            m.transport.answerWith([
                { id: '1', title: 'The first post' },
                { id: '2', title: 'The second post' },
                { id: '3', title: 'The third post' },
            ]);
            press(m.host, '[data-again]');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.posts, ['The first post', 'The second post', 'The third post'], 'what came back is not on the page in the order it came');
            expectEqual(at.state, 'ready', 'the page did not say it was ready');
            expectEqual(at.problem, '', 'the page reported a problem it did not have');
        },
    },
    {
        name: 'a failure is reported, and the page is not left saying it is loading',
        async run({ mount }) {
            const m = mount();
            m.transport.reset();
            await rest(m);
            m.transport.failWith('the feed could not be reached');
            press(m.host, '[data-again]');
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.state, 'failed', 'the page did not say it had failed');
            expectEqual(at.problem, 'the feed could not be reached', 'the page did not say what went wrong');
            expectEqual(at.posts, [], 'the page showed posts after a failure');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

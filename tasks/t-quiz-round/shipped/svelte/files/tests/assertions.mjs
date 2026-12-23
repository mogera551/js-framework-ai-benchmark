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
const asking = (host) => [text(host, '[data-place]'), text(host, '[data-question]'), all(host, '[data-choice]').map((c) => c.textContent.trim())];
const verdict = (host) => text(host, '[data-verdict]');
const has = (host, sel) => host.querySelector(sel) !== null;
async function answer(m, choice) {
    const b = all(m.host, '[data-choice]').find((c) => c.textContent.trim() === choice);
    if (!b)
        throw new Error(`no [data-choice] for ${choice}`);
    await press(m, b);
}
const next = (m) => press(m, m.host, '[data-next]');
async function open(mount) { const m = mount(); await rest(m); return m; }
const FIRST = ['Question 1 of 4', 'Which planet is nearest the sun?', ['Venus', 'Mercury', 'Mars']];
const SECOND = ['Question 2 of 4', 'How many sides has a hexagon?', ['Six', 'Seven', 'Eight']];
export const CORE = [
    {
        name: 'the page opens on the first question with its choices, nothing said and no Next',
        async run({ mount }) {
            const m = await open(mount);
            expectEqual(asking(m.host), FIRST, 'the page did not open on the first question with its choices in order');
            expectEqual([verdict(m.host), has(m.host, '[data-next]'), has(m.host, '[data-score]'), has(m.host, '[data-again]')], ['', false, false, false], 'something is said, or Next or the result is there, before the question is answered');
        },
    },
    {
        name: 'a right answer is said to be right, and Next brings the next question unanswered',
        async run({ mount }) {
            const m = await open(mount);
            await answer(m, 'Mercury');
            expectEqual([verdict(m.host), has(m.host, '[data-next]')], ['Right', true], 'a right answer is not said to be right with Next beside it');
            expectEqual(asking(m.host), FIRST, 'answering the question took it off the page');
            await next(m);
            expectEqual(asking(m.host), SECOND, 'Next did not bring the second question');
            expectEqual([verdict(m.host), has(m.host, '[data-next]')], ['', false], 'the second question did not come unanswered');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

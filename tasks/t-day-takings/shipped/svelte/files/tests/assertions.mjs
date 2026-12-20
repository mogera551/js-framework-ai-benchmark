// The tests that ship with this repository. Passing them is not the same as being
// finished: the task statement is the specification.
export function stateOf(host) {
    const text = (el, sel) => el.querySelector(sel)?.textContent?.trim() ?? null;
    return {
        sales: [...host.querySelectorAll('[data-sale]')].map((r) => [text(r, '[data-sale-item]'), text(r, '[data-sale-dept]'), text(r, '[data-sale-qty]'), text(r, '[data-sale-total]')]),
        departments: [...host.querySelectorAll('[data-dept-row]')].map((r) => [text(r, '[data-dept-name]'), text(r, '[data-dept-items]'), text(r, '[data-dept-takings]'), text(r, '[data-dept-share]')]),
        takings: text(host, '[data-takings]'),
        leader: text(host, '[data-leader]'),
        closed: [...host.querySelectorAll('[data-closed]')].map((r) => [text(r, '[data-closed-day]'), text(r, '[data-closed-takings]'), text(r, '[data-closed-leader]')]),
        status: text(host, '[data-status]'),
    };
}
function setField(host, selector, value) {
    const field = host.querySelector(selector);
    if (!field)
        throw new Error(`nothing matches ${selector}`);
    const win = field.ownerDocument.defaultView;
    const proto = field.tagName === 'SELECT' ? win.HTMLSelectElement.prototype : field.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
function chooseDept(host, dept) {
    const radio = [...host.querySelectorAll('[data-dept]')].find((r) => r.value === dept);
    if (!radio)
        throw new Error(`no [data-dept] radio button for ${dept}`);
    radio.click();
}
const chosenDept = (host) => [...host.querySelectorAll('[data-dept]')].find((r) => r.checked)?.value ?? null;
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function ring(m, dept, item, qty, price) {
    chooseDept(m.host, dept);
    await m.settle();
    setField(m.host, '[data-item]', item);
    await m.settle();
    setField(m.host, '[data-qty]', qty);
    await m.settle();
    setField(m.host, '[data-price]', price);
    await m.settle();
    press(m.host, '[data-ring]');
    await rest(m);
}
const ZERO = [['Bakery', '0', '0', '0%'], ['Dairy', '0', '0', '0%'], ['Produce', '0', '0', '0%']];
export const CORE = [
    {
        name: 'the page opens with no sales, every figure at nothing and no closed days',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            const at = stateOf(m.host);
            expectEqual(at.sales, [], 'the page did not open with no sales');
            expectEqual(at.departments, ZERO, 'the departments did not open in order with every figure at nothing');
            expectEqual(at.takings, '0', "the day's takings did not open at nothing");
            expectEqual(at.leader, '', 'a department leads a day that has taken nothing');
            expectEqual(at.closed, [], 'the page opened with closed days over an empty store');
            expectEqual(at.status, '', 'the page said something over an empty store');
        },
    },
    {
        name: 'a sale that is rung up is listed with its line total, the fields emptied and the department kept',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            await ring(m, 'Dairy', 'Milk', '3', '2');
            const fields = ['[data-item]', '[data-qty]', '[data-price]'].map((s) => m.host.querySelector(s)?.value ?? null);
            const chosen = chosenDept(m.host);
            await ring(m, 'Bakery', 'Loaf', '1', '4');
            const at = stateOf(m.host);
            expectEqual(fields, ['', '', ''], 'ringing up a sale did not empty the name, quantity and price fields');
            expectEqual(chosen, 'Dairy', 'ringing up a sale did not keep the department chosen');
            expectEqual(at.sales, [['Milk', 'Dairy', '3', '6'], ['Loaf', 'Bakery', '1', '4']], 'the sales are not listed in order with their line totals');
        },
    },
    {
        name: 'each department adds up its own sales, and the day adds up every department',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            await ring(m, 'Dairy', 'Milk', '3', '2');
            await ring(m, 'Bakery', 'Loaf', '1', '4');
            await ring(m, 'Dairy', 'Cheese', '2', '5');
            await ring(m, 'Produce', 'Pear', '4', '1');
            const at = stateOf(m.host);
            expectEqual(at.departments.map((d) => d.slice(0, 3)), [['Bakery', '1', '4'], ['Dairy', '5', '16'], ['Produce', '4', '4']], "a department's items or takings are not its own sales added up");
            expectEqual(at.takings, '24', "the day's takings are not every department's added up");
            expectEqual(at.leader, 'Dairy', 'the department with the most takings does not lead');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

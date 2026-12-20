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
function setField(field, value) {
    const win = field.ownerDocument.defaultView;
    const proto = field.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
function fieldAt(host, selector) {
    const field = host.querySelector(selector);
    if (!field)
        throw new Error(`nothing matches ${selector}`);
    return field;
}
function chooseDept(host, dept) {
    const radio = [...host.querySelectorAll('[data-dept]')].find((r) => r.value === dept);
    if (!radio)
        throw new Error(`no [data-dept] radio button for ${dept}`);
    radio.click();
}
function press(host, selector) {
    const button = host.querySelector(selector);
    if (!button)
        throw new Error(`nothing matches ${selector}`);
    button.click();
}
const deptRow = (host, dept) => {
    const row = [...host.querySelectorAll('[data-dept-row]')].find((r) => r.querySelector('[data-dept-name]')?.textContent?.trim() === dept);
    if (!row)
        throw new Error(`no [data-dept-row] for ${dept}`);
    return row;
};
async function rest(m) {
    for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await m.settle();
    }
}
async function ring(m, dept, item, qty, price) {
    chooseDept(m.host, dept);
    await m.settle();
    setField(fieldAt(m.host, '[data-item]'), item);
    await m.settle();
    setField(fieldAt(m.host, '[data-qty]'), qty);
    await m.settle();
    setField(fieldAt(m.host, '[data-price]'), price);
    await m.settle();
    press(m.host, '[data-ring]');
    await rest(m);
}
async function discount(m, dept, value) {
    const row = deptRow(m.host, dept);
    const field = row.querySelector('[data-dept-discount]');
    const apply = row.querySelector('[data-dept-apply]');
    if (!field || !apply)
        throw new Error(`the ${dept} row has no [data-dept-discount] field and [data-dept-apply] button`);
    setField(field, value);
    await m.settle();
    const now = deptRow(m.host, dept).querySelector('[data-dept-apply]');
    (now ?? apply).click();
    await rest(m);
}
export const CORE = [
    {
        name: 'with no discount set the page adds up as it did: line totals, departments and the day',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            await ring(m, 'Dairy', 'Milk', '3', '2');
            await ring(m, 'Bakery', 'Loaf', '1', '4');
            await ring(m, 'Dairy', 'Cheese', '2', '5');
            await ring(m, 'Produce', 'Pear', '4', '1');
            const at = stateOf(m.host);
            expectEqual(at.sales.map((s) => s[3]), ['6', '4', '10', '4'], 'the line totals are not the quantity times the price');
            expectEqual(at.departments, [['Bakery', '1', '4', '17%'], ['Dairy', '5', '16', '67%'], ['Produce', '4', '4', '17%']], "the departments do not add up their sales as they did");
            expectEqual([at.takings, at.leader], ['24', 'Dairy'], "the day's takings and leader are not what they were");
        },
    },
    {
        name: 'a discount takes its percentage off each sale of its department, a half rounded up, and every figure follows',
        async run({ mount }) {
            const m = mount({ storeHolds: null });
            await rest(m);
            await ring(m, 'Dairy', 'Milk', '3', '2');
            await ring(m, 'Dairy', 'Cheese', '1', '5');
            await ring(m, 'Bakery', 'Loaf', '1', '4');
            await ring(m, 'Produce', 'Pear', '2', '3');
            await discount(m, 'Dairy', '25');
            const quarter = stateOf(m.host);
            await discount(m, 'Dairy', '50');
            const half = stateOf(m.host);
            expectEqual(quarter.sales.map((s) => s[3]), ['5', '4', '4', '6'], '25% off 6 and 5 is not 5 (4.5 rounded up) and 4 (3.75), or another department moved');
            expectEqual(quarter.departments, [['Bakery', '1', '4', '21%'], ['Dairy', '4', '9', '47%'], ['Produce', '2', '6', '32%']], "the departments did not follow the Dairy discount");
            expectEqual([quarter.takings, quarter.leader], ['19', 'Dairy'], "the day's takings and leader did not follow the discount");
            expectEqual(half.sales.map((s) => s[3]), ['3', '3', '4', '6'], '50% off 6 and 5 is not 3 and 3 (2.5 rounded up)');
            expectEqual([half.departments[1][2], half.takings, half.leader], ['6', '16', 'Dairy'], 'at 50% Dairy is not 6 and level with Produce, led by the earlier');
        },
    }
];
function expectEqual(got, want, why) {
    const a = JSON.stringify(got);
    const b = JSON.stringify(want);
    if (a !== b)
        throw new Error(`${why}\n  expected ${b}\n  got      ${a}`);
}

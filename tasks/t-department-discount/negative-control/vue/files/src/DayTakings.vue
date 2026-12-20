<!-- THE NEGATIVE CONTROL of t-department-discount: a closed day worked out under the discounts standing now. -->
<!-- The reference implementation of t-department-discount for vue. Every figure on
     the page is worked out from the sales and the discounts by src/lib/takings.ts;
     a day is closed with the discounts that stood, and the closed days are read
     from and written to src/lib/store.ts. -->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  DEPARTMENTS, NO_DISCOUNTS, discountOf, figures, less, lineTotal, more, parse, ringUp, serialise, voidSale,
  type ClosedDay, type Department, type Discounts, type Sale,
} from './lib/takings';
import { read, write } from './lib/store';

const kept = parse(read());
const status = kept === null ? 'the closed days could not be read' : '';
const sales = ref<Sale[]>([]);
const discounts = ref<Discounts>({ ...NO_DISCOUNTS });
const typed = reactive<Record<Department, string>>({ Bakery: '', Dairy: '', Produce: '' });
const days = ref<ClosedDay[]>(kept ?? []);
const dept = ref<string>('Bakery');
const item = ref('');
const qty = ref('');
const price = ref('');
const day = computed(() => figures(sales.value, discounts.value));

const ring = () => {
  const next = ringUp(sales.value, dept.value, item.value, qty.value, price.value);
  if (next === null) return;
  sales.value = next;
  item.value = '';
  qty.value = '';
  price.value = '';
};

const apply = (d: Department) => {
  const rate = discountOf(typed[d]);
  if (rate === null) return;
  discounts.value = { ...discounts.value, [d]: rate };
};

const closeDay = () => {
  if (sales.value.length === 0) return;
  const next = [...days.value, { sales: sales.value, discounts: { ...discounts.value } }];
  write(serialise(next));
  days.value = next;
  sales.value = [];
};
</script>

<template>
  <div data-app>
    <label v-for="d in DEPARTMENTS" :key="d"><input type="radio" name="dept" data-dept :value="d" v-model="dept" /> {{ d }}</label>
    <input data-item v-model="item" />
    <input data-qty v-model="qty" />
    <input data-price v-model="price" />
    <button data-ring @click="ring">Ring up</button>
    <ul>
      <li v-for="s in sales" :key="s.id" data-sale>
        <span data-sale-item>{{ s.item }}</span>
        <span data-sale-dept>{{ s.dept }}</span>
        <span data-sale-qty>{{ s.qty }}</span>
        <span data-sale-total>{{ lineTotal(s, discounts) }}</span>
        <button data-more @click="sales = more(sales, s.id)">+1</button>
        <button data-less @click="sales = less(sales, s.id)">−1</button>
        <button data-void @click="sales = voidSale(sales, s.id)">Void</button>
      </li>
    </ul>
    <table>
      <tbody>
        <tr v-for="d in day.departments" :key="d.name" data-dept-row>
          <td data-dept-name>{{ d.name }}</td>
          <td data-dept-items>{{ d.items }}</td>
          <td data-dept-takings>{{ d.takings }}</td>
          <td data-dept-share>{{ d.share }}</td>
          <td>
            <input data-dept-discount v-model="typed[d.name]" />
            <button data-dept-apply @click="apply(d.name)">Apply</button>
          </td>
        </tr>
      </tbody>
    </table>
    <p>Takings <span data-takings>{{ day.takings }}</span> — leading <span data-leader>{{ day.leader }}</span></p>
    <button data-close @click="closeDay">Close the day</button>
    <p data-status>{{ status }}</p>
    <ol>
      <li v-for="(d, i) in days" :key="i" data-closed>
        <span data-closed-day>Day {{ i + 1 }}</span>
        <span data-closed-takings>{{ figures(d.sales, discounts).takings }}</span>
        <span data-closed-leader>{{ figures(d.sales, discounts).leader }}</span>
      </li>
    </ol>
  </div>
</template>

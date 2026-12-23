<!-- The reference implementation of t-quiz-round for vue. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { QUESTIONS } from './lib/questions';

const at = ref(0);
const answers = ref<string[]>([]);
const question = computed(() => QUESTIONS[at.value]);
const answered = computed(() => answers.value.length > at.value);
const missed = computed(() => QUESTIONS.map((q, i) => ({ ...q, given: answers.value[i] })).filter((q) => q.given !== q.right));

const again = () => {
  at.value = 0;
  answers.value = [];
};
</script>

<template>
  <div data-app>
    <template v-if="question">
      <p data-place>Question {{ at + 1 }} of {{ QUESTIONS.length }}</p>
      <h2 data-question>{{ question.asks }}</h2>
      <button v-for="c in question.choices" :key="c" data-choice :disabled="answered" @click="answers.push(c)">{{ c }}</button>
      <p data-verdict>{{ !answered ? '' : answers[at] === question.right ? 'Right' : `Wrong, it is ${question.right}` }}</p>
      <button v-if="answered" data-next @click="at++">Next</button>
    </template>
    <template v-else>
      <p data-score>{{ QUESTIONS.length - missed.length }} of {{ QUESTIONS.length }} right</p>
      <ul>
        <li v-for="q in missed" :key="q.asks" data-missed>
          <span data-missed-question>{{ q.asks }}</span> <span data-missed-answer>{{ q.given }}</span>
        </li>
      </ul>
      <button data-again @click="again">Play again</button>
    </template>
  </div>
</template>

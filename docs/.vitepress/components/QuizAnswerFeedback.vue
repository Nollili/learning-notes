<script setup>
import { computed } from 'vue'
import { feedbackParts } from '../lib/quiz-session.mjs'
const props = defineProps({
  options: { type: Array, required: true }, selected: { type: Array, required: true },
  code: Boolean, submitted: { type: Boolean, default: true }
})
const parts = computed(() => feedbackParts(props.options, props.selected))
const missed = computed(() => parts.value.correct.some(option => !props.selected.includes(option.id)))
</script>

<template>
  <div class="quiz-focused-feedback">
    <section v-if="submitted && parts.wrong.length" class="quiz-explanation-panel quiz-explanation-wrong">
      <h3>Why your selection was wrong</h3>
      <div v-for="option in parts.wrong" :key="option.id" class="quiz-explanation-item">
        <p class="quiz-explanation-label">{{ option.label }} · Your selection</p>
        <p :class="{ 'quiz-output': code }">{{ option.text }}</p>
        <p>{{ option.explanation }}</p>
      </div>
    </section>
    <p v-else-if="submitted && missed" class="quiz-notice">Your selected options were correct, but the answer was incomplete. See the correct options you missed below.</p>
    <section class="quiz-explanation-panel quiz-explanation-correct">
      <h3>{{ parts.correct.length === 1 ? 'Why the correct answer is right' : 'Why the correct options are right' }}</h3>
      <div v-for="option in parts.correct" :key="option.id" class="quiz-explanation-item">
        <p class="quiz-explanation-label">{{ option.label }} · {{ !submitted ? 'Correct option · not submitted' : selected.includes(option.id) ? 'Correct · you selected this' : 'Correct · you missed this' }}</p>
        <p :class="{ 'quiz-output': code }">{{ option.text }}</p>
        <p>{{ option.explanation }}</p>
      </div>
    </section>
    <details v-if="parts.remaining.length" class="quiz-remaining-options">
      <summary>Explain the remaining options ({{ parts.remaining.length }})</summary>
      <div v-for="option in parts.remaining" :key="option.id" class="quiz-explanation-item">
        <p class="quiz-explanation-label">{{ option.label }} · Incorrect option</p>
        <p :class="{ 'quiz-output': code }">{{ option.text }}</p>
        <p>{{ option.explanation }}</p>
      </div>
    </details>
  </div>
</template>

<script setup>
defineProps({ question: { type: Object, required: true } })
</script>

<template>
  <div v-if="question.context || question.code" class="quiz-scenario" :aria-label="question.code ? 'Code to read' : 'Scenario'" role="region">
    <p class="quiz-panel-label">{{ question.code ? 'Code to read' : 'Scenario' }}</p>
    <p v-if="question.context" class="quiz-scenario-text">{{ question.context }}</p>
    <template v-if="question.code">
      <p class="quiz-runtime">{{ question.runtime }}. Predict before optionally running it. An empty output line is shown as (empty line).</p>
      <pre class="quiz-code" tabindex="0" aria-label="Question code"><code>{{ question.code }}</code></pre>
    </template>
  </div>
</template>

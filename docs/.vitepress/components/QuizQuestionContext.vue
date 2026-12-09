<script setup>
defineProps({ question: { type: Object, required: true } })
</script>

<template>
  <div v-if="question.context || question.code" class="quiz-scenario" :aria-label="question.context ? 'Scenario' : 'Code to read'" role="region">
    <p class="quiz-panel-label">{{ question.context ? 'Scenario' : 'Code to read' }}</p>
    <p v-if="question.context" class="quiz-scenario-text">{{ question.context }}</p>
    <template v-if="question.code">
      <p v-if="question.context" class="quiz-muted">{{ question.language === 'json' ? 'Data / configuration' : question.language === 'sql' ? 'Query' : 'Code example' }}</p>
      <p class="quiz-runtime">{{ question.runtime }}<span v-if="question.category === 'Code output'">. Predict before optionally running it. An empty output line is shown as (empty line).</span></p>
      <pre class="quiz-code" tabindex="0" :aria-label="question.language === 'json' ? 'Question data' : question.language === 'sql' ? 'Question query' : 'Question code'"><code>{{ question.code }}</code></pre>
    </template>
  </div>
</template>

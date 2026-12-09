<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import QuizQuestionContext from './QuizQuestionContext.vue'
import QuizAnswerFeedback from './QuizAnswerFeedback.vue'
import { persistProgress } from '../lib/quiz-storage.mjs'
import { quizPagePath, quizStudyPath } from '../lib/quiz-links.mjs'
import { questions, bankStats } from '../data/quiz/bank.mjs'
import {
  storageKey, archiveSession, emptyProgress, restoreProgress, createSession, submitAnswer, nextQuestion, summarize, reviewItems, mistakeTopics, targetedPool, createReviewSession
} from '../lib/quiz-session.mjs'

const { site } = useData()
const pageLink = page => withBase(quizPagePath(page, site.value.cleanUrls))
const studyLink = question => withBase(quizStudyPath(question, site.value.cleanUrls))
const progress = ref(emptyProgress())
const ready = ref(false)
const screen = ref('setup')
const levels = ref([1, 2])
const length = ref(30)
const warning = ref('')
const error = ref('')
const heading = ref(null)
const reviewFilter = ref('all')
const topicFilter = ref('all')
const reviewLength = ref(30)
const viewing = ref(null)
const lookup = new Map(questions.map(question => [question.id, question]))
const session = computed(() => viewing.value || progress.value.active)
const current = computed(() => session.value && (session.value.questions[session.value.index]?.snapshot || lookup.get(session.value.questions[session.value.index]?.id)))
const options = computed(() => session.value?.questions[session.value.index]?.order.map(id => current.value.options.find(option => option.id === id)).map((option, index) => ({ ...option, label: String.fromCharCode(65 + index) })) || [])
const submitted = computed(() => session.value && session.value.answers.length > session.value.index)
const answer = computed(() => submitted.value ? session.value.answers[session.value.index] : null)
const eligible = computed(() => questions.filter(question => levels.value.includes(question.level)).length)
const summary = computed(() => session.value ? summarize(session.value, questions) : null)
const attempted = computed(() => Object.keys(progress.value.history).length)
const savedSession = computed(() => progress.value.active && !progress.value.active.ended)
let storageProtected = false
let previousRaw = null

onMounted(() => {
  try {
    const raw = localStorage.getItem(storageKey)
    previousRaw = raw
    if (raw) {
      progress.value = restoreProgress(raw, questions)
      if (progress.value.active) {
        levels.value = [...progress.value.active.levels]
        length.value = progress.value.active.length === 60 ? 60 : 30
        if (progress.value.active.ended) screen.value = 'results'
      }
    }
  } catch {
    storageProtected = true
    warning.value = 'Saved progress could not be read. It has not been overwritten. This visit can continue without saving.'
  }
  ready.value = true
})
function save() {
  if (storageProtected) return
  try {
    previousRaw = persistProgress(localStorage, storageKey, progress.value, previousRaw)
    warning.value = ''
  } catch (failure) {
    if (failure.code === 'QUIZ_STORAGE_CONFLICT') {
      storageProtected = true
      warning.value = failure.message
      return
    }
    warning.value = 'Your browser could not save progress. Keep this page open and export progress now to preserve this visit. You can retry saving after freeing storage.'
  }
}
async function focusQuestion() {
  await nextTick()
  heading.value?.focus()
}
function start() {
  error.value = ''
  try {
    const active = createSession(questions, levels.value, length.value, progress.value.history)
    progress.value = { ...archiveSession(progress.value), active }
    viewing.value = null
    screen.value = 'question'
    save()
    focusQuestion()
  } catch (failure) { error.value = failure.message }
}
function resume() {
  viewing.value = null
  screen.value = 'question'
  focusQuestion()
}
function select(id, checked) {
  if (submitted.value) return
  session.value.selected = current.value.kind === 'single' ? [id]
    : checked ? [...session.value.selected, id] : session.value.selected.filter(value => value !== id)
  save()
}
function submit() {
  progress.value = submitAnswer(progress.value, questions)
  save()
  focusQuestion()
}
function advance() {
  progress.value = { ...progress.value, active: nextQuestion(session.value) }
  if (session.value.ended) {
    progress.value = archiveSession(progress.value)
    showResults()
  }
  save()
  focusQuestion()
}
function finish() {
  progress.value = archiveSession(progress.value)
  showResults()
  save()
  focusQuestion()
}
function showResults() {
  reviewFilter.value = session.value.answers.some(item => !item.correct) ? 'incorrect' : 'all'
  topicFilter.value = 'all'
  screen.value = 'results'
}
function startReview() {
  if (savedSession.value) return
  error.value = ''
  try {
    const active = createReviewSession(questions, session.value, reviewLength.value, progress.value.history)
    progress.value = { ...archiveSession(progress.value), active }
    viewing.value = null
    screen.value = 'question'
    save()
    focusQuestion()
  } catch (failure) { error.value = failure.message }
}
function pause() {
  save()
  screen.value = 'setup'
  focusQuestion()
}
function openArchive(archived) {
  viewing.value = archived
  showResults()
  focusQuestion()
}
function sessionScore(item) {
  return `${item.answers.filter(answer => answer.correct).length} / ${item.answers.length}`
}
function setup() {
  screen.value = 'setup'
  focusQuestion()
}
function optionStatus(option) {
  const selected = answer.value?.selected.includes(option.id)
  return option.correct ? selected ? 'Correct — selected' : 'Correct — not selected'
    : selected ? 'Incorrect — selected' : 'Incorrect option — not selected'
}
function optionClass(option) {
  if (!submitted.value) return { 'quiz-choice-selected': session.value.selected.includes(option.id) }
  return { 'quiz-choice-correct': option.correct, 'quiz-choice-wrong': !option.correct && answer.value.selected.includes(option.id) }
}
function downloadProgress() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(progress.value, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'node-tech-check-quiz-progress.json'
  link.click()
  URL.revokeObjectURL(url)
}
async function importProgress(event) {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const incoming = restoreProgress(await file.text(), questions)
    if (attempted.value || progress.value.active || progress.value.sessions.length) {
      error.value = 'To avoid replacing existing history, import into a browser profile without quiz progress. Export this browser’s progress first if you need a backup.'
      return
    }
    progress.value = incoming
    viewing.value = null
    storageProtected = false
    save()
    error.value = ''
  } catch (failure) { error.value = `Import failed: ${failure.message}` }
  finally { event.target.value = '' }
}
const reviewAnswers = computed(() => session.value ? reviewItems(session.value, questions) : [])
const reviewCounts = computed(() => Object.fromEntries(['all', 'incorrect', 'correct', 'unanswered'].map(status => [
  status, status === 'all' ? reviewAnswers.value.length : reviewAnswers.value.filter(item => item.status === status).length
])))
const topicOptions = computed(() => [...new Map(reviewAnswers.value.map(({ question }) => [
  JSON.stringify([question.level, question.topic]), `${question.level} stars · ${question.topic}`
])).entries()].sort((a, b) => a[1].localeCompare(b[1])))
const filteredReview = computed(() => reviewAnswers.value.filter(item =>
  (reviewFilter.value === 'all' || item.status === reviewFilter.value)
  && (topicFilter.value === 'all' || JSON.stringify([item.question.level, item.question.topic]) === topicFilter.value)
))
const weakTopics = computed(() => session.value ? mistakeTopics(session.value, questions) : [])
const reviewPoolSize = computed(() => targetedPool(questions, weakTopics.value).length)
const reviewCount = computed(() => Math.min(reviewLength.value, reviewPoolSize.value))
const reviewLabels = { all: 'All', incorrect: 'Incorrect', correct: 'Correct', unanswered: 'Unanswered' }

</script>

<template>
  <main class="tech-check-quiz" :aria-busy="!ready">
    <a class="quiz-back" :href="pageLink('check-yourself')">Back to Check yourself</a>
    <div v-if="warning" class="quiz-notice" role="status">
      <p>{{ warning }}</p>
      <button class="quiz-secondary" type="button" @click="downloadProgress">Export progress backup</button>
      <button v-if="!storageProtected" class="quiz-secondary" type="button" @click="save">Retry saving</button>
    </div>
    <p v-if="error" class="quiz-notice" role="alert">{{ error }}</p>
    <p v-if="!ready">Loading your quiz…</p>

    <section v-else-if="screen === 'setup'" aria-labelledby="quiz-title">
      <p class="quiz-eyebrow">Node.js · Check yourself</p>
      <h1 id="quiz-title" ref="heading" tabindex="-1">Read the code. Think it through.</h1>
      <p class="quiz-intro">Original scenarios, plausible distractions and plenty of execution-order questions. No code writing. Submit each answer to see the reasoning behind every option.</p>
      <div v-if="savedSession" class="quiz-resume">
        <p>You have an unfinished {{ progress.active.length }}-question session. {{ progress.active.answers.length }} {{ progress.active.answers.length === 1 ? 'answer' : 'answers' }} submitted.</p>
        <button class="quiz-primary" type="button" @click="resume">Resume session</button>
        <p class="quiz-muted">Starting another session archives this one as ended early, including its unanswered questions.</p>
      </div>
      <section aria-labelledby="archive-title">
        <h2 id="archive-title">Previous sessions</h2>
        <p v-if="!progress.sessions.length" class="quiz-muted">Completed and early-ended sessions will appear here. Older sessions that were never saved cannot be recovered.</p>
        <ul v-else class="quiz-study-topics">
          <li v-for="archived in [...progress.sessions].reverse()" :key="archived.sessionId">
            <p>{{ new Date(archived.startedAt).toLocaleString() }} · Levels {{ archived.levels.join(', ') }} · {{ archived.mode === 'targeted' ? 'Targeted review' : 'Standard session' }}<br>
              {{ archived.length }} planned · {{ archived.answers.length }} answered · Score {{ sessionScore(archived) }} · {{ archived.answers.length < archived.length ? 'Ended early' : 'Completed' }}</p>
            <button class="quiz-secondary" type="button" @click="openArchive(archived)">Review saved session</button>
          </li>
        </ul>
      </section>
      <form @submit.prevent="start">
        <fieldset class="quiz-fieldset">
          <legend>Choose your Tech Check levels</legend>
          <p id="level-help" class="quiz-muted">Check any combination. Only checked levels are included; earlier levels are not added automatically.</p>
          <div class="quiz-levels">
            <label v-for="item in bankStats.levels" :key="item.level" class="quiz-level" :class="{ 'quiz-choice-selected': levels.includes(item.level) }">
              <input v-model="levels" type="checkbox" :value="item.level" aria-describedby="level-help">
              <span>{{ item.level }} {{ item.level === 1 ? 'star' : 'stars' }}<small>{{ item.count }} questions</small></span>
            </label>
          </div>
          <p class="quiz-muted" role="status">{{ eligible }} questions eligible.</p>
        </fieldset>
        <fieldset class="quiz-fieldset">
          <legend>Session length</legend>
          <div class="quiz-lengths">
            <label class="quiz-level" :class="{ 'quiz-choice-selected': length === 30 }"><input v-model="length" type="radio" name="length" :value="30"> Short · 30 questions</label>
            <label class="quiz-level" :class="{ 'quiz-choice-selected': length === 60 }"><input v-model="length" type="radio" name="length" :value="60"> Long · 60 questions</label>
          </div>
        </fieldset>
        <p class="quiz-muted">Both single-answer and multiple-answer questions. Multiple-answer questions earn a point only when every correct option, and no incorrect option, is selected. There is no timer.</p>
        <button class="quiz-primary" type="submit" :disabled="!levels.length">Start {{ length }} questions</button>
        <p v-if="!levels.length" role="status">Select at least one level to start.</p>
      </form>
      <details class="quiz-bank-details">
        <summary>About the question bank and saved progress</summary>
        <p>{{ bankStats.total }} selectable questions across {{ bankStats.families }} concept and code families, including {{ bankStats.tracing }} executable output cases checked on Node.js 24. Related answer-set variants share a family; the selector rotates families before repeating one where possible.</p>
        <p>Fresh questions are favoured, with up to a quarter of the session reserved for previous mistakes when available. Levels are balanced and answer positions are shuffled. History is local to this browser, with no cross-device account synchronization; {{ attempted }} distinct questions attempted. It is separate from the chat interviewer’s history.</p>
        <p>Export progress to back it up or transfer it to another browser. Import restores that file into an empty quiz profile; it does not merge or overwrite existing history.</p>
        <button class="quiz-secondary" type="button" @click="downloadProgress">Export quiz progress</button>
        <label class="quiz-import">Import quiz progress <input type="file" accept="application/json,.json" @change="importProgress"></label>
      </details>
    </section>

    <section v-else-if="screen === 'question' && current" ref="heading" tabindex="-1" aria-labelledby="question-title">
      <div class="quiz-meta"><span>{{ current.topic }} · {{ current.level }} stars</span><span>{{ session.index + 1 }} / {{ session.length }}</span></div>
      <progress class="quiz-progress" :value="session.answers.length" :max="session.length" aria-label="Questions answered" />
      <p class="quiz-eyebrow">{{ current.kind === 'multiple' ? 'Multiple answers · select all that apply' : 'Single answer · select one' }}</p>
      <p v-if="session.mode === 'targeted'" class="quiz-muted">Targeted review · questions from your missed level/topic pairs.</p>
      <QuizQuestionContext :question="current" />
      <h1 id="question-title" class="quiz-question">{{ current.prompt }}</h1>
      <form @submit.prevent="submit">
        <fieldset class="quiz-answer-options" :disabled="!!submitted">
          <legend class="quiz-sr-only">{{ current.kind === 'multiple' ? 'Select all correct answers' : 'Choose one answer' }}</legend>
          <label v-for="(option, index) in options" :key="option.id" class="quiz-choice" :class="optionClass(option)">
            <input :type="current.kind === 'multiple' ? 'checkbox' : 'radio'" name="answer" :value="option.id"
              :checked="session.selected.includes(option.id)" @change="select(option.id, $event.target.checked)">
            <span class="quiz-option-number" aria-hidden="true">{{ String.fromCharCode(65 + index) }}</span>
            <span class="quiz-option-body"><span v-if="submitted" class="quiz-option-status">{{ optionStatus(option) }}</span><span :class="{ 'quiz-output': current.category === 'Code output' }">{{ option.text }}</span></span>
          </label>
        </fieldset>
        <button v-if="!submitted" class="quiz-primary" type="submit" :disabled="!session.selected.length">Submit answer</button>
      </form>
      <section v-if="submitted" class="quiz-feedback" aria-labelledby="feedback-title">
        <h2 id="feedback-title" role="status">{{ answer.correct ? 'Correct' : 'Not quite' }} · {{ answer.correct ? '1 / 1' : '0 / 1' }}</h2>
        <p v-if="current.kind === 'multiple'">Exact match required: every correct option and no incorrect options.</p>
        <QuizAnswerFeedback :key="current.id" :options="options" :selected="answer.selected" :code="current.category === 'Code output'" />
        <p><a :href="studyLink(current)" target="_blank" rel="noopener">Review this topic</a> · <a :href="pageLink(`requirements#${current.requirements[0].toLowerCase()}`)" target="_blank" rel="noopener">{{ current.requirements.join(', ') }}</a></p>
        <button class="quiz-primary" type="button" @click="advance">{{ session.index + 1 === session.length ? 'See results' : 'Continue' }}</button>
      </section>
      <div class="quiz-session-actions">
        <button class="quiz-link-button" type="button" @click="pause">Pause &amp; return to setup</button>
        <button class="quiz-link-button" type="button" @click="finish">End session &amp; see results</button>
      </div>
    </section>

    <section v-else-if="screen === 'results' && summary" aria-labelledby="results-title">
      <p class="quiz-eyebrow">{{ viewing ? 'Archived session results' : 'Session results' }}</p>
      <p v-if="session.snapshotNotice" class="quiz-notice">{{ session.snapshotNotice }}</p>
      <h1 id="results-title" ref="heading" tabindex="-1">{{ summary.correct }} / {{ summary.total }} correct</h1>
      <p>{{ summary.total ? Math.round(summary.correct / summary.total * 100) : 0 }}% of submitted answers · {{ summary.total }} of {{ session.length }} questions submitted.</p>
      <p v-if="summary.total < session.length">Session ended early. Unanswered questions are not scored.</p>
      <p class="quiz-muted">Each question is worth one point. These results sample knowledge; they are not an official badge or a hands-on coding assessment.</p>
      <div class="quiz-table-wrap"><table class="quiz-results-table"><caption>Results by topic and level</caption><thead><tr><th scope="col">Topic</th><th scope="col">Correct / answered</th></tr></thead><tbody><tr v-for="topic in summary.topics" :key="topic.topic"><th scope="row">{{ topic.topic }}</th><td>{{ topic.correct }} / {{ topic.total }}</td></tr></tbody></table></div>
      <button class="quiz-primary" type="button" @click="setup">Configure another session</button>
      <button class="quiz-secondary" type="button" @click="downloadProgress">Export progress</button>
      <button v-if="savedSession" class="quiz-secondary" type="button" @click="resume">Resume unfinished session</button>
      <section v-if="weakTopics.length" class="quiz-targeted-review" aria-labelledby="targeted-title">
        <h2 id="targeted-title">Study and practise your missed topics</h2>
        <ul class="quiz-study-topics">
          <li v-for="topic in weakTopics" :key="topic.key">
            <a :href="studyLink(topic)">{{ topic.level }} stars · {{ topic.topic }}</a>
            <span class="quiz-muted"> · {{ topic.missed }} incorrect {{ topic.missed === 1 ? 'answer' : 'answers' }}</span>
          </li>
        </ul>
        <p v-if="savedSession" class="quiz-muted">Resume or end your unfinished session before starting a targeted review.</p>
        <template v-else>
        <fieldset class="quiz-fieldset">
          <legend>Targeted review length</legend>
          <div class="quiz-lengths">
            <label class="quiz-level"><input v-model="reviewLength" type="radio" name="review-length" :value="30"> Up to 30 questions</label>
            <label class="quiz-level"><input v-model="reviewLength" type="radio" name="review-length" :value="60"> Up to 60 questions</label>
          </div>
        </fieldset>
        <p class="quiz-muted">{{ reviewPoolSize }} questions available in these exact level/topic pairs. Mix fresh questions with previous mistakes.</p>
        <p v-if="reviewCount < reviewLength" class="quiz-muted">This review will contain {{ reviewCount }} questions: no duplicates or unrelated topics are added to fill the target.</p>
        <button class="quiz-primary" type="button" @click="startReview">Start {{ reviewCount }}-question targeted review</button>
        </template>
      </section>
      <h2 id="review-title">Review your session</h2>
      <div class="quiz-review-filters" aria-labelledby="review-title">
        <div class="quiz-filter-buttons" role="group" aria-label="Filter by answer status">
          <button v-for="(label, status) in reviewLabels" :key="status" class="quiz-filter-button" type="button"
            :aria-pressed="reviewFilter === status" @click="reviewFilter = status">{{ label }} ({{ reviewCounts[status] }})</button>
        </div>
        <label class="quiz-topic-filter">Topic and level
          <select v-model="topicFilter"><option value="all">All topics and levels</option><option v-for="[key, label] in topicOptions" :key="key" :value="key">{{ label }}</option></select>
        </label>
        <p class="quiz-muted" role="status">Showing {{ filteredReview.length }} of {{ reviewAnswers.length }} session questions.</p>
      </div>
      <p v-if="!filteredReview.length" class="quiz-notice">No questions match these filters. Choose another status or topic.</p>
      <details v-for="item in filteredReview" :key="item.id" class="quiz-review">
        <summary>{{ item.number }} · {{ item.status === 'unanswered' ? 'Unanswered' : item.status === 'correct' ? 'Correct' : 'Incorrect' }} · {{ item.question.level }} stars · {{ item.question.topic }}</summary>
        <QuizQuestionContext :question="item.question" />
        <p class="quiz-review-prompt">{{ item.question.prompt }}</p>
        <p v-if="item.status === 'unanswered'" class="quiz-muted">No answer was submitted. This question did not count toward your score.</p>
        <QuizAnswerFeedback :options="item.options" :selected="item.selected" :code="item.question.category === 'Code output'" :submitted="item.status !== 'unanswered'" />
        <p><a :href="studyLink(item.question)">Study this topic</a></p>
      </details>
    </section>
  </main>
</template>

import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import { questions, bankStats } from '../docs/.vitepress/data/quiz/bank.mjs'
import { concepts } from '../docs/.vitepress/data/quiz/concepts.mjs'
import { traceFamilies } from '../docs/.vitepress/data/quiz/traces.mjs'
import {
  selectQuestions, isCorrect, createSession, emptyProgress, submitAnswer, nextQuestion, restoreProgress, summarize, reviewItems, feedbackParts, mistakeTopics, targetedPool, createReviewSession
} from '../docs/.vitepress/lib/quiz-session.mjs'

function random(seed = 42) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
}
const lookup = new Map(questions.map(question => [question.id, question]))
const correctIds = question => question.options.filter(option => option.correct).map(option => option.id)

test('bank has 1,000 mapped questions, meaningful explanations and enough content at every level', () => {
  assert.equal(bankStats.total, 1000)
  assert.equal(bankStats.families, 160)
  assert.equal(bankStats.tracing, 400)
  assert.equal(lookup.size, questions.length)
  assert.equal(concepts.length, 120)
  assert.equal(traceFamilies.length, 40)
  const source = fs.readFileSync('docs/node-js/tech-check/requirements.md', 'utf8')
  for (const question of questions) {
    assert([1, 2, 3, 4, 5].includes(question.level))
    assert(fs.existsSync(`docs/node-js/tech-check/${question.lesson}.md`), question.lesson)
    assert(question.requirements.every(id => source.includes(`>${id} |`) || source.includes(`${id} |`)), question.id)
    assert.equal(new Set(question.options.map(option => option.id)).size, question.options.length)
    assert.equal(new Set(question.options.map(option => option.text)).size, question.options.length)
    assert(question.options.every(option => option.explanation.length >= 20), question.id)
    assert(correctIds(question).length >= 1)
    assert(correctIds(question).length < question.options.length)
    if (question.kind === 'single') assert.equal(correctIds(question).length, 1)
    else assert(correctIds(question).length > 1)
  }
  for (const { count } of bankStats.levels) assert(count >= 60)
})

test('single and multiple scoring uses exact sets without order sensitivity or duplicate credit', () => {
  const multi = questions.find(question => question.kind === 'multiple')
  const ids = correctIds(multi)
  assert(isCorrect(multi, ids.toReversed()))
  assert(!isCorrect(multi, ids.slice(1)))
  assert(!isCorrect(multi, [...ids, multi.options.find(option => !option.correct).id]))
  assert(!isCorrect(multi, [...ids, ids[0]]))
  assert(!isCorrect(multi, []))
  assert(!isCorrect(multi, ['unknown']))
})

test('30/60 selection honors checked levels literally and has no repeated question IDs', () => {
  for (const levels of [[1], [2], [3], [4], [5], [2, 5], [1, 3, 5], [1, 2, 3, 4, 5]]) {
    for (const count of [30, 60]) {
      const picked = selectQuestions(questions, levels, count, {}, random())
      assert.equal(picked.length, count)
      assert.equal(new Set(picked.map(item => item.id)).size, count)
      for (const item of picked) {
        const question = lookup.get(item.id)
        assert(levels.includes(question.level))
        assert.deepEqual([...item.order].sort(), question.options.map(option => option.id).sort())
      }
      const counts = levels.map(level => picked.filter(item => lookup.get(item.id).level === level).length)
      assert(Math.max(...counts) - Math.min(...counts) <= 1)
    }
  }
  assert.throws(() => selectQuestions(questions, [], 30))
  assert.throws(() => selectQuestions(questions, [1], 29))
})

test('a broad fresh session rotates families before repeating and mixes formats', () => {
  const picked = selectQuestions(questions, [1, 2, 3, 4, 5], 60, {}, random())
  assert.equal(new Set(picked.map(item => lookup.get(item.id).family)).size, 60)
  assert(picked.some(item => lookup.get(item.id).kind === 'multiple'))
  assert(picked.some(item => lookup.get(item.id).category === 'Code output'))
  const again = selectQuestions(questions, [1, 2, 3, 4, 5], 60, {}, random(99))
  assert.notDeepEqual(picked, again)
})

test('fresh questions and prior mistakes are mixed; independently correct questions yield to fresh ones', () => {
  const previous = selectQuestions(questions, [2], 30, {}, random())
  const history = Object.fromEntries(previous.map((item, index) => [item.id, {
    attempts: 1, correct: index % 2, lastCorrect: index % 2 === 1, lastAt: index
  }]))
  const picked = selectQuestions(questions, [2], 30, history, random())
  assert(picked.some(item => history[item.id]?.lastCorrect === false))
  assert(picked.some(item => !history[item.id]))
  assert(!picked.some(item => history[item.id]?.lastCorrect === true))
})

test('answer submission locks one score and next requires submission', () => {
  let progress = emptyProgress()
  progress.active = createSession(questions, [1], 30, {}, random(), 100)
  assert.equal(nextQuestion(progress.active), progress.active)
  assert.equal(submitAnswer(progress, questions), progress)
  const question = lookup.get(progress.active.questions[0].id)
  progress.active.selected = correctIds(question)
  progress = submitAnswer(progress, questions, 200)
  assert.equal(progress.active.answers.length, 1)
  assert.equal(progress.history[question.id].attempts, 1)
  assert.equal(submitAnswer(progress, questions, 300), progress)
  const restored = restoreProgress(JSON.stringify(progress), questions)
  assert.deepEqual(restored, progress)
  progress.active = nextQuestion(progress.active)
  assert.equal(progress.active.index, 1)
  assert.deepEqual(progress.active.selected, [])
  assert.equal(progress.active.answers.length, 1)
})

test('resume retains exact shuffled options and an unsubmitted multi selection', () => {
  const progress = emptyProgress()
  progress.active = createSession(questions, [1, 3], 60, {}, random(), 100)
  const current = lookup.get(progress.active.questions[0].id)
  progress.active.selected = [current.options[0].id]
  const restored = restoreProgress(JSON.stringify(progress), questions)
  assert.deepEqual(restored, progress)
  const invalid = structuredClone(progress)
  invalid.active.questions[0].id = 'missing'
  assert.throws(() => restoreProgress(JSON.stringify(invalid), questions))
  assert.throws(() => restoreProgress('{broken', questions))
})

test('a completed session summarizes exact submitted scores and supports early ending', () => {
  let progress = emptyProgress()
  progress.active = createSession(questions, [2, 4], 30, {}, random(), 100)
  for (let i = 0; i < 30; i++) {
    const question = lookup.get(progress.active.questions[i].id)
    progress.active.selected = i % 2 ? correctIds(question) : [question.options.find(option => !option.correct).id]
    progress = submitAnswer(progress, questions, 200 + i)
    progress.active = nextQuestion(progress.active)
  }
  assert.equal(progress.active.ended, true)
  const summary = summarize(progress.active, questions)
  assert.equal(summary.total, 30)
  assert.equal(summary.correct, 15)
  assert.equal(summary.topics.reduce((sum, item) => sum + item.total, 0), 30)
  assert.deepEqual(restoreProgress(JSON.stringify(progress), questions), progress)
  const early = createSession(questions, [1], 30, {}, random(), 100)
  early.ended = true
  assert.equal(summarize(early, questions).total, 0)
})


test('scenario context is separate from the task while question and answer identities stay stable', () => {
  const question = lookup.get('concept-cli-arguments-1')
  assert(question.context.includes('node app.cjs'))
  assert(!question.prompt.includes(question.context))
  assert.equal(lookup.get('trace-call-stack-1').context, undefined)
  assert(lookup.get('trace-call-stack-1').code.includes('function inner'))
})

test('focused feedback distinguishes wrong selections, correct omissions and untouched distractors', () => {
  const question = questions.find(item => item.kind === 'multiple')
  const [yes1, yes2] = question.options.filter(item => item.correct)
  const [no1] = question.options.filter(item => !item.correct)
  const wrong = feedbackParts(question.options, [yes1.id, no1.id])
  assert.deepEqual(wrong.wrong.map(item => item.id), [no1.id])
  assert(wrong.correct.some(item => item.id === yes2.id))
  assert(!wrong.remaining.some(item => item.id === no1.id))
  const partial = feedbackParts(question.options, [yes1.id])
  assert.equal(partial.wrong.length, 0)
  assert(partial.correct.some(item => item.id !== yes1.id))
  const allCorrect = feedbackParts(question.options, correctIds(question))
  assert.equal(allCorrect.wrong.length, 0)
  assert.equal(allCorrect.remaining.length, question.options.filter(item => !item.correct).length)
})

function reviewFixture() {
  const first = lookup.get('concept-cli-arguments-1')
  const second = lookup.get('concept-environment-1')
  const bank = questions.filter(question => [1, 2].includes(question.level))
  const ordered = [first, second, ...bank.filter(question => ![first.id, second.id].includes(question.id)).slice(0, 28)]
  return {
    ...createSession(questions, [1, 2], 30, {}, random(), 100),
    questions: ordered.map(question => ({ id: question.id, order: question.options.map(option => option.id).toReversed() })),
    answers: [
      { id: first.id, selected: [first.options.find(option => !option.correct).id], correct: false },
      { id: second.id, selected: correctIds(second), correct: true }
    ],
    index: 2, ended: true
  }
}

test('results retain original positions, shuffled letters and unanswered questions without scoring them', () => {
  const session = reviewFixture()
  const review = reviewItems(session, questions)
  assert.equal(review.length, 30)
  assert.equal(review[0].number, 1)
  assert.equal(review[0].status, 'incorrect')
  assert.equal(review[1].status, 'correct')
  assert.equal(review.filter(item => item.status === 'unanswered').length, 28)
  assert.deepEqual(review[0].options.map(option => option.id), session.questions[0].order)
  assert.equal(review[0].options[0].label, 'A')
  assert.equal(summarize(session, questions).total, 2)
  assert.equal(summarize(session, questions).correct, 1)
})

test('targeted review uses only missed level/topic pairs and honestly shortens a small pool', () => {
  const original = reviewFixture()
  const originalCopy = structuredClone(original)
  const topics = mistakeTopics(original, questions)
  assert.deepEqual(topics.map(item => [item.level, item.topic, item.missed]), [[1, 'CLI', 1]])
  const pool = targetedPool(questions, topics)
  assert(pool.every(item => item.level === 1 && item.topic === 'CLI'))
  const review = createReviewSession(questions, original, 60, {}, random(), 200)
  assert.equal(review.length, pool.length)
  assert(review.length < 30)
  assert.equal(new Set(review.questions.map(item => item.id)).size, pool.length)
  assert(review.questions.every(item => lookup.get(item.id).topic === 'CLI' && lookup.get(item.id).level === 1))
  assert.deepEqual(original, originalCopy)
  const progress = { ...emptyProgress(), active: review }
  assert.deepEqual(restoreProgress(JSON.stringify(progress), questions), progress)
  const corrupted = structuredClone(progress)
  corrupted.active.reviewTopics = [{ level: 2, topic: 'CLI' }]
  assert.throws(() => restoreProgress(JSON.stringify(corrupted), questions))
  assert.throws(() => createReviewSession(questions, { ...original, answers: [] }, 30, {}))
})

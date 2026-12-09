import assert from 'node:assert/strict'
import test from 'node:test'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'
import { emptyProgress, createSession, submitAnswer, archiveSession, restoreProgress, reviewItems, summarize, nextQuestion, createReviewSession } from '../docs/.vitepress/lib/quiz-session.mjs'

function fixture() {
  let progress = emptyProgress()
  progress.active = createSession(questions, [1, 2], 30, {}, () => 0.4, 100)
  const question = progress.active.questions[0].snapshot
  progress.active.selected = [question.options.find(option => !option.correct).id]
  return submitAnswer(progress, questions, 200)
}

test('early endings archive once, retain unanswered positions, and survive export/import', () => {
  const progress = archiveSession(fixture(), 300)
  assert.equal(progress.sessions.length, 1)
  assert.equal(progress.sessions[0].endedAt, 300)
  assert.equal(archiveSession(progress, 400).sessions.length, 1)
  const restored = restoreProgress(JSON.stringify(progress), questions)
  assert.deepEqual(restored, progress)
  assert.equal(reviewItems(restored.sessions[0], questions).filter(item => item.status === 'unanswered').length, 29)
  assert.deepEqual(summarize(restored.sessions[0], questions), summarize(progress.active, questions))
  assert.equal(summarize(restored.sessions[0], questions).total, 1)
  progress.active.questions[0].snapshot.options[0].text = 'changed active copy'
  assert.notEqual(progress.sessions[0].questions[0].snapshot.options[0].text, 'changed active copy')
})

test('old reviews remain immutable after bank replacement, deletion and an unfinished new session', () => {
  let progress = archiveSession(fixture())
  const old = structuredClone(progress.sessions[0])
  progress.active = createSession(questions, [3], 60, progress.history, () => 0.6, 500)
  progress.active.selected = [progress.active.questions[0].order[0]]
  const before = JSON.stringify(progress)
  assert.equal(reviewItems(old, [])[0].question.prompt, old.questions[0].snapshot.prompt)
  summarize(old, [])
  const review = createReviewSession(questions, old, 30, progress.history)
  assert.equal(review.mode, 'targeted')
  assert.equal(JSON.stringify(progress), before)
  assert.deepEqual(restoreProgress(before, []), progress)
  assert.deepEqual(reviewItems(old, [])[0].options.map(option => option.id), old.questions[0].order)
})

test('completion and starting another session preserve both records', () => {
  let progress = fixture()
  while (!progress.active.ended) {
    if (progress.active.answers.length === progress.active.index) {
      const question = progress.active.questions[progress.active.index].snapshot
      progress.active.selected = question.options.filter(option => option.correct).map(option => option.id)
      progress = submitAnswer(progress, questions)
    }
    progress.active = nextQuestion(progress.active)
  }
  progress = archiveSession(progress)
  assert.equal(progress.sessions[0].answers.length, 30)
  progress.active = createSession(questions, [2], 30, progress.history)
  progress = archiveSession(progress)
  assert.equal(progress.sessions.length, 2)
  assert.notEqual(progress.sessions[0].sessionId, progress.sessions[1].sessionId)
  assert.deepEqual(restoreProgress(JSON.stringify(progress), questions), progress)
})

test('legacy migration retains only the saved latest session and its recorded score', () => {
  const legacy = fixture()
  delete legacy.sessions
  for (const item of legacy.active.questions) delete item.snapshot
  legacy.active.ended = true
  // Simulate revised bank grading: the old submitted score must remain as recorded.
  const revised = structuredClone(questions)
  const changed = revised.find(question => question.id === legacy.active.questions[0].id)
  changed.options.forEach(option => { option.correct = legacy.active.answers[0].selected.includes(option.id) })
  const migrated = restoreProgress(JSON.stringify(legacy), revised)
  assert.equal(migrated.sessions.length, 1)
  assert.equal(migrated.sessions[0].answers[0].correct, false)
  assert.match(migrated.sessions[0].snapshotNotice, /original question text was not saved/)
  assert.deepEqual(restoreProgress(JSON.stringify(migrated), revised), migrated)
  assert.equal(restoreProgress(JSON.stringify({version: 1, history: {}, active: null}), questions).sessions.length, 0)
  legacy.active.ended = false
  assert.equal(restoreProgress(JSON.stringify(legacy), questions).sessions.length, 0)
})

test('invalid imports fail atomically and snapshot scoring cannot silently drift', () => {
  const original = archiveSession(fixture())
  for (const mutate of [
    p => { p.sessions = {} },
    p => { p.sessions.push(p.sessions[0]) },
    p => { p.sessions[0].questions[0].order = ['unknown'] },
    p => { p.sessions[0].answers[0].correct = true },
    p => { p.sessions[0].questions[0].snapshot.options[0].explanation = null },
    p => { p.sessions[0].ended = false }
  ]) {
    const invalid = structuredClone(original)
    mutate(invalid)
    assert.throws(() => restoreProgress(JSON.stringify(invalid), questions))
  }
})

test('retired question attempts remain in exports without rewriting archived assessments', () => {
  const progress = archiveSession(fixture())
  progress.history['retired-question-revision'] = { attempts: 2, correct: 1, lastCorrect: false, lastAt: 50 }
  assert.deepEqual(restoreProgress(JSON.stringify(progress), []), progress)
})

test('quota failure retains the old saved record and the new visit can be exported or retried', async () => {
  const { persistProgress } = await import('../docs/.vitepress/lib/quiz-storage.mjs')
  const { reactive } = await import('vue')
  const before = JSON.stringify(fixture())
  let saved = before
  let quota = true
  const storage = {
    getItem: () => saved,
    setItem(key, value) { if (quota) throw new Error('QuotaExceededError'); saved = value }
  }
  // Vue wraps active session state in proxies in the actual quiz.
  const progress = archiveSession(reactive(restoreProgress(before, questions)), 400)
  assert.throws(() => persistProgress(storage, 'test', progress, before), /Quota/)
  assert.equal(saved, before)
  assert.equal(progress.sessions.length, 1)
  const backup = JSON.stringify(progress)
  assert.deepEqual(restoreProgress(backup, questions), JSON.parse(backup))
  quota = false
  assert.equal(persistProgress(storage, 'test', progress, before), backup)
  assert.equal(saved, backup)
  const newer = JSON.stringify({ ...progress, active: createSession(questions, [3], 30, progress.history) })
  saved = newer
  assert.throws(() => persistProgress(storage, 'test', progress, backup), /another tab/)
  assert.equal(saved, newer)
})

test('three-choice revisions recover pre-snapshot four-choice sessions and preserve existing snapshots', () => {
  const question = questions.find(question => question.id === 'trace-lexical-capture-1')
  assert.equal(question.options.length, 3)
  assert.equal(question.legacyOptions.length, 4)
  const progress = emptyProgress()
  progress.active = createSession(questions, [1], 30, {}, () => 0.4, 100)
  const others = progress.active.questions.filter(item => item.id !== question.id)
  // Recreate the old four-option presentation, including its now-removed ID.
  const historical = { ...question, options: question.legacyOptions }
  progress.active.questions = [{ id: question.id, order: historical.options.map(option => option.id).toReversed(), snapshot: historical }, ...others.slice(0, 29)]
  progress.active.selected = ['alternative-2']
  progress.active.answers = [{ id: question.id, selected: ['alternative-2'], correct: false }]
  progress.active.ended = true
  const archived = archiveSession(progress, 200)
  const restored = restoreProgress(JSON.stringify(archived), questions)
  assert.deepEqual(restored, archived)
  const oldReview = reviewItems(restored.sessions[0], questions)[0]
  assert.equal(oldReview.options.length, 4)
  assert.deepEqual(oldReview.selected, ['alternative-2'])
  assert.deepEqual(oldReview.options.map(option => option.id), progress.active.questions[0].order)
  const legacy = structuredClone(progress)
  delete legacy.sessions
  for (const item of legacy.active.questions) delete item.snapshot
  const migrated = restoreProgress(JSON.stringify(legacy), questions)
  assert.equal(migrated.sessions.length, 1)
  assert.equal(reviewItems(migrated.sessions[0], questions)[0].options.length, 4)
  assert.equal(migrated.sessions[0].answers[0].correct, false)
  assert.deepEqual(migrated.sessions[0].questions[0].order, legacy.active.questions[0].order)
  assert.match(migrated.sessions[0].snapshotNotice, /may differ/)
  assert(!Object.hasOwn(structuredClone(question), 'legacyOptions'))
})

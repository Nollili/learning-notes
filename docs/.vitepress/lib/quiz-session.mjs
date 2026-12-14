export const storageKey = 'node-tech-check-quiz-v1'
// Persisted data format, deliberately independent of question-bank revisions.
const progressVersion = 1

export function shuffle(values, random = Math.random) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function isCorrect(question, selected) {
  const correct = question.options.filter(option => option.correct).map(option => option.id)
  const choices = new Set(selected)
  return choices.size === selected.length && choices.size === correct.length && correct.every(id => choices.has(id))
}

export function emptyProgress() {
  return { version: progressVersion, history: {}, active: null, sessions: [] }
}

// Balance checked levels, rotate families, and reserve up to a quarter for mistakes.
// A selected level is literal: level 2 does not implicitly include 1 or 3.
export function selectQuestions(bank, levels, count, history = {}, random = Math.random) {
  if (![30, 60].includes(count) || !levels.length || levels.some(level => ![1, 2, 3, 4, 5].includes(level))) {
    throw new Error('Choose at least one level and a 30- or 60-question session.')
  }
  return pickQuestions(bank, levels, count, history, random)
}

function pickQuestions(bank, levels, count, history, random) {
  const pool = shuffle(bank.filter(question => levels.includes(question.level)), random)
  if (pool.length < count) throw new Error('Not enough questions for these levels.')
  const chosen = []
  const used = new Set()
  const familyCounts = new Map()
  const familyHistory = new Map()
  for (const question of bank) {
    const seen = history[question.id]?.attempts || 0
    familyHistory.set(question.family, (familyHistory.get(question.family) || 0) + seen)
  }
  let reviews = 0
  const rotation = shuffle([...new Set(levels)], random)
  while (chosen.length < count) {
    const level = rotation[chosen.length % rotation.length]
    const available = pool.filter(question => question.level === level && !used.has(question.id))
    const candidates = available.length ? available : pool.filter(question => !used.has(question.id))
    const due = candidates.filter(question => history[question.id]?.lastCorrect === false)
    const wantReview = reviews < Math.floor(count / 4) && chosen.length % 4 === 3 && due.length
    const group = wantReview ? due : candidates
    group.sort((a, b) => {
      const aSeen = history[a.id]?.attempts || 0
      const bSeen = history[b.id]?.attempts || 0
      return (familyCounts.get(a.family) || 0) - (familyCounts.get(b.family) || 0)
        || (wantReview ? (history[a.id]?.lastAt || 0) - (history[b.id]?.lastAt || 0) : Number(aSeen > 0) - Number(bSeen > 0))
        || (familyHistory.get(a.family) || 0) - (familyHistory.get(b.family) || 0)
        || aSeen - bSeen
    })
    const question = group[0]
    if (history[question.id]?.lastCorrect === false) reviews++
    used.add(question.id)
    familyCounts.set(question.family, (familyCounts.get(question.family) || 0) + 1)
    chosen.push({ id: question.id, order: shuffle(question.options.map(option => option.id), random) })
  }
  return shuffle(chosen, random)
}

export function createSession(bank, levels, length, history, random = Math.random, now = Date.now()) {
  return {
    version: progressVersion, startedAt: now, levels: [...levels], length,
    questions: snapshotQuestions(selectQuestions(bank, levels, length, history, random), bank),
    index: 0, selected: [], answers: [], ended: false
  }
}

export function reviewItems(session, bank) {
  const lookup = new Map(bank.map(question => [question.id, question]))
  return session.questions.map((item, index) => {
    const answer = session.answers[index]
    const question = item.snapshot || lookup.get(item.id)
    return {
      id: item.id, number: index + 1, question,
      options: item.order.map((id, position) => ({
        ...question.options.find(option => option.id === id), label: String.fromCharCode(65 + position)
      })),
      selected: answer?.selected || [],
      status: !answer ? 'unanswered' : answer.correct ? 'correct' : 'incorrect'
    }
  })
}

export function feedbackParts(options, selected) {
  return {
    wrong: options.filter(option => !option.correct && selected.includes(option.id)),
    correct: options.filter(option => option.correct),
    remaining: options.filter(option => !option.correct && !selected.includes(option.id))
  }
}

export function mistakeTopics(session, bank) {
  const topics = new Map()
  for (const item of reviewItems(session, bank)) {
    if (item.status !== 'incorrect') continue
    const { level, topic, lesson, family } = item.question
    const key = JSON.stringify([level, topic])
    const record = topics.get(key) || { key, level, topic, lesson, family, missed: 0 }
    record.missed++
    topics.set(key, record)
  }
  return [...topics.values()].sort((a, b) => b.missed - a.missed || a.level - b.level || a.topic.localeCompare(b.topic))
}

export function targetedPool(bank, topics) {
  return bank.filter(question => topics.some(target => target.level === question.level && target.topic === question.topic))
}

export function createReviewSession(bank, previous, length, history, random = Math.random, now = Date.now()) {
  if (![30, 60].includes(length)) throw new Error('Choose a 30- or 60-question review target.')
  const reviewTopics = mistakeTopics(previous, bank).map(({ level, topic }) => ({ level, topic }))
  const pool = targetedPool(bank, reviewTopics)
  if (!pool.length) throw new Error('No missed topics to review in this session.')
  const levels = [...new Set(reviewTopics.map(item => item.level))]
  const count = Math.min(length, pool.length)
  return {
    version: progressVersion, mode: 'targeted', reviewTopics, startedAt: now, levels, length: count,
    questions: snapshotQuestions(pickQuestions(pool, levels, count, history, random), bank),
    index: 0, selected: [], answers: [], ended: false
  }
}

export function submitAnswer(progress, bank, now = Date.now()) {
  const session = progress.active
  if (!session || session.ended || !session.selected.length || session.answers.length > session.index) return progress
  const item = session.questions[session.index]
  const question = item.snapshot || bank.find(question => question.id === item.id)
  if (!question || session.selected.some(id => !question.options.some(option => option.id === id))) return progress
  const correct = isCorrect(question, session.selected)
  const previous = progress.history[question.id] || { attempts: 0, correct: 0 }
  return {
    ...progress,
    history: { ...progress.history, [question.id]: {
      attempts: previous.attempts + 1, correct: previous.correct + Number(correct), lastCorrect: correct, lastAt: now
    } },
    active: { ...session, answers: [...session.answers, { id: question.id, selected: [...session.selected], correct }] }
  }
}

export function nextQuestion(session) {
  if (!session || session.answers.length !== session.index + 1) return session
  return session.index + 1 === session.questions.length
    ? { ...session, ended: true }
    : { ...session, index: session.index + 1, selected: [] }
}

function snapshotQuestions(items, bank) {
  const lookup = new Map(bank.map(question => [question.id, question]))
  return items.map(item => ({ ...item, snapshot: structuredClone(lookup.get(item.id)) }))
}

// Archive a detached copy, once, before replacing active or after ending it.
export function archiveSession(progress, now = Date.now()) {
  if (!progress.active) return progress
  const active = { ...progress.active, ended: true }
  if (active.endedAt === undefined && now !== null) active.endedAt = now
  active.sessionId ||= globalThis.crypto.randomUUID()
  const sessions = progress.sessions || []
  return { ...progress, active, sessions: sessions.some(item => item.sessionId === active.sessionId)
    ? sessions : [...sessions, JSON.parse(JSON.stringify(active))] }
}

// Snapshots are untrusted imported data. Vue renders their strings as text.
function validSnapshot(question, id) {
  return question && question.id === id && [1, 2, 3, 4, 5].includes(question.level)
    && ['single', 'multiple'].includes(question.kind)
    && ['topic', 'family', 'lesson', 'prompt', 'category'].every(key => typeof question[key] === 'string')
    && ['context', 'code', 'runtime', 'language'].every(key => question[key] === undefined || typeof question[key] === 'string')
    && /^[a-z0-9-]+$/.test(question.lesson)
    && Array.isArray(question.requirements) && question.requirements.length > 0
    && question.requirements.every(value => typeof value === 'string' && /^R\d{3}$/.test(value))
    && Array.isArray(question.options) && question.options.length >= 2
    && new Set(question.options.map(option => option.id)).size === question.options.length
    && question.options.every(option => option && typeof option.id === 'string' && typeof option.text === 'string'
      && typeof option.explanation === 'string' && typeof option.correct === 'boolean')
    && question.options.some(option => option.correct) && question.options.some(option => !option.correct)
    && (question.kind === 'single' ? question.options.filter(option => option.correct).length === 1
      : question.options.filter(option => option.correct).length > 1)
}

// Legacy sessions lack snapshots: preserve recorded scores and label the recovery.
// Never claim current bank content is the original content of a legacy attempt.
export function restoreProgress(raw, bank) {
  const data = JSON.parse(raw)
  if (!data || data.version !== progressVersion || !data.history || typeof data.history !== 'object' || Array.isArray(data.history)) {
    throw new Error('Unsupported quiz history')
  }
  const lookup = new Map(bank.map(question => [question.id, question]))
  // Retired objectives are migration-only; they never enter question selection.
  for (const question of bank) {
    if (question.legacyQuestion && !lookup.has(question.legacyQuestion.id)) {
      lookup.set(question.legacyQuestion.id, question.legacyQuestion)
    }
  }
  const history = {}
  for (const [id, record] of Object.entries(data.history)) {
    if (!record || !Number.isInteger(record.attempts) || record.attempts < 1
      || !Number.isInteger(record.correct) || record.correct < 0 || record.correct > record.attempts
      || typeof record.lastCorrect !== 'boolean' || !Number.isFinite(record.lastAt)) throw new Error('Invalid question history')
    Object.defineProperty(history, id, { value: record, enumerable: true, writable: true, configurable: true })
  }
  const sessions = data.sessions ?? []
  if (!Array.isArray(sessions)) throw new Error('Invalid session archive')
  function restoreSession(session, archived = false) {
    if (!session || !Array.isArray(session.questions)) throw new Error('Invalid saved session')
    const legacy = session.questions.some(item => !item?.snapshot)
    if (session.snapshotNotice !== undefined && typeof session.snapshotNotice !== 'string') throw new Error('Invalid recovery notice')
    const savedLookup = new Map()
    for (const item of session.questions) {
      if (!item || typeof item.id !== 'string') throw new Error('Invalid saved question')
      if (item.snapshot && !validSnapshot(item.snapshot, item.id)) throw new Error('Invalid question snapshot')
      let question = item.snapshot || lookup.get(item.id)
      const previousQuestion = question?.legacyQuestion
      if (!item.snapshot && previousQuestion?.id === item.id && Array.isArray(item.order)
        && item.order.length === previousQuestion.options.length
        && item.order.every(id => previousQuestion.options.some(option => option.id === id))) question = previousQuestion
      if (!item.snapshot && question?.legacyOptions && Array.isArray(item.order)
        && item.order.length === question.legacyOptions.length) {
        question = { ...question, options: question.legacyOptions }
      }
      if (!question) throw new Error('A legacy question is no longer available; saved data has not been overwritten')
      savedLookup.set(item.id, question)
    }
    const validChoice = (id, values) => Array.isArray(values) && new Set(values).size === values.length
      && values.every(value => savedLookup.get(id).options.some(option => option.id === value))
    const targeted = session.mode === 'targeted'
    const validLength = targeted
      ? Number.isInteger(session.length) && session.length >= 1 && session.length <= 60
      : [30, 60].includes(session.length)
    if (targeted && (!Array.isArray(session.reviewTopics) || !session.reviewTopics.length
      || session.reviewTopics.some(item => !item || ![1, 2, 3, 4, 5].includes(item.level) || typeof item.topic !== 'string'))) {
      throw new Error('Invalid targeted review topics')
    }
    if (session.version !== progressVersion || !validLength || (session.mode && !targeted) || !Array.isArray(session.levels)
      || !session.levels.length || session.levels.some(level => ![1, 2, 3, 4, 5].includes(level))
      || !Array.isArray(session.questions) || session.questions.length !== session.length
      || new Set(session.questions.map(item => item.id)).size !== session.length
      || session.questions.some(item => !savedLookup.has(item.id) || !session.levels.includes(savedLookup.get(item.id).level)
        || (targeted && !session.reviewTopics.some(target => target.level === savedLookup.get(item.id).level && target.topic === savedLookup.get(item.id).topic))
        || !validChoice(item.id, item.order) || item.order.length !== savedLookup.get(item.id).options.length)
      || !Number.isInteger(session.index) || session.index < 0 || session.index >= session.length
      || typeof session.ended !== 'boolean' || !Array.isArray(session.answers)
      || session.answers.length < session.index || session.answers.length > session.index + 1
      || !validChoice(session.questions[session.index].id, session.selected)
      || !Number.isFinite(session.startedAt)) throw new Error('Invalid saved session')
    session.answers.forEach((answer, index) => {
      if (answer.id !== session.questions[index].id || !validChoice(answer.id, answer.selected) || !answer.selected.length) {
        throw new Error('Invalid saved answer')
      }
      if (typeof answer.correct !== 'boolean') throw new Error('Invalid saved score')
      if (!legacy && !session.snapshotNotice && answer.correct !== isCorrect(savedLookup.get(answer.id), answer.selected)) throw new Error('Saved score does not match snapshot')
    })
    if (session.answers.length > session.index) session.selected = [...session.answers[session.index].selected]
    if (legacy) {
      session.questions = snapshotQuestions(session.questions, [...savedLookup.values()])
      session.snapshotNotice = 'Recovered legacy session: original question text was not saved. Recovered questions and answer keys use the bank available at migration and may differ from the original assessment; recorded scores are retained.'
    }
    if (session.sessionId !== undefined && typeof session.sessionId !== 'string') throw new Error('Invalid session identity')
    if (session.endedAt !== undefined && !Number.isFinite(session.endedAt)) throw new Error('Invalid end time')
    if (archived && (!session.ended || !session.sessionId)) throw new Error('Invalid archived session')
    return session
  }
  const restored = sessions.map(session => restoreSession(session, true))
  if (new Set(restored.map(session => session.sessionId)).size !== restored.length) throw new Error('Duplicate archived session')
  let progress = { version: progressVersion, history, active: data.active ? restoreSession(data.active) : null, sessions: restored }
  if (data.sessions === undefined && progress.active?.ended && !progress.active.sessionId) progress = archiveSession(progress, null)
  return progress
}

export function summarize(session, bank) {
  const lookup = new Map(bank.map(question => [question.id, question]))
  const topics = new Map()
  for (const answer of session.answers) {
    const question = session.questions.find(item => item.id === answer.id)?.snapshot || lookup.get(answer.id)
    const label = `${question.level} stars · ${question.topic}`
    const record = topics.get(label) || { topic: label, total: 0, correct: 0 }
    record.total++
    record.correct += Number(answer.correct)
    topics.set(label, record)
  }
  return {
    total: session.answers.length, correct: session.answers.filter(answer => answer.correct).length,
    topics: [...topics.values()].sort((a, b) => a.topic.localeCompare(b.topic))
  }
}

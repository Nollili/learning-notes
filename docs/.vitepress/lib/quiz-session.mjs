export const storageKey = 'node-tech-check-quiz-v1'
export const bankVersion = 1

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
  return { version: bankVersion, history: {}, active: null }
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
    version: bankVersion, startedAt: now, levels: [...levels], length,
    questions: selectQuestions(bank, levels, length, history, random),
    index: 0, selected: [], answers: [], ended: false
  }
}

export function reviewItems(session, bank) {
  const lookup = new Map(bank.map(question => [question.id, question]))
  return session.questions.map((item, index) => {
    const answer = session.answers[index]
    const question = lookup.get(item.id)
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
    const { level, topic, lesson } = item.question
    const key = JSON.stringify([level, topic])
    const record = topics.get(key) || { key, level, topic, lesson, missed: 0 }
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
    version: bankVersion, mode: 'targeted', reviewTopics, startedAt: now, levels, length: count,
    questions: pickQuestions(pool, levels, count, history, random),
    index: 0, selected: [], answers: [], ended: false
  }
}

export function submitAnswer(progress, bank, now = Date.now()) {
  const session = progress.active
  if (!session || session.ended || !session.selected.length || session.answers.length > session.index) return progress
  const question = bank.find(item => item.id === session.questions[session.index].id)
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

// Only restore structurally valid data with known IDs; recompute correctness.
export function restoreProgress(raw, bank) {
  const data = JSON.parse(raw)
  if (!data || data.version !== bankVersion || !data.history || typeof data.history !== 'object' || Array.isArray(data.history)) {
    throw new Error('Unsupported quiz history')
  }
  const lookup = new Map(bank.map(question => [question.id, question]))
  const history = {}
  for (const [id, record] of Object.entries(data.history)) {
    if (!lookup.has(id)) continue
    if (!record || !Number.isInteger(record.attempts) || record.attempts < 1
      || !Number.isInteger(record.correct) || record.correct < 0 || record.correct > record.attempts
      || typeof record.lastCorrect !== 'boolean' || !Number.isFinite(record.lastAt)) throw new Error('Invalid question history')
    history[id] = record
  }
  const session = data.active
  if (session) {
    const validChoice = (id, values) => Array.isArray(values) && new Set(values).size === values.length
      && values.every(value => lookup.get(id).options.some(option => option.id === value))
    const targeted = session.mode === 'targeted'
    const validLength = targeted
      ? Number.isInteger(session.length) && session.length >= 1 && session.length <= 60
      : [30, 60].includes(session.length)
    if (targeted && (!Array.isArray(session.reviewTopics) || !session.reviewTopics.length
      || session.reviewTopics.some(item => !item || ![1, 2, 3, 4, 5].includes(item.level) || typeof item.topic !== 'string'))) {
      throw new Error('Invalid targeted review topics')
    }
    if (session.version !== bankVersion || !validLength || (session.mode && !targeted) || !Array.isArray(session.levels)
      || !session.levels.length || session.levels.some(level => ![1, 2, 3, 4, 5].includes(level))
      || !Array.isArray(session.questions) || session.questions.length !== session.length
      || new Set(session.questions.map(item => item.id)).size !== session.length
      || session.questions.some(item => !lookup.has(item.id) || !session.levels.includes(lookup.get(item.id).level)
        || (targeted && !session.reviewTopics.some(target => target.level === lookup.get(item.id).level && target.topic === lookup.get(item.id).topic))
        || !validChoice(item.id, item.order) || item.order.length !== lookup.get(item.id).options.length)
      || !Number.isInteger(session.index) || session.index < 0 || session.index >= session.length
      || typeof session.ended !== 'boolean' || !Array.isArray(session.answers)
      || session.answers.length < session.index || session.answers.length > session.index + 1
      || !validChoice(session.questions[session.index].id, session.selected)
      || !Number.isFinite(session.startedAt)) throw new Error('Invalid saved session')
    session.answers.forEach((answer, index) => {
      if (answer.id !== session.questions[index].id || !validChoice(answer.id, answer.selected) || !answer.selected.length) {
        throw new Error('Invalid saved answer')
      }
      answer.correct = isCorrect(lookup.get(answer.id), answer.selected)
    })
    if (session.answers.length > session.index) session.selected = [...session.answers[session.index].selected]
  }
  return { version: bankVersion, history, active: session || null }
}

export function summarize(session, bank) {
  const lookup = new Map(bank.map(question => [question.id, question]))
  const topics = new Map()
  for (const answer of session.answers) {
    const question = lookup.get(answer.id)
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

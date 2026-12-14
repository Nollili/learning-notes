import { traceChoices } from './trace-choices.mjs'
import { concepts } from './concepts.mjs'
import { conceptExamples } from './concept-examples.mjs'
import { traceFamilies } from './traces.mjs'
import { traceWalkthroughs } from './trace-walkthroughs.mjs'
import { conceptTasks } from './concept-tasks.mjs'
import { scenarioCases, scenarioReplacements } from './scenario-cases.mjs'
import results from './trace-results.json' with { type: 'json' }

const conceptQuestions = concepts.flatMap(concept => {
  const example = conceptExamples[concept.id]
  const task = conceptTasks[concept.id]
  if (!task) throw new Error(`Missing concept task: ${concept.id}`)
  const yes = concept.yes.map((option, i) => ({ id: `t${i}`, ...option, correct: true }))
  const no = concept.no.map((option, i) => ({ id: `f${i}`, ...option, correct: false }))
  return [
    [yes[0], ...no], [yes[1], ...no], [yes[2], ...no],
    [yes[0], yes[1], no[0], no[1], no[2]],
    [yes[0], yes[1], yes[2], no[1], no[2]]
  ].map((options, i) => {
    const legacy = {
      id: `concept-${concept.id}-${i + 1}`, family: concept.id, level: concept.level,
      topic: concept.topic, requirements: concept.requirements, lesson: concept.lesson,
      kind: i < 3 ? 'single' : 'multiple', category: 'Reasoning',
      context: example?.context || concept.context,
      ...(example ? { code: example.code, runtime: example.runtime, language: example.language } : {}),
      prompt: `${task} ${i < 3 ? 'Select the one correct statement.' : 'Select all correct statements.'}`,
      options
    }
    const authored = scenarioCases[concept.id]?.[i]
    if (!authored) return legacy
    const replacementReason = scenarioReplacements[`${concept.id}-${i + 1}`]
    const question = {
      id: legacy.id, family: concept.id, level: concept.level,
      topic: concept.topic, requirements: concept.requirements, lesson: concept.lesson,
      category: 'Reasoning', ...authored, contentRevision: 2,
      prompt: `${authored.prompt} ${authored.kind === 'single' ? 'Select the one correct statement.' : 'Select all correct statements.'}`,
      ...(replacementReason ? { id: `${legacy.id}-v2`, replaces: legacy.id, replacementReason } : {})
    }
    // Pre-snapshot progress can recover the old situation as well as its choices.
    // New snapshots and exports do not include this migration-only metadata.
    Object.defineProperty(question, 'legacyQuestion', { value: legacy })
    return question
  })
})

const traceQuestions = traceFamilies.flatMap(family => family.cases.map((code, index) => {
  const id = `${family.id}-${index + 1}`
  const walkthrough = traceWalkthroughs[family.id]?.[index]
  if (!walkthrough) throw new Error(`Missing walkthrough: ${id}`)
  const rawOutput = results[id]
  const output = rawOutput?.split('\n').map(line => line || '(empty line)').join('\n')
  if (!output) throw new Error(`Missing verified output: ${id}`)
  const lines = output.split('\n')
  const swapFirst = [...lines]
  if (swapFirst.length > 1) [swapFirst[0], swapFirst[1]] = [swapFirst[1], swapFirst[0]]
  const swapLast = [...lines]
  if (swapLast.length > 1) {
    const last = swapLast.length - 1
    ;[swapLast[last - 1], swapLast[last]] = [swapLast[last], swapLast[last - 1]]
  }
  const authoredAlternatives = traceChoices[id]
  const originalAlternatives = [
    { text: swapFirst.join('\n') },
    { text: [...lines.slice(1), lines[0]].join('\n') },
    { text: swapLast.join('\n') },
    { text: [...lines].reverse().join('\n') },
    { text: lines.slice(1).join('\n') || '(no output)' },
    { text: lines.slice(0, -1).join('\n') || '(no output)' },
    { text: [...lines, lines[lines.length - 1]].join('\n') },
    { text: [...lines, 'undefined'].join('\n') },
    { text: '(no output)' }
  ]
  const alternatives = authoredAlternatives || originalAlternatives
  const seen = new Set([output])
  const distractors = alternatives.filter(option => {
    if (seen.has(option.text)) return false
    seen.add(option.text)
    return true
  }).slice(0, 3)
  if (distractors.length < (authoredAlternatives ? 2 : 3)) throw new Error(`Not enough distinct choices: ${id}`)
  if (authoredAlternatives && distractors.length !== authoredAlternatives.length) throw new Error(`Duplicate or excessive authored choices: ${id}`)
  const question = {
    id: `trace-${id}`, family: family.id, level: family.level, topic: family.topic,
    requirements: family.requirements, lesson: family.lesson,
    kind: 'single', category: 'Code output', prompt: 'What does this standalone program log, in order?', code,
    runtime: 'Node.js 24 · CommonJS (.cjs) · no external services',
    options: [
      { id: 'output', text: output, correct: true, explanation: walkthrough },
      ...distractors.map((option, i) => ({
        id: `alternative-${i}`, text: option.text, correct: false,
        explanation: option.explanation || explainAlternative(option.text, output, code)
      }))
    ]
  }
  // Older pre-snapshot sessions always had four choices. Keep their option
  // identities recoverable when an audited case now needs only three choices.
  // This metadata is not copied into new question snapshots or rendered.
  if (authoredAlternatives?.length === 2) {
    const legacySeen = new Set([output])
    const legacyWrong = originalAlternatives.filter(option => {
      if (legacySeen.has(option.text)) return false
      legacySeen.add(option.text)
      return true
    }).slice(0, 3)
    Object.defineProperty(question, 'legacyOptions', { value: [
      question.options[0],
      ...legacyWrong.map((option, i) => ({ id: `alternative-${i}`, text: option.text,
        correct: false, explanation: explainAlternative(option.text, output, code) }))
    ] })
  }
  return question
}))

// Contrast the submitted sequence with the first concrete divergence. The full
// causal walkthrough is shown once in the correct-answer panel, not repeated
// unchanged under every distractor.
function explainAlternative(choice, expected, code) {
  const proposed = choice.split('\n')
  const actual = expected.split('\n')
  const index = actual.findIndex((line, i) => line !== proposed[i])
  if (index === -1) return `The program has finished after ${actual.length} log entries. This choice adds output that no reached console.log produces. See the execution walkthrough in the correct-answer panel.`
  const received = proposed[index] === undefined ? 'no further output' : JSON.stringify(proposed[index])
  let reason = `At log ${index + 1}, this choice predicts ${received}; the program actually prints ${JSON.stringify(actual[index])}.`
  if (index === 0 && actual[0] === 'sync' && /Promise\.|\.then\(|\.catch\(/.test(code)) {
    reason += ' The top-level sync log runs on the current call stack. Registering a promise handler does not wait for it: even an already settled promise runs its handler in a later microtask, after this stack finishes.'
  } else {
    reason += ' Follow the execution walkthrough in the correct-answer panel to see which call or continuation reaches that log and why.'
  }
  return reason
}

export const questions = [...conceptQuestions, ...traceQuestions]
export const bankStats = {
  total: questions.length,
  families: concepts.length + traceFamilies.length,
  tracing: traceQuestions.length,
  levels: [1, 2, 3, 4, 5].map(level => ({ level, count: questions.filter(question => question.level === level).length }))
}

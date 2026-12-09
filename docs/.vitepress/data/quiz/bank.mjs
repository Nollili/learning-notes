import { concepts } from './concepts.mjs'
import { traceFamilies } from './traces.mjs'
import results from './trace-results.json' with { type: 'json' }

const conceptQuestions = concepts.flatMap(concept => {
  const yes = concept.yes.map((option, i) => ({ id: `t${i}`, ...option, correct: true }))
  const no = concept.no.map((option, i) => ({ id: `f${i}`, ...option, correct: false }))
  return [
    [yes[0], ...no], [yes[1], ...no], [yes[2], ...no],
    [yes[0], yes[1], no[0], no[1], no[2]],
    [yes[0], yes[1], yes[2], no[1], no[2]]
  ].map((options, i) => ({
    id: `concept-${concept.id}-${i + 1}`, family: concept.id, level: concept.level,
    topic: concept.topic, requirements: concept.requirements, lesson: concept.lesson,
    kind: i < 3 ? 'single' : 'multiple', category: 'Reasoning',
    context: concept.context,
    prompt: i < 3 ? 'Which conclusion is supported?' : 'Which conclusions are supported? Select all that apply.',
    options
  }))
})

const traceQuestions = traceFamilies.flatMap(family => family.cases.map((code, index) => {
  const id = `${family.id}-${index + 1}`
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
  const alternatives = [
    { text: swapFirst.join('\n'), reason: 'This swaps the first two logs. Follow the actual call stack and scheduled callbacks instead.' },
    { text: [...lines.slice(1), lines[0]].join('\n'), reason: 'This moves the first actual log to the end.' },
    { text: swapLast.join('\n'), reason: 'This swaps the final two logs, changing their actual execution order.' },
    { text: [...lines].reverse().join('\n'), reason: 'This reverses the actual log sequence.' },
    ...family.cases.map((_, otherIndex) => ({
      text: results[`${family.id}-${otherIndex + 1}`].split('\n').map(line => line || '(empty line)').join('\n'),
      reason: 'This outcome belongs to a different operation or control-flow variant. The exact operations in this snippet produce different values or ordering.'
    })).filter(option => option.text.split('\n').length === lines.length),
    { text: lines.slice(0, -1).join('\n') || '(no output)', reason: 'This omits a log that the program actually reaches.' },
    { text: [...lines, lines[lines.length - 1]].join('\n'), reason: 'This repeats the final log even though the program does not repeat it.' },
    { text: [...lines, 'undefined'].join('\n'), reason: 'This adds an undefined log that is not produced by the program.' },
    { text: '(no output)', reason: 'The program does reach console.log calls.' }
  ]
  const seen = new Set([output])
  const distractors = alternatives.filter(option => {
    if (seen.has(option.text)) return false
    seen.add(option.text)
    return true
  }).slice(0, 3)
  if (distractors.length !== 3) throw new Error(`Not enough distinct choices: ${id}`)
  return {
    id: `trace-${id}`, family: family.id, level: family.level, topic: family.topic,
    requirements: family.requirements, lesson: family.lesson,
    kind: 'single', category: 'Code output', prompt: 'What does this standalone program log, in order?', code,
    runtime: 'Node.js 24 · CommonJS (.cjs) · no external services',
    options: [
      { id: 'output', text: output, correct: true, explanation: family.explanation },
      ...distractors.map((option, i) => ({
        id: `alternative-${i}`, text: option.text, correct: false,
        explanation: `${option.reason} ${family.explanation}`
      }))
    ]
  }
}))

export const questions = [...conceptQuestions, ...traceQuestions]
export const bankStats = {
  total: questions.length,
  families: concepts.length + traceFamilies.length,
  tracing: traceQuestions.length,
  levels: [1, 2, 3, 4, 5].map(level => ({ level, count: questions.filter(question => question.level === level).length }))
}

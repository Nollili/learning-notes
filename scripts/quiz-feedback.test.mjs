import assert from 'node:assert/strict'
import test from 'node:test'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'
import { concepts } from '../docs/.vitepress/data/quiz/concepts.mjs'
import { conceptTasks } from '../docs/.vitepress/data/quiz/concept-tasks.mjs'
import { scenarioCases } from '../docs/.vitepress/data/quiz/scenario-cases.mjs'
import { traceFamilies } from '../docs/.vitepress/data/quiz/traces.mjs'
import { traceWalkthroughs } from '../docs/.vitepress/data/quiz/trace-walkthroughs.mjs'

// Content contract: adding a new program or concept requires an authored task
// or causal explanation, rather than silently falling back to family boilerplate.
test('each trace has its own causal walkthrough and every concept has an explicit task', () => {
  assert.deepEqual(Object.keys(traceWalkthroughs).sort(), traceFamilies.map(f => f.id).sort())
  assert.deepEqual(Object.keys(conceptTasks).sort(), concepts.map(c => c.id).sort())
  for (const family of traceFamilies) {
    const explanations = traceWalkthroughs[family.id]
    assert.equal(explanations.length, family.cases.length)
    assert.equal(new Set(explanations).size, explanations.length)
    explanations.forEach((text, i) => {
      const question = questions.find(q => q.id === `trace-${family.id}-${i + 1}`)
      assert.equal(question.options.find(o => o.correct).explanation, text)
      assert.notEqual(text, family.explanation)
      assert(!question.options.some(o => /different operation or control-flow variant|Follow the actual call stack/.test(o.explanation)))
    })
  }
  for (const question of questions.filter(q => q.category === 'Reasoning')) {
    const cases = scenarioCases[question.family]
    const authored = cases?.find(item => item.objective === question.objective)
    assert(question.prompt.startsWith(authored ? authored.prompt : conceptTasks[question.family]))
    assert(!question.prompt.includes('Which conclusion'))
    assert(question.prompt.endsWith(question.kind === 'single' ? 'Select the one correct statement.' : 'Select all correct statements.'))
  }
})

test('the allSettled regression explains settlement, scheduling and the actual reason field', () => {
  const question = questions.find(q => q.id === 'trace-all-settled-7')
  assert.equal(question.options.find(o => o.correct).text, 'sync\nbad')
  const explanation = question.options.find(o => o.correct).explanation
  assert.match(explanation, /current stack/)
  assert.match(explanation, /microtasks/)
  assert.match(explanation, /reason: 'bad'/)
  const mistakenOrder = question.options.find(o => o.text === 'bad\nsync')
  assert.match(mistakenOrder.explanation, /already settled promise/)
  assert.match(mistakenOrder.explanation, /after this stack finishes/)
  // Distractors with the same first line must identify the value divergence,
  // rather than incorrectly claiming the problem is always callback ordering.
  const mistakenValue = question.options.find(o => o.text === 'sync\nundefined')
  assert.match(mistakenValue.explanation, /reason property/)
  assert(!mistakenValue.explanation.includes('top-level sync'))
})

test('debugging introduces the inspector before asking about its use and access', () => {
  for (const current of questions.filter(q => q.family === 'debugging')) {
    const question = current.legacyQuestion || current
    assert.match(question.context, /attach a Node inspector/)
    assert.match(question.context, /public internet/)
    assert.match(question.prompt, /inspector/)
    const securityOption = question.options.find(o => o.id === 't2')
    if (securityOption) {
      assert.match(securityOption.explanation, /execute code/)
      assert.match(securityOption.explanation, /trusted tunnel/)
    }
  }
})

test('callback error questions test the shown fallthrough rather than unrelated callback hazards', () => {
  for (const current of questions.filter(q => q.family === 'callback-errors')) {
    const question = current.legacyQuestion || current
    assert.match(question.code, /reportError\(err\);/)
    assert.match(question.code, /useSettings\(value\);/)
    assert.match(question.context, /Error and undefined/)
    assert.match(question.context, /returns normally/)
    assert.match(question.prompt, /early return/)
    assert(!question.options.some(o => /callback twice|synchronous try\/catch/.test(o.text)))
    assert(question.options.filter(o => o.correct).every(o => /callback|return|useSettings/.test(o.explanation)))
  }
})

test('authored trace distractors model specific value and control-flow misconceptions', async () => {
  const { traceChoices } = await import('../docs/.vitepress/data/quiz/trace-choices.mjs')
  const reviewedFamilies = ['object-aliases', 'promise-settlement', 'all-settled', 'call-stack', 'lexical-capture', 'function-receiver', 'array-operations', 'generator-steps', 'promise-chains', 'await-basics', 'microtask-fifo', 'event-basics', 'buffer-values', 'nexttick-context', 'rejection-paths', 'finally-outcomes', 'async-catch', 'timer-microtasks', 'commonjs-values', 'object-descriptors', 'coercion-control', 'collection-identity', 'event-mutations', 'race-any', 'iteration-control', 'array-async', 'adapter-flow', 'error-values', 'stream-consumption']
  assert.deepEqual(Object.keys(traceChoices).sort(), reviewedFamilies.flatMap(family => Array.from({ length: 10 }, (_, index) => `${family}-${index + 1}`)).sort())
  for (const [id, alternatives] of Object.entries(traceChoices)) {
    const question = questions.find(question => question.id === `trace-${id}`)
    assert(question, id)
    assert(alternatives.length >= 2 && alternatives.length <= 3, id)
    assert.equal(new Set(alternatives.map(option => option.text)).size, alternatives.length, id)
    for (const alternative of alternatives) {
      assert.notEqual(alternative.text, question.options.find(option => option.correct).text, id)
      assert.equal(question.options.find(option => option.text === alternative.text)?.explanation, alternative.explanation, id)
      assert(!/At log \d|See the execution walkthrough|Follow the execution walkthrough/.test(alternative.explanation), id)
    }
  }
  const shallow = questions.find(question => question.id === 'trace-object-aliases-3')
  assert(shallow.options.some(option => option.text === '1\nfalse' && /recursive clone/.test(option.explanation)))
  const repeatedResolve = questions.find(question => question.id === 'trace-promise-settlement-2')
  assert(repeatedResolve.options.some(option => option.text === 'sync\nsecond' && /first resolve/.test(option.explanation)))
})

test('revised scenarios keep all options on the demonstrated mechanism', () => {
  const expected = {
    environment: /PORT|port|8080/,
    'commonjs-exports': /exports|consumer|functions/,
    'module-cache': /count|first|second|require|module body/,
    closures: /canPublish|canModerate|calls|factory|function/,
    'this-binding': /read|booking|detached|call/,
    'object-spread': /log|identity|settings/,
    'promise-aggregation': /start|aggregate|failure|rejection|C/,
    'event-emission': /emit|emission|output|D/,
    'test-cleanup': /Teardown|runner|diagnostics|query|listener|forceExit/,
    'parameterized-sql': /surname|query|validation|apostrophe|placeholder/
  }
  for (const [family, pattern] of Object.entries(expected)) {
    for (const current of questions.filter(question => question.family === family)) {
      const question = current.legacyQuestion || current
      for (const option of question.options) assert.match(option.text, pattern, `${question.id}: ${option.text}`)
    }
  }
  const detachedCurrent = questions.find(question => question.id === 'concept-this-binding-2')
  const detached = detachedCurrent.legacyQuestion || detachedCurrent
  assert(detached.options.some(option => option.correct && /TypeError/.test(option.text)))
  assert(detached.options.every(option => /this|receiver|call/.test(option.explanation)))
  const interpolation = questions.find(question => question.id === 'concept-parameterized-sql-3')
  assert(!interpolation.options.some(option => /sort-direction|ORM/.test(option.text)))
  const environmentCurrent = questions.find(question => question.id === 'concept-environment-1')
  const environment = environmentCurrent.legacyQuestion || environmentCurrent
  assert(environment.options.some(option => /process.env.PORT \|\| 8080/.test(option.text)))
})

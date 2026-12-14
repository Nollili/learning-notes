import assert from 'node:assert/strict'
import test from 'node:test'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'
import { scenarioCases, scenarioReplacements } from '../docs/.vitepress/data/quiz/scenario-cases.mjs'
import { createSession, emptyProgress, submitAnswer, nextQuestion, archiveSession, restoreProgress, reviewItems, selectQuestions } from '../docs/.vitepress/lib/quiz-session.mjs'

const families = ['retry-safety', 'readiness-liveness', 'circuit-breaker', 'ci-pipeline', 'documentation-api', 'sql-nosql', 'microservice-cost', 'load-balancing', 'scaling-limits', 'cloud-model', 'docker-image', 'docker-network', 'configuration-secrets', 'ssh-operations', 'event-contract', 'transaction-transfer', 'graceful-shutdown', 'serverless-reuse', 'serverless-retry', 'cache-aside', 'cli-arguments', 'esm-bindings', 'package-lock', 'npm-scripts', 'semver', 'promise-executor', 'await-control', 'buffer-bytes', 'timer-delay', 'filesystem-async', 'basic-routing', 'generator-control', 'tick-queues', 'timer-immediate', 'http-status', 'middleware-next', 'error-boundaries', 'custom-errors', 'unit-boundaries', 'integration-contract', 'jsdoc-contract', 'lint-role', 'service-boundary', 'dependency-injection', 'stream-backpressure', 'stream-errors', 'url-parsing', 'http-body', 'abort-work', 'environment', 'commonjs-exports', 'module-cache', 'closures', 'this-binding', 'object-spread', 'promise-aggregation', 'event-emission', 'callback-errors', 'test-cleanup', 'debugging']
const correctIds = question => question.options.filter(option => option.correct).map(option => option.id)

// Guards against falling back to rotated answer sets. These structural checks
// do not substitute for the individual content review recorded in the ledger.
test('reviewed theory families use five independent authored cases and explicit objective replacements', () => {
  assert.deepEqual(Object.keys(scenarioCases).sort(), families.toSorted())
  assert.equal(Object.keys(scenarioReplacements).length, 21)
  for (const family of families) {
    const cases = scenarioCases[family]
    assert.equal(cases.length, 5)
    for (const field of ['objective', 'context', 'prompt']) assert.equal(new Set(cases.map(item => item[field])).size, 5, `${family}: ${field}`)
    cases.forEach((item, index) => {
      const oldId = `concept-${family}-${index + 1}`
      const replacement = scenarioReplacements[`${family}-${index + 1}`]
      const question = questions.find(question => question.id === `${oldId}${replacement ? '-v2' : ''}`)
      assert(question, oldId)
      assert.equal(question.context, item.context)
      assert.equal(question.objective, item.objective)
      assert.equal(question.code, item.code)
      assert.equal(question.runtime, item.runtime)
      assert.equal(question.language, item.language)
      assert(question.prompt.startsWith(item.prompt))
      assert.equal(question.kind, index < 3 ? 'single' : 'multiple')
      assert.equal(question.contentRevision, 2)
      assert.notEqual(question.context, question.legacyQuestion.context)
      assert.equal(question.legacyQuestion.id, oldId)
      assert(!Object.hasOwn(structuredClone(question), 'legacyQuestion'))
      if (replacement) {
        assert.equal(question.replaces, oldId)
        assert.equal(question.replacementReason, replacement)
        assert(!questions.some(question => question.id === oldId))
      } else {
        assert.equal(question.replaces, undefined)
        assert.deepEqual(correctIds(question), correctIds(question.legacyQuestion))
      }
    })
  }
})

test('reviewed theory regressions tie decisions to explicit scenario contracts', () => {
  const lookup = new Map(questions.map(question => [question.id, question]))
  const retry = lookup.get('concept-retry-safety-2')
  assert.match(retry.context, /same key|same intended charge/)
  assert.match(retry.options.find(option => option.correct).text, /Reuse booking-17.*same charge payload/)
  assert(retry.options.filter(option => !option.correct).every(option => /key|booking-17/.test(option.text)))
  const reconcile = lookup.get('concept-retry-safety-4-v2')
  assert.match(reconcile.context, /authoritative.*original operation/)
  assert.match(reconcile.context, /final successful charge/)
  assert.deepEqual(correctIds(reconcile), ['t0', 't1'])
  const startup = lookup.get('concept-readiness-liveness-3')
  assert.match(startup.context, /liveness endpoint reports failure until initialization finishes/)
  assert.match(startup.context, /first probes at five seconds/)
  assert.match(startup.options.find(option => option.correct).explanation, /shorter than.*initialization time/)
  for (const question of questions.filter(question => question.family === 'readiness-liveness')) {
    assert(!question.options.some(option => /authoriz|permission|credential/.test(option.text)))
  }
  const circuit = lookup.get('concept-circuit-breaker-1')
  assert.match(circuit.context, /No fallback is configured/)
  assert.match(circuit.options.find(option => option.correct).text, /local fast failure/)
  const drift = lookup.get('concept-documentation-api-3')
  assert.match(drift.context, /bookingId/)
  assert.match(drift.context, /returns id/)
  assert.match(drift.options.find(option => option.correct).text, /service response.*published response schema/)
  assert(drift.options.some(option => !option.correct && /canned mock/.test(option.text)))
  const capacity = lookup.get('concept-scaling-limits-2')
  assert.match(capacity.context, /Twenty.*100.*200/)
  assert.match(capacity.options.find(option => option.correct).text, /aggregate database concurrency/)
  const hosting = lookup.get('concept-cloud-model-2')
  assert.match(hosting.context, /20 minutes.*five minutes/)
  assert.match(hosting.options.find(option => option.correct).text, /does not fit one invocation on B without redesign/)
})

function startWith(first, bank, second) {
  const session = createSession(bank, [3], 30, {}, () => 0.4, 100)
  const initial = second ? [first, second] : [first]
  session.questions = [...initial, ...bank.filter(question => question.level === 3 && !initial.some(item => item.id === question.id)).slice(0, 30 - initial.length)].map(question => ({
    id: question.id, order: question.options.map(option => option.id).toReversed(), snapshot: structuredClone(question)
  }))
  return session
}

test('new scenarios preserve old snapshots, recover legacy situations, and separate replacement learning history', () => {
  const previousBank = questions.map(question => question.legacyQuestion || question)
  const old = previousBank.find(question => question.id === 'concept-retry-safety-4')
  const revised = questions.find(question => question.replaces === old.id)
  const stable = questions.find(question => question.id === 'concept-ci-pipeline-1')
  let progress = emptyProgress()
  progress.active = startWith(old, previousBank, stable.legacyQuestion)
  progress.active.selected = correctIds(old)
  progress = submitAnswer(progress, previousBank, 200)
  progress.active = nextQuestion(progress.active)
  // Retain a recorded mistake for an equivalent objective whose ID stays stable.
  progress.history[stable.id] = { attempts: 1, correct: 0, lastCorrect: false, lastAt: 50 }
  progress = archiveSession(progress, 300)
  const exported = JSON.stringify(progress)
  const restored = restoreProgress(exported, questions)
  assert.deepEqual(restored, progress)
  const archived = reviewItems(restored.sessions[0], questions)[0]
  assert.equal(archived.question.context, old.context)
  assert.notEqual(archived.question.context, revised.context)
  assert.deepEqual(archived.options.map(option => option.id), progress.active.questions[0].order)
  assert.deepEqual(archived.selected, correctIds(old))
  assert.equal(restored.history[revised.id], undefined)
  const legacy = JSON.parse(exported)
  delete legacy.sessions
  delete legacy.active.sessionId
  delete legacy.active.endedAt
  for (const item of legacy.active.questions) delete item.snapshot
  const recovered = restoreProgress(JSON.stringify(legacy), questions)
  assert.equal(recovered.sessions.length, 1)
  const recoveredFirst = reviewItems(recovered.sessions[0], questions)[0]
  assert.equal(recoveredFirst.question.id, old.id)
  assert.equal(recoveredFirst.question.context, old.context)
  assert.deepEqual(recoveredFirst.question.options, old.options)
  assert.equal(recoveredFirst.status, 'correct')
  assert.equal(recovered.history[revised.id], undefined)
  // Same-ID cases also recover their former situation, not the new authored one.
  const recoveredStable = reviewItems(recovered.sessions[0], questions).find(item => item.id === stable.id)
  assert.equal(recoveredStable.question.context, stable.legacyQuestion.context)
  assert.notEqual(recoveredStable.question.context, stable.context)
  const archiveBefore = JSON.stringify(recovered.sessions)
  recovered.active = startWith(revised, questions)
  recovered.active.selected = correctIds(revised)
  const graded = submitAnswer(recovered, questions, 400)
  assert.equal(graded.history[old.id].attempts, 1)
  assert.equal(graded.history[revised.id].attempts, 1)
  assert.equal(JSON.stringify(graded.sessions), archiveBefore)
  assert(selectQuestions(questions, [3], 30, graded.history, () => 0.4).some(item => item.id === stable.id))
  assert.deepEqual(restoreProgress(JSON.stringify(graded), questions), graded)
})

test('new lifecycle cases state the helper, network and failure boundaries under assessment', () => {
  const lookup = new Map(questions.map(question => [question.id, question]))
  const endpoint = lookup.get('concept-docker-network-1')
  assert.match(endpoint.context, /separate network namespaces/)
  assert.match(endpoint.context, /15432:5432/)
  assert.equal(endpoint.options.find(option => option.correct).text, 'db:5432')
  const reconnect = lookup.get('concept-docker-network-4-v2')
  assert.match(reconnect.context, /address changes.*connections.*close/)
  const transfer = lookup.get('concept-transaction-transfer-2')
  assert.match(transfer.context, /Credit rejects but leaves this adapter’s transaction usable/)
  assert.match(transfer.code, /catch \(error\) \{\n    await client.query\('COMMIT'\)/)
  const session = lookup.get('concept-transaction-transfer-3')
  assert.match(session.context, /All calls.*succeed/)
  assert.match(session.options.find(option => option.correct).text, /same borrowed client/)
  const staleFill = lookup.get('concept-cache-aside-4-v2')
  assert.match(staleFill.context, /captures the old source value.*invalidates.*before.*resumes/)
  assert(staleFill.options.some(option => !option.correct && /TTL alone guarantees/.test(option.text)))
  const handler = lookup.get('concept-serverless-retry-5-v2')
  assert.match(handler.context, /permits freezing.*handler.*promise settles/)
  assert.match(handler.runtime, /in-memory demonstration/)
  const cleanup = lookup.get('concept-graceful-shutdown-5-v2')
  assert.match(cleanup.code, /shutdownPromise \?\?= performCleanup/)
  assert.match(cleanup.context, /No code resets shutdownPromise/)
})

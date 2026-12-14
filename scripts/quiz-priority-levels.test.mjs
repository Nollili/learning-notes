import assert from 'node:assert/strict'
import test from 'node:test'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'
import { scenarioCases } from '../docs/.vitepress/data/quiz/scenario-cases.mjs'
import { traceChoices } from '../docs/.vitepress/data/quiz/trace-choices.mjs'
import { emptyProgress, createSession, submitAnswer, archiveSession, restoreProgress, reviewItems } from '../docs/.vitepress/lib/quiz-session.mjs'

const run = promisify(execFile)
const priority = questions.filter(q => q.level <= 2)
const get = (family, number) => scenarioCases[family][number - 1]

test('priority levels contain no generic trace alternatives or rotated concept fallback', () => {
  assert.equal(priority.length, 490)
  assert.equal(priority.filter(q => q.level === 1).length, 265)
  assert.equal(priority.filter(q => q.level === 2).length, 225)
  assert.equal(priority.filter(q => q.category === 'Code output').length, 290)
  assert.equal(priority.filter(q => q.category === 'Reasoning').length, 200)
  for (const q of priority) {
    if (q.category === 'Code output') {
      assert(Object.hasOwn(traceChoices, q.id.slice(6)), q.id)
      assert(q.options.every(o => !/At log \d|Follow the execution walkthrough/.test(o.explanation)), q.id)
    } else {
      assert(scenarioCases[q.family], q.id)
      assert(q.objective && q.contentRevision === 2, q.id)
      assert(!q.prompt.includes('Which conclusion'), q.id)
    }
  }
})

// Files are split only where the authored presentation explicitly marks distinct
// modules. Never execute concatenated CommonJS modules as though they were one.
function splitModules(code) {
  const lines = code.split('\n')
  const files = {}
  let current
  for (const line of lines) {
    const marker = line.match(/^\/\/ ([\w.-]+\.(?:cjs|mjs))(?: \(separate file\))?$/)
    if (marker) { current = marker[1]; files[current] = '' }
    else if (current) files[current] += `${line}\n`
  }
  return files
}

test('all priority presentations parse in their stated language and multi-file modules execute separately', async () => {
  const root = await mkdtemp(join(tmpdir(), 'quiz-priority-'))
  const moduleOutcomes = {
    'esm-bindings-1': '1', 'esm-bindings-3': 'running', 'esm-bindings-4': '4', 'esm-bindings-5': '5',
    'module-cache-1': 'evaluate settings', 'module-cache-2': 'true', 'module-cache-3': '1',
    'module-cache-4': 'evaluate shared', 'module-cache-5': '1 true'
  }
  let checked = 0
  try {
    for (const q of priority.filter(q => q.category === 'Reasoning' && q.code)) {
      const id = `${q.family}-${scenarioCases[q.family].findIndex(item => item.objective === q.objective) + 1}`
      if (q.language === 'json') { JSON.parse(q.code); checked++; continue }
      const dir = await mkdtemp(join(root, 'case-'))
      if (['esm-bindings', 'module-cache'].includes(q.family)) {
        const files = splitModules(q.code)
        assert(Object.keys(files).length >= 2, q.id)
        for (const [file, code] of Object.entries(files)) {
          await writeFile(join(dir, file), code)
          await run(process.execPath, ['--check', join(dir, file)], { timeout: 5000 })
        }
        const entry = join(dir, q.family === 'esm-bindings' ? 'app.mjs' : 'app.cjs')
        if (id === 'esm-bindings-2') {
          await assert.rejects(run(process.execPath, [entry], { timeout: 5000 }), error => {
            assert.match(error.stderr, /TypeError: Assignment to constant variable/)
            return true
          })
        } else {
          const result = await run(process.execPath, [entry], { timeout: 5000 })
          assert.equal(result.stdout.trimEnd(), moduleOutcomes[id], id)
          assert.equal(result.stderr, '', id)
        }
      } else {
        const path = join(dir, 'example.cjs')
        await writeFile(path, q.code)
        await run(process.execPath, ['--check', path], { timeout: 5000 })
      }
      checked++
    }
    assert.equal(checked, 144)
  } finally { await rm(root, { recursive: true, force: true }) }
})

test('priority demonstrations distinguish queued reactions, shared state and returned values on Node 24', async () => {
  const outcomes = [
    ['promise-executor', 1, 'executor\ncaller'], ['promise-executor', 2, 'sync\nready'],
    ['promise-executor', 3, 'ok'], ['promise-executor', 4, 'start\ntail\ncaller\n7'],
    ['promise-executor', 5, 'build\ntail\nsync\nfirst'],
    ['await-control', 1, 'start\ncaller\nresume'], ['await-control', 2, 'false'],
    ['buffer-bytes', 1, '2\n1'], ['buffer-bytes', 5, 'é', '\nconsole.log(text);'],
    ['this-binding', 2, 'TypeError'], ['object-spread', 1, '4'],
    ['object-spread', 4, '9 3 false', '\nconsole.log(original.options.attempts, copy.options.attempts, original.options === copy.options);'],
    ['object-spread', 5, '1 true false true', '\nconsole.log(source.settings.retries, source.settings.nested.enabled, source.settings === copy.settings, source.settings.nested === copy.settings.nested);'],
    ['closures', 4, 'true false', "\nconsole.log(rule.check({ role: 'reviewer' }), rule.check({ role: 'author' }));"],
    ['closures', 5, 'false false'],
    ['promise-aggregation', 1, 'start A\nstart B\nstart C\nfinish A\nfinish B\nfinish C'],
    ['promise-aggregation', 3, 'finish C\nB'],
    ['event-emission', 3, 'A\nB\nC\nD\nA\nB'],
    ['tick-queues', 1, 'tail\ntick\npromise'], ['tick-queues', 4, 'start\nend\ntick\npromise'],
    ['url-parsing', 1, 'a&b'], ['http-body', 1, 'SyntaxError\nSyntaxError\nSyntaxError'],
    ['abort-work', 1, 'AbortError']
  ]
  for (const [family, number, expected, suffix = ''] of outcomes) {
    const { stdout, stderr } = await run(process.execPath, ['--input-type=commonjs', '--eval', get(family, number).code + suffix], { timeout: 5000 })
    assert.equal(stdout.trimEnd(), expected, `${family}-${number}`)
    assert.equal(stderr, '', `${family}-${number}`)
  }
})

test('callback and HTTP fallthrough repairs prevent the demonstrated extra work', () => {
  const callback = get('callback-errors', 1)
  function invoke(code) {
    const events = []
    new Function('reportError', 'useSettings', `${code}\nonRead(new Error('missing'), undefined);`)(
      error => events.push(error.message), value => events.push(value))
    return events
  }
  assert.deepEqual(invoke(callback.code), ['missing', undefined])
  assert.deepEqual(invoke(callback.code.replace('if (err) reportError(err);', 'if (err) return reportError(err);')), ['missing'])
  const middleware = get('middleware-next', 1)
  function check(code) {
    const events = []
    const res = { status(value) { events.push(value); return this }, send() { events.push('sent') } }
    new Function('req', 'res', 'next', `${code}\nrequireUser(req, res, next);`)({}, res, () => events.push('next'))
    return events
  }
  assert.deepEqual(check(middleware.code), [401, 'sent', 'next'])
  assert.deepEqual(check(middleware.code.replace('if (!req.user) res.', 'if (!req.user) return res.')), [401, 'sent'])
})

test('priority objective replacement preserves archived snapshots and keeps old attempts separate', () => {
  const replacement = questions.find(q => q.id === 'concept-closures-4-v2')
  const stable = questions.find(q => q.id === 'concept-environment-2')
  const old = replacement.legacyQuestion
  const previous = questions.map(q => q.legacyQuestion || q)
  let progress = emptyProgress()
  progress.active = createSession(previous, [1, 2], 30, {}, () => 0.4, 100)
  progress.active.questions[0] = { id: old.id, order: old.options.map(o => o.id), snapshot: structuredClone(old) }
  progress.active.selected = old.options.filter(o => o.correct).map(o => o.id)
  progress = submitAnswer(progress, previous, 200)
  progress = archiveSession(progress, 300)
  const exported = JSON.stringify(progress)
  const restored = restoreProgress(exported, questions)
  const first = reviewItems(restored.sessions[0], questions)[0]
  assert.equal(first.question.context, old.context)
  assert.deepEqual(first.question.options, old.options)
  assert.equal(first.status, 'correct')
  assert.equal(restored.history[replacement.id], undefined)
  assert.equal(restored.history[old.id].attempts, 1)
  assert.equal(stable.id, stable.legacyQuestion.id)
  const legacy = JSON.parse(exported)
  delete legacy.sessions
  delete legacy.active.sessionId
  delete legacy.active.endedAt
  for (const item of legacy.active.questions) delete item.snapshot
  const recovered = restoreProgress(JSON.stringify(legacy), questions)
  const recoveredFirst = reviewItems(recovered.sessions[0], questions)[0]
  assert.equal(recoveredFirst.question.context, old.context)
  assert.equal(recoveredFirst.status, 'correct')
})

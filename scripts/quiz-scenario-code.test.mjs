import assert from 'node:assert/strict'
import test from 'node:test'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'
import { scenarioCases } from '../docs/.vitepress/data/quiz/scenario-cases.mjs'

const run = promisify(execFile)
// Verification data is deliberately absent from the student question payload.
const outcomes = {
  'serverless-reuse-1': 'create client\nA\nB',
  'serverless-reuse-2': 'undefined\norder-17',
  'serverless-reuse-3': 'Ada\nAda',
  'serverless-reuse-4': 'old\nold',
  'serverless-reuse-5': 'create client\nA\nB\ncreate client\nC',
  'serverless-retry-1': 'charge payment-17\ncharge payment-17',
  'serverless-retry-2': 'charge attempt-a\ncharge attempt-b',
  'serverless-retry-3': 'attempt 1\nattempt 2\nattempt 3\nfailed-jobs',
  'serverless-retry-4': 'crash before marker\ncrash before marker\neffects 2',
  'serverless-retry-5': 'accepted\neffect',
  'cache-aside-1': '10\n10',
  'cache-aside-2': 'cache unavailable',
  'cache-aside-3': 'database reads 5',
  'cache-aside-4': 'source 20 cache 10',
  'graceful-shutdown-5': 'true\ncleanup starts 1\nrejected,rejected\ntrue'
}

// Runs only maintained local demonstrations. Database/lifecycle adapters are
// illustrative and syntax-checked, not presented as live integration evidence.
test('new scenario snippets match their own presentation and Node 24 verification contract', async () => {
  assert.equal(process.versions.node.split('.')[0], '24')
  const entries = Object.entries(scenarioCases).flatMap(([family, cases]) => cases.flatMap((item, index) =>
    item.code && questions.some(q => q.family === family && q.level === 3) ? [{ id: `${family}-${index + 1}`, family, item }] : []))
  assert.equal(entries.length, 31)
  const verified = new Set()
  const counts = { executed: 0, syntax: 0, json: 0, dockerfile: 0 }
  for (const { id, family, item } of entries) {
    const question = questions.find(question => question.family === family && question.objective === item.objective)
    assert.equal(question.code, item.code, id)
    assert.equal(question.runtime, item.runtime, id)
    assert.equal(question.language, item.language, id)
    assert(!('output' in question), id)
    assert(!('files' in question), id)
    assert(!('expectedOutput' in question), id)
    if (item.language === 'json') {
      assert.doesNotThrow(() => JSON.parse(item.code), id)
      counts.json++
      continue
    }
    if (item.language === 'dockerfile') {
      // Reviewed against Docker's layer/build-secret documentation. No Docker
      // engine build is run by this test, so do not claim syntax/build execution.
      assert.equal(id, 'docker-image-2')
      counts.dockerfile++
      continue
    }
    const dir = await mkdtemp(join(tmpdir(), 'quiz-scenario-'))
    try {
      const path = join(dir, 'example.cjs')
      await writeFile(path, item.code)
      await run(process.execPath, ['--check', path], { cwd: dir, timeout: 5000 })
      if (Object.hasOwn(outcomes, id)) {
        assert.match(item.runtime, /standalone CommonJS/, id)
        const result = await run(process.execPath, [path], { cwd: dir, timeout: 5000, maxBuffer: 64 * 1024 })
        assert.equal(result.stdout.trimEnd(), outcomes[id], id)
        assert.equal(result.stderr, '', id)
        verified.add(id)
        counts.executed++
      } else {
        assert.match(item.runtime, /Illustrative/, id)
        counts.syntax++
      }
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  }
  assert.deepEqual([...verified].sort(), Object.keys(outcomes).sort())
  assert.deepEqual(counts, { executed: 15, syntax: 11, json: 4, dockerfile: 1 })
})

test('concrete request-state, deduplication and cache repairs change the demonstrated result', async () => {
  const changes = [
    ['serverless-retry', 2, 'chargeOnce(event.invocationId)', 'chargeOnce(event.operationId)', 'charge op-17\nduplicate op-17'],
    ['serverless-reuse', 3, 'async function handler(event) {', 'async function handler(event) {\n  let currentUser;', 'Ada\nundefined'],
    ['cache-aside', 1, 'databasePrice = 20;', "databasePrice = 20;\n  cache.delete('product');", '10\n20']
  ]
  for (const [family, number, before, after, expected] of changes) {
    const example = scenarioCases[family][number - 1]
    assert(example.code.includes(before), `${family}-${number}`)
    const { stdout, stderr } = await run(process.execPath, ['--input-type=commonjs', '--eval', example.code.replace(before, after)], { timeout: 5000 })
    assert.equal(stdout.trimEnd(), expected, family)
    assert.equal(stderr, '', family)
  }
})

test('the declared transaction adapter demonstrates partial commit versus rollback and failure propagation', async () => {
  const question = questions.find(question => question.id === 'concept-transaction-transfer-2')
  assert.match(question.context, /leaves this adapter’s transaction usable/)
  function adapter() {
    const state = { balance: 100, pending: 0, events: [] }
    return {
      state,
      async query(operation) {
        state.events.push(operation)
        if (operation === 'COMMIT') { state.balance += state.pending; state.pending = 0 }
        if (operation === 'ROLLBACK') state.pending = 0
      },
      async debit() { state.events.push('debit'); state.pending -= 10 },
      async credit() { state.events.push('credit'); throw new Error('credit failed') }
    }
  }
  // Executes maintained illustrative source with exactly the supplied adapter
  // contract, not arbitrary student code and not a real database integration.
  const execute = (code, client) => new Function('client', `${code}\nreturn transfer(client);`)(client)
  const original = adapter()
  await execute(question.code, original)
  assert.equal(original.state.balance, 90)
  assert.deepEqual(original.state.events, ['BEGIN', 'debit', 'credit', 'COMMIT'])
  const before = "} catch (error) {\n    await client.query('COMMIT');\n  }"
  const after = "} catch (error) {\n    await client.query('ROLLBACK');\n    throw error;\n  }"
  assert(question.code.includes(before))
  const repaired = adapter()
  await assert.rejects(execute(question.code.replace(before, after), repaired), /credit failed/)
  assert.equal(repaired.state.balance, 100)
  assert.deepEqual(repaired.state.events, ['BEGIN', 'debit', 'credit', 'ROLLBACK'])
})

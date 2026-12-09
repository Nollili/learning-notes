import assert from 'node:assert/strict'
import test from 'node:test'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'

const run = promisify(execFile)
// These counterfactuals are controlled changes to repository-owned examples,
// never student input. Each models the specific misconception in one option.
const counterfactuals = [
  ['array-operations-3', '.map(x => x * 2)', '.forEach(x => x * 2)', '(no output)', /map returns/, true],
  ['array-operations-5', '.sort()', '.sort((a, b) => a - b)', '2,3,10\n2', /comparator/],
  ['array-operations-10', '.reverse()', '.toReversed()', 'false\n1,2', /copying reversal/],
  ['buffer-values-5', 'Buffer.from(a)', 'a.subarray()', '9\n9', /copies/],
  ['buffer-values-6', 'a.subarray(0, 1)', 'Buffer.from(a.subarray(0, 1))', '1\n1', /shared view/],
  ['buffer-values-9', "Buffer.from('4142', 'hex')", "Buffer.from('4142')", '4142\n4', /hex/],
  ['generator-steps-4', "return 'c'", "yield 'c'", 'a\nb\nc\ndone', /completion value/],
  ['generator-steps-6', "yield* ['a', 'b']", "yield ['a', 'b']", "[ 'a', 'b' ]\ntail\nundefined", /Delegation/],
  ['function-receiver-7', 'read: a.read', 'read: a.read.bind(a)', 'a\na', /without binding/],
  ['lexical-capture-4', 'let i = 0', 'var i = 0', '3,3,3\n3', /per-iteration/],
  ['promise-chains-2', 'console.log(x);\n}', 'console.log(x);\n  return x;\n}', 'sync\na\na', /without returning/],
  ['promise-chains-9', "then(console.log('registered'))", "then(() => console.log('registered'))", 'sync\nregistered\nundefined', /argument/],
  ['finally-outcomes-2', ".finally(() => 'replacement')", ".then(() => 'replacement')", 'sync\nreplacement', /normal return/],
  ['async-catch-2', "return Promise.reject('bad')", "return await Promise.reject('bad')", 'sync\ninner', /awaiting/]
]

test('specific wrong options correspond to reproducible API and control-flow misconceptions on Node 24', async () => {
  assert.equal(process.versions.node.split('.')[0], '24')
  for (const [id, before, after, wrongOutput, mechanism, throws] of counterfactuals) {
    const question = questions.find(question => question.id === `trace-${id}`)
    assert(question, id)
    assert(question.code.includes(before), `Counterfactual no longer matches ${id}`)
    const option = question.options.find(option => !option.correct && option.text === wrongOutput)
    assert(option, `Missing focused distractor: ${id}`)
    assert.match(option.explanation, mechanism, id)
    const original = await run(process.execPath, ['--input-type=commonjs', '--eval', question.code], { timeout: 5000 })
    const normalize = value => value.trimEnd().split('\n').map(line => line || '(empty line)').join('\n')
    assert.equal(normalize(original.stdout), question.options.find(option => option.correct).text, id)
    let changed
    try {
      changed = await run(process.execPath, ['--input-type=commonjs', '--eval', question.code.replace(before, after)], { timeout: 5000 })
      assert(!throws, `Expected a failing void-returning operation in ${id}`)
    } catch (error) {
      if (!throws) throw error
      assert.match(error.stderr, /TypeError/)
      changed = error
    }
    assert.equal(changed.stdout.trimEnd() || '(no output)', wrongOutput, id)
  }
})

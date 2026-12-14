import assert from 'node:assert/strict'
import test from 'node:test'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { concepts } from '../docs/.vitepress/data/quiz/concepts.mjs'
import { scenarioCases } from '../docs/.vitepress/data/quiz/scenario-cases.mjs'
import { conceptExamples, proseOnlyFamilies } from '../docs/.vitepress/data/quiz/concept-examples.mjs'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'

const run = promisify(execFile)

test('legacy presentation sources cover every concept family and remain recoverable', () => {
  const reviewed = [...Object.keys(conceptExamples), ...proseOnlyFamilies]
  assert.equal(new Set(reviewed).size, reviewed.length)
  assert.deepEqual([...reviewed].sort(), concepts.map(concept => concept.id).sort())
  for (const [family, example] of Object.entries(conceptExamples)) {
    const variants = questions.filter(question => question.id.startsWith(`concept-${family}-`))
    assert.equal(variants.length, 5)
    assert(example.code.trim() && example.runtime && example.context)
    for (const question of variants) {
      const source = question.legacyQuestion || question
      assert.equal(source.code, example.code)
      assert.equal(source.context, example.context)
      assert.equal(source.runtime, example.runtime)
      assert.equal(question.category, 'Reasoning')
      assert(!('output' in question), 'Verification outputs must not be part of the question payload')
      assert(!('files' in question), 'Execution fixtures must not be part of the question payload')
    }
  }
  assert.equal(questions.length, 1000)
  assert.equal(questions.filter(question => question.category === 'Code output').length, 400)
})

test('legacy concept forms retain authored choices, while revised scenarios retain their recovery source', () => {
  for (const concept of concepts) {
    const variants = questions.filter(question => question.family === concept.id && question.category === 'Reasoning')
    for (const question of variants) {
      const sourceQuestion = scenarioCases[concept.id] ? question.legacyQuestion : question
      assert(sourceQuestion, question.id)
      for (const option of sourceQuestion.options) {
        const source = option.id.startsWith('t') ? concept.yes : concept.no
        const original = source[Number(option.id.slice(1))]
        assert.equal(option.text, original.text)
        assert.equal(option.explanation, original.explanation)
        assert.equal(option.correct, option.id.startsWith('t'))
      }
    }
  }
})

test('standalone concept snippets produce the specified outcomes, and illustrative snippets are well formed', async () => {
  assert.equal(process.versions.node.split('.')[0], '24', 'Verify runtime-specific examples on Node 24.')
  const entries = Object.entries(conceptExamples)
  let cursor = 0
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (cursor < entries.length) {
      const [id, example] = entries[cursor++]
      if (example.language === 'json') {
        assert.doesNotThrow(() => JSON.parse(example.code), id)
        continue
      }
      if (example.language === 'sql') continue // SQL is an explicitly illustrative query, not an installed database.
      const dir = await mkdtemp(join(tmpdir(), 'quiz-context-'))
      try {
        if (!example.files) {
          await writeFile(join(dir, 'example.mjs'), example.code)
          await run(process.execPath, ['--check', 'example.mjs'], { cwd: dir, timeout: 5000 })
          continue
        }
        for (const [name, code] of Object.entries(example.files)) await writeFile(join(dir, name), code)
        const env = { ...process.env, ...example.env }
        for (const key of example.unsetEnv || []) delete env[key]
        let result
        let exitCode = 0
        try {
          result = await run(process.execPath, [example.entry, ...(example.args || [])], {
            cwd: dir, env, timeout: 5000, maxBuffer: 64 * 1024
          })
        } catch (error) {
          if (typeof error.code !== 'number') throw error
          result = error
          exitCode = error.code
        }
        assert.equal(exitCode, example.exitCode || 0, `${id}: exit status`)
        const allowed = Array.isArray(example.output) ? example.output : [example.output]
        assert(allowed.includes(result.stdout), `${id}: unexpected output ${JSON.stringify(result.stdout)}`)
        if (example.stderrIncludes) assert(result.stderr.includes(example.stderrIncludes), `${id}: expected error`)
        else assert.equal(result.stderr, '', `${id}: unexpected stderr`)
      } finally {
        await rm(dir, { recursive: true, force: true })
      }
    }
  }))
})

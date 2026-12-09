import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { traceFamilies } from '../docs/.vitepress/data/quiz/traces.mjs'

const run = promisify(execFile)
const target = new URL('../docs/.vitepress/data/quiz/trace-results.json', import.meta.url)
const update = process.argv.includes('--update')
if (process.versions.node.split('.')[0] !== '24') throw new Error('Verify these runtime-specific questions using Node 24.')
const expected = update ? {} : JSON.parse(await readFile(target, 'utf8'))
const cases = traceFamilies.flatMap(family => family.cases.map((code, index) => ({ id: `${family.id}-${index + 1}`, code })))
let cursor = 0
const actual = {}
await Promise.all(Array.from({ length: 6 }, async () => {
  while (cursor < cases.length) {
    const { id, code } = cases[cursor++]
    // Only executes maintained repository fixtures, never browser/student input.
    const { stdout, stderr } = await run(process.execPath, ['--input-type=commonjs', '--eval', code], {
      timeout: 5000, maxBuffer: 64 * 1024, cwd: fileURLToPath(new URL('../', import.meta.url))
    })
    if (stderr) throw new Error(`${id}: unexpected stderr: ${stderr}`)
    actual[id] = stdout.replace(/\r?\n$/, '')
    if (!actual[id]) throw new Error(`${id}: missing output`)
    if (!update && actual[id] !== expected[id]) throw new Error(`${id}: output mismatch\nExpected: ${expected[id]}\nActual: ${actual[id]}`)
  }
}))
if (update) {
  const ordered = Object.fromEntries(cases.map(({ id }) => [id, actual[id]]))
  await writeFile(target, JSON.stringify(ordered, null, 2) + '\n')
} else if (Object.keys(expected).length !== cases.length) throw new Error('Stale trace fixture count')
console.log(`Verified ${cases.length} standalone output questions on Node ${process.versions.node}.`)

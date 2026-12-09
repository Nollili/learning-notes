import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import { questions } from '../docs/.vitepress/data/quiz/bank.mjs'
import { quizPagePath, quizStudyPath } from '../docs/.vitepress/lib/quiz-links.mjs'
import { mistakeTopics } from '../docs/.vitepress/lib/quiz-session.mjs'

test('quiz links use the published HTML route and preserve fragments', () => {
  assert.equal(quizPagePath('core-javascript'), '/node-js/tech-check/core-javascript.html')
  assert.equal(quizPagePath('requirements#r150'), '/node-js/tech-check/requirements.html#r150')
  assert.equal(quizPagePath('core-javascript.html#t26-q03'), '/node-js/tech-check/core-javascript.html#t26-q03')
  assert.equal(quizPagePath('check-yourself'), '/node-js/tech-check/check-yourself.html')
  assert.equal(quizPagePath('core-javascript#t26-q03', true), '/node-js/tech-check/core-javascript#t26-q03')
})

test('every quiz study destination exists and Core JavaScript targets written sections', () => {
  for (const question of questions) {
    const path = quizStudyPath(question)
    const [page, fragment] = path.split('#')
    const sourcePath = `docs${page.replace(/\.html$/, '.md')}`
    assert(fs.existsSync(sourcePath), path)
    if (question.lesson === 'core-javascript') {
      assert(fragment, `Missing section: ${question.family}`)
      const source = fs.readFileSync(sourcePath, 'utf8')
      assert(source.includes(`<!-- tech-check: ${fragment};`) || source.includes(`{#${fragment}}`), path)
    }
  }
  const closure = questions.find(question => question.family === 'lexical-capture')
  assert.equal(quizStudyPath(closure), '/node-js/tech-check/core-javascript.html#t26-q03')
  const arrays = questions.find(question => question.family === 'array-operations')
  assert.equal(quizStudyPath(arrays), '/node-js/tech-check/core-javascript.html#refresher-arrays')
})

test('missed-topic study links retain the first missed question’s section', () => {
  const question = questions.find(item => item.family === 'closures')
  const session = {
    questions: [{ id: question.id, order: question.options.map(option => option.id) }],
    answers: [{ id: question.id, selected: [question.options.find(option => !option.correct).id], correct: false }]
  }
  const [topic] = mistakeTopics(session, questions)
  assert.equal(quizStudyPath(topic), quizStudyPath(question))
})

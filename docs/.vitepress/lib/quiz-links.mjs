// Match VitePress's published Markdown URLs, including when a link opens a new
// tab and bypasses client-side routing. Keep fragments after the .html suffix.
export function quizPagePath(page, cleanUrls = false) {
  const [name, fragment] = page.split('#')
  const path = cleanUrls ? name.replace(/\.html$/, '') : name.endsWith('.html') ? name : `${name}.html`
  return `/node-js/tech-check/${path}${fragment ? `#${fragment}` : ''}`
}

const coreJavascriptSections = {
  'call-stack': 'refresher-functions',
  'lexical-capture': 't26-q03',
  closures: 't26-q03',
  'function-receiver': 't26-q02',
  'this-binding': 't26-q02',
  'object-aliases': 't26-q01',
  'object-spread': 't26-q01',
  'object-descriptors': 'refresher-objects',
  'array-operations': 'refresher-arrays',
  'coercion-control': 'refresher-coercion',
  'collection-identity': 'refresher-collections'
}

export function quizStudyPath(question, cleanUrls = false) {
  const fragment = question.lesson === 'core-javascript' ? coreJavascriptSections[question.family] : undefined
  return quizPagePath(`${question.lesson}${fragment ? `#${fragment}` : ''}`, cleanUrls)
}

// Presentations are deliberately selected per situation, never inherited from a
// family's former shared example. These are reasoning prompts, not output keys.
export function addFoundationPresentations(scenarioCases) {
  const set = (family, number, code, runtime = 'Illustrative Node.js 24 CommonJS snippet · read the stated scenario; not a production integration', language = 'javascript') => {
    Object.assign(scenarioCases[family][number - 1], { code, runtime, language })
  }
  set('cli-arguments', 1, `// app.cjs; launch: node app.cjs --mode preview
const applicationArgs = process.argv.slice(2);`)
  set('cli-arguments', 2, `// app.cjs; launch: node app.cjs --mode production
console.log(process.argv.slice(2));
console.log(process.env.mode);`)
  set('cli-arguments', 3, `// export.cjs; launch: node export.cjs --format yaml
const args = process.argv.slice(2);
const format = args[args.indexOf('--format') + 1];`)
  set('cli-arguments', 4, `// task.cjs; launch: node task.cjs --limit 20
const args = process.argv.slice(2);
const rawLimit = args[1];`)
  set('cli-arguments', 5, `// retry.cjs; launch: node retry.cjs --retries -1
const args = process.argv.slice(2);
const rawRetries = args[1];`)
  set('esm-bindings', 1, `// counter.mjs
export let count = 0;
export function increment() { count += 1; }

// app.mjs (separate file)
import { count as currentCount, increment as incrementCount } from './counter.mjs';
incrementCount();
console.log(currentCount);`, 'Node.js 24 · two separate ES-module files shown; run app.mjs')
  set('esm-bindings', 2, `// settings.mjs
export let mode = 'preview';

// app.mjs (separate file)
import { mode as importedMode } from './settings.mjs';
importedMode = 'live';`, 'Node.js 24 · two separate ES-module files shown; app.mjs intentionally attempts an invalid import assignment')
  set('esm-bindings', 3, `// state.mjs
export let status = 'idle';
export function start() { status = 'running'; }

// app.mjs (separate file)
import { status as currentStatus, start as startState } from './state.mjs';
startState();
console.log(currentStatus);`, 'Node.js 24 · two separate ES-module files shown; run app.mjs')
  set('esm-bindings', 4, `// total.mjs
export let total = 2;
export function add() { total += 1; }

// app.mjs (separate file)
import { total as currentTotal, add as addOne } from './total.mjs';
addOne();
addOne();
console.log(currentTotal);`, 'Node.js 24 · two separate ES-module files shown; run app.mjs')
  set('esm-bindings', 5, `// model.mjs
export let model = { count: 0 };
export function replace() { model = { count: 5 }; }

// app.mjs (separate file)
import { model as currentModel, replace as replaceModel } from './model.mjs';
replaceModel();
console.log(currentModel.count);`, 'Node.js 24 · two separate ES-module files shown; run app.mjs')
  set('npm-scripts', 1, `{
  "scripts": { "test": "jest" },
  "devDependencies": { "jest": "^29.7.0" }
}`, 'Illustrative package.json · development dependencies are installed in the scenario', 'json')
  set('npm-scripts', 2, `// Current check: the failure is printed, but no failure status is set.
console.log('failed');
process.exitCode = 0;`)
  set('npm-scripts', 3, `{
  "scripts": { "check": "formatter-check" },
  "devDependencies": {}
}`, 'Illustrative package.json · formatter-check exists only globally on one developer’s machine', 'json')
  set('npm-scripts', 4, `{
  "scripts": { "test": "runner" },
  "devDependencies": { "runner": "1.0.0" }
}`, 'Illustrative package.json · runner is the supplied scenario tool, installed locally; exits 1 on failure', 'json')
  set('npm-scripts', 5, `{
  "scripts": { "test": "jest" },
  "devDependencies": { "jest": "^29.7.0" }
}`, 'Illustrative package.json · compare installation including devDependencies with omission of them', 'json')
  set('promise-executor', 1, `new Promise(resolve => {
  console.log('executor');
  resolve(1);
});
console.log('caller');`)
  set('promise-executor', 2, `Promise.resolve('ready').then(console.log);
console.log('sync');`)
  set('promise-executor', 3, `const result = new Promise((resolve, reject) => {
  resolve('ok');
  reject('bad');
});
result.then(console.log, console.log);`)
  set('promise-executor', 4, `const result = new Promise(resolve => {
  console.log('start');
  resolve(7);
  console.log('tail');
});
result.then(console.log);
console.log('caller');`)
  set('promise-executor', 5, `const result = new Promise((resolve, reject) => {
  console.log('build');
  resolve('first');
  console.log('tail');
  reject('later');
});
result.then(console.log, console.log);
console.log('sync');`)
  set('await-control', 1, `async function run() {
  console.log('start');
  await Promise.resolve();
  console.log('resume');
}
run();
console.log('caller');`)
  set('await-control', 2, `let ready = false;
async function prepare() {
  await 0;
  ready = true;
}
prepare();
console.log(ready);`)
  set('await-control', 3, `async function answer() { return 42; }
const result = answer();`)
  set('await-control', 4, `async function handler(ioPromise) {
  console.log('begin');
  await ioPromise;
  console.log('end');
}`, 'Illustrative Node.js function · ioPromise is the pending I/O promise supplied by the scenario')
  set('await-control', 5, `async function run() {
  const setup = { ready: true };
  await Promise.resolve();
  return 'done';
}
const result = run();
console.log('caller');`)
  set('buffer-bytes', 1, `const bytes = Buffer.from('é', 'utf8');
console.log(bytes.length);
console.log('é'.length);`)
  set('buffer-bytes', 2, `const bytes = Buffer.from('é', 'utf8');
const chunks = [bytes.subarray(0, 1), bytes.subarray(1)];`)
  set('buffer-bytes', 3, `const bytes = Buffer.from('é', 'utf8');
const chunks = [bytes.subarray(0, 1), bytes.subarray(1)];
const text = chunks.map(chunk => chunk.toString('utf8')).join('');`)
  set('buffer-bytes', 4, `const source = Buffer.from('é', 'utf8');
const first = source.subarray(0, 1);
const second = source.subarray(1);`)
  set('buffer-bytes', 5, `const { StringDecoder } = require('node:string_decoder');
const decoder = new StringDecoder('utf8');
const bytes = Buffer.from('é', 'utf8');
const text = decoder.write(bytes.subarray(0, 1))
  + decoder.write(bytes.subarray(1)) + decoder.end();`)
  set('timer-delay', 1, `setTimeout(() => console.log('timer'), 10);
// Synchronous application work keeps this stack busy beyond the delay.
// Its duration is a stated scenario assumption, not measured by this snippet.`)
  set('timer-delay', 2, `setTimeout(() => console.log('timer'), 0);
console.log('tail');`)
  set('timer-delay', 3, `setTimeout(() => console.log('timer'), 20);`)
  set('timer-delay', 4, `setTimeout(() => console.log('callback'), 5);
// The handler continues the stated 30 ms synchronous calculation here.`)
  set('timer-delay', 5, `const timer = setTimeout(() => console.log('housekeeping'), 20);
timer.unref();`)
  set('filesystem-async', 1, `const fs = require('node:fs');
function readExport(done) {
  fs.readFile('/data/export.csv', done);
}`, 'Illustrative Node.js adapter · deployment supplies the file; function is not invoked here')
  set('filesystem-async', 2, `function onRead(err, contents) {
  if (err) return reportError(err);
  sendContents(contents);
}`, 'Illustrative callback · reportError and sendContents are supplied by the application; failed read has no contents')
  set('filesystem-async', 3, `const { readFile } = require('node:fs/promises');
async function loadExports(paths) {
  return Promise.all(paths.map(path => readFile(path)));
}`, 'Illustrative Node.js adapter · supplied paths each refer to a 100 MB export; function is not invoked here')
  set('filesystem-async', 4, `const fs = require('node:fs');
function route(path, next, send) {
  fs.readFile(path, (err, contents) => {
    if (err) return next(err);
    send(contents);
  });
}`, 'Illustrative Node.js adapter · callbacks supplied by the application; function is not invoked here')
  set('basic-routing', 1, `// GET /bookings/abc matched /bookings/:id
const rawId = 'abc';
// Contract: a positive decimal integer is required.`)
  set('basic-routing', 2, `async function route(req, res, next) {
  try {
    const id = validateId(req.params.id);
    const booking = await findBooking(id);
    if (booking === null) return res.status(404).json({ error: 'Not found' });
    return res.json(booking);
  } catch (error) { next(error); }
}`, 'Illustrative HTTP adapter · validateId and findBooking are supplied; req/res/next follow the stated application contract')
  set('basic-routing', 3, `async function route(req, res) {
  const booking = await repository.findById(req.params.id);
  if (booking === null) {
    res.status(404).json({ error: 'Not found' });
    // Missing branch termination.
  }
  res.json(booking);
}`, 'Illustrative HTTP adapter · repository returns null in this scenario; response calls return normally')
  set('generator-control', 1, `function* items() {
  console.log('entered');
  yield 1;
}
const iterator = items();`)
  set('generator-control', 2, `function* items() {
  yield 'first';
  yield 'second';
  return 'finished';
}
const iterator = items();
iterator.next();
const second = iterator.next();`)
  set('generator-control', 3, `function* items() {
  yield 'item';
  return 'summary';
}
const iterator = items();
iterator.next();
const completion = iterator.next();`)
  set('generator-control', 4, `function* items() {
  console.log('begin');
  yield 10;
  console.log('resume');
  yield 20;
}
const iterator = items();
iterator.next();`)
  set('generator-control', 5, `function* items() {
  yield 'A';
  yield 'B';
  return 'C';
}
for (const value of items()) console.log(value);
const manual = items();
manual.next();
manual.next();
console.log(manual.next());`)
}

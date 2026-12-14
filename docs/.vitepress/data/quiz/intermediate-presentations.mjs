export function addIntermediatePresentations(bank) {
  const set = (family, number, code, runtime = 'Illustrative Node.js 24 CommonJS snippet · read the stated scenario') => Object.assign(bank[family][number - 1], { code, runtime, language: 'javascript' })
  set('tick-queues', 1, `process.nextTick(() => console.log('tick'));
Promise.resolve().then(() => console.log('promise'));
console.log('tail');`, 'Node.js 24 · standalone CommonJS file · top-level registration')
  set('tick-queues', 2, `const log = console.log;
process.nextTick(() => log('tick'));
Promise.resolve().then(() => log('promise'));`, 'Node.js 24 · standalone CommonJS file · top-level registration')
  set('tick-queues', 3, `function maintenance() {
  process.nextTick(maintenance);
}
// Proposed: maintenance();`, 'Illustrative Node.js 24 CommonJS proposal · do not invoke the unbounded loop')
  set('tick-queues', 4, `console.log('start');
process.nextTick(() => console.log('tick'));
Promise.resolve().then(() => console.log('promise'));
console.log('end');`, 'Node.js 24 · standalone CommonJS file · top-level registration')
  set('tick-queues', 5, `process.nextTick(() => console.log('startup tick'));
Promise.resolve().then(() => console.log('startup promise'));
function maintenance() { process.nextTick(maintenance); }
// Proposed addition: maintenance();`, 'Illustrative Node.js 24 CommonJS startup · do not start the unbounded maintenance proposal')
  set('timer-immediate', 1, `setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));`, 'Node.js 24 · standalone CommonJS file · top level outside I/O callbacks; no fixed relative-order assertion')
  set('timer-immediate', 2, `setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
console.log('final');`, 'Node.js 24 · standalone CommonJS file · top-level registration')
  set('timer-immediate', 3, `const fs = require('node:fs');
fs.readFile(__filename, () => {
  setImmediate(() => console.log('immediate'));
  setTimeout(() => console.log('timeout'), 0);
});`, 'Node.js 24 · standalone CommonJS file · schedule both callbacks inside this fs callback')
  set('timer-immediate', 4, `console.log('A');
setTimeout(() => console.log('B'), 0);
setImmediate(() => console.log('C'));
console.log('D');`, 'Node.js 24 · standalone CommonJS file · top-level registration; B/C order not specified')
  set('http-status', 1, `const body = { title: '', customerId: 'C17' };
// API contract: title must be a nonempty string; invalid input maps to 400.`)
  set('http-status', 3, `async function create(req, res) {
  if (!validTitle(req.body.title)) {
    res.status(400).json({ error: 'Invalid title' });
  }
  await repository.create(req.body);
}`, 'Illustrative HTTP adapter · validTitle and repository are supplied; response methods return normally')
  set('middleware-next', 1, `function requireUser(req, res, next) {
  if (!req.user) res.status(401).send('Sign in required');
  next();
}`, 'Illustrative Express middleware · response methods return normally; rejected request has no req.user')
  set('middleware-next', 2, `function requireUser(req, res, next) {
  if (!req.user) {
    return res.status(401).send('Sign in required');
  }
  next();
}`, 'Illustrative Express middleware · examine which branch can reach next')
  set('middleware-next', 3, `function route(req, res, next) {
  try { performWork(); }
  catch (error) {
    next(error);
    // The central handler owns the error response.
  }
}`, 'Illustrative Express adapter · performWork throws; no response has yet been sent')
  set('middleware-next', 4, `function checkAccess(req, res, next) {
  if (!req.allowed) res.status(403).send('Denied');
  next();
}`, 'Illustrative Express middleware · denied request; response methods return normally')
  set('error-boundaries', 1, `try {
  setTimeout(() => { throw new Error('later'); }, 0);
} catch (error) {
  console.log('outer catch', error.message);
}`, 'Illustrative Node.js 24 CommonJS failure · intentionally uncaught timer throw; syntax-check only')
  set('error-boundaries', 2, `function schedule(parser, reportError) {
  setTimeout(() => {
    // parser may throw; the current version has no local catch.
    parser();
  }, 0);
}`, 'Illustrative Node.js callback · supplied parser may throw; reportError returns normally')
  set('error-boundaries', 3, `async function handle(load) {
  try { return await load(); }
  catch (error) { return 'fallback'; }
}`, 'Illustrative Node.js function · supplied load returns a rejected promise')
  set('error-boundaries', 4, `function deferredWork(work) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // A throw here must be connected to reject explicitly.
      resolve(work());
    }, 0);
  });
}`, 'Illustrative promise adapter · work can throw; function is not invoked here')
  set('custom-errors', 1, `const oldMessage = { code: 'BOOKING_CONFLICT', message: 'Already locked' };
const newMessage = { code: 'BOOKING_CONFLICT', message: 'Cannot modify this booking' };`)
  set('custom-errors', 2, `function wrapFailure(internalError) {
  return new Error('Operation unavailable', { cause: internalError });
}`, 'Illustrative Node.js function · internalError can contain private connection details')
  set('unit-boundaries', 1, `async function createBooking(input, repository, clock) {
  const booking = { ...input, createdAt: clock() };
  await repository.save(booking);
  return booking;
}`, 'Illustrative service · test controls repository and clock')
  set('unit-boundaries', 2, `async function createBooking(input, repository, clock) {
  const booking = { ...input, createdAt: clock() };
  await repository.save(booking);
  return booking;
}
const saved = [];
const repository = { save: async record => { saved.push(record); } };
const clock = () => 1000;`)
  set('unit-boundaries', 3, `const repository = { save: async () => { throw new Error('save failed'); } };
async function createBooking(input) {
  await repository.save(input);
  return input;
}`, 'Illustrative service · rejection assertion must be awaited or returned to the runner')
  set('integration-contract', 1, `// Actual schema: bookings(id, customer_id)
async function loadBookings(db, customerId) {
  return db.query('SELECT id FROM bookings WHERE customer = $1', [customerId]);
}
const mockDb = { query: async () => ({ rows: [{ id: 'B1' }] }) };`, 'Illustrative SQL adapter · no actual database is connected')
  set('integration-contract', 2, `const db = { query: async () => ({ rows: [{ id: 'B1' }] }) };
// Production SQL is never parsed or executed by this mock.`)
  set('jsdoc-contract', 1, `const { readFile } = require('node:fs/promises');
async function loadSettings(path) {
  const text = await readFile(path, 'utf8');
  return JSON.parse(text);
}`, 'Node.js 24 · function definition only; no file is read by this snippet')
  set('jsdoc-contract', 2, `const { readFile } = require('node:fs/promises');
async function loadSettings(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}`, 'Node.js 24 · function definition only; consider missing files and malformed JSON')
  set('jsdoc-contract', 3, `/** Returns null when settings are missing. (Stale contract.) */
async function loadSettings(read) {
  return JSON.parse(await read());
}`, 'Illustrative adapter · supplied read now rejects for missing settings rather than returning null')
  set('jsdoc-contract', 4, `/** @returns {Promise<Settings>} Parsed and validated settings. */
async function loadSettings(read) {
  return JSON.parse(await read());
}`, 'Illustrative adapter · no runtime Settings field validation is implemented')
  set('service-boundary', 2, `async function cancelRoute(req, res, next) {
  try {
    const result = await cancelBooking(req.params.id);
    return sendCancellationResponse(res, result);
  } catch (error) { next(error); }
}`, 'Illustrative HTTP adapter · application supplies cancelBooking and response mapping')
  set('dependency-injection', 1, `class PaymentService {
  async pay(booking) {
    const gateway = new Gateway(process.env.PAYMENT_URL);
    return gateway.charge(booking.paymentId, booking.total);
  }
}`, 'Illustrative service · Gateway is the production adapter; do not make real payments')
  set('dependency-injection', 2, `class PaymentService {
  constructor(gateway) { this.gateway = gateway; }
  pay(booking) { return this.gateway.charge(booking.paymentId, booking.total); }
}`, 'Illustrative capability boundary · supplied gateway implements charge(id, amount)')
  set('dependency-injection', 3, `function makeService(gateway) {
  return { pay: booking => gateway.charge(booking.paymentId, booking.total) };
}
// Composition chooses which gateway to pass.`)
  set('dependency-injection', 4, `const calls = [];
const fake = {
  async charge(id, amount) {
    calls.push({ id, amount });
    return { receipt: 'test-receipt' };
  }
};`, 'Illustrative unit-test fake · no live provider call occurs')
  set('stream-backpressure', 1, `function produce(sink, nextChunk) {
  if (!sink.write(nextChunk)) {
    // Decide when to submit additional chunks.
  }
}`, 'Illustrative writable producer · healthy sink accepts the chunk; false reports backpressure')
  set('stream-backpressure', 2, `const accepted = sink.write(chunk); // false in this scenario`, 'Illustrative writable statement · supplied healthy sink accepts chunk; the misleading variable name is not an acceptance contract')
  set('stream-backpressure', 3, `function produce(sink, chunks) {
  for (const chunk of chunks) sink.write(chunk); // return values ignored
}`, 'Illustrative producer · source is faster than destination; no bounded queue is supplied')
  set('stream-backpressure', 4, `const readyForMore = sink.write(chunkA); // false
// B and C have not been submitted yet.`, 'Illustrative writable statement · healthy sink accepted A; no error or close occurs')
  set('stream-errors', 1, `const { pipeline } = require('node:stream/promises');
function exportRecords(source, transform, sink) {
  return pipeline(source, transform, sink);
}`, 'Illustrative Node.js adapter · supplied transform fails on its second input')
  set('stream-errors', 3, `const { pipeline } = require('node:stream/promises');
async function exportRecords(source, transform, sink) {
  await pipeline(source, transform, sink);
  return 'complete';
}`, 'Illustrative Node.js adapter · one output is written before the supplied transform fails')
  set('url-parsing', 1, `const url = new URL('https://example.test/search?q=a%26b&tag=node');
console.log(url.searchParams.get('q'));`)
  set('url-parsing', 2, `const url = new URL('https://example.test/search?page=-2');
const rawPage = url.searchParams.get('page');`)
  set('url-parsing', 3, `const url = new URL('https://example.test/search?tag=node&tag=js');
const first = url.searchParams.get('tag');
const all = url.searchParams.getAll('tag');`)
  set('url-parsing', 4, `const url = new URL('https://example.test/search?q=a%26b&limit=abc');
const query = url.searchParams.get('q');
const limit = url.searchParams.get('limit');`)
  set('http-body', 1, `const chunks = ['{"na', 'me":"', 'Ada"}'];
// Current incorrect approach:
for (const chunk of chunks) {
  try { JSON.parse(chunk); }
  catch (error) { console.log(error.name); }
}`)
  set('http-body', 2, `async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks);
}`, 'Illustrative body reader · no byte bound yet; supplied request yields Buffers')
  set('http-body', 3, `const completeText = '{"title":';
try { JSON.parse(completeText); }
catch (error) { console.log(error.name); }`)
  set('abort-work', 1, `const { setTimeout: delay } = require('node:timers/promises');
const controller = new AbortController();
delay(1000, 'result', { signal: controller.signal })
  .catch(error => console.log(error.name));
controller.abort();`)
  set('abort-work', 2, `const { setTimeout: delay } = require('node:timers/promises');
const controller = new AbortController();
async function handle() {
  try { await delay(1000, undefined, { signal: controller.signal }); }
  catch (error) { console.log(error.name); }
}
handle();
controller.abort();`)
}

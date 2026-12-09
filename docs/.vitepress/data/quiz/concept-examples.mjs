// Context to read, not solutions to implement. Expected results are verification
// fixtures only; the bank exposes code/context/runtime, never these results.
export const conceptExamples = {}
function script(id, context, code, output, extra = {}) {
  conceptExamples[id] = {
    context, code, language: 'javascript', runtime: 'Node.js 24 · CommonJS (.cjs)',
    files: { 'app.cjs': code }, entry: 'app.cjs', output, ...extra
  }
}
function fragment(id, context, code, runtime, language = 'javascript') {
  conceptExamples[id] = { context, code, runtime, language }
}
function files(id, context, sources, entry, output) {
  conceptExamples[id] = {
    context, code: Object.entries(sources).map(([name, text]) => `// ${name}\n${text}`).join('\n\n'),
    language: 'javascript', runtime: `Node.js 24 · files shown below · run node ${entry}`,
    files: sources, entry, output
  }
}

script('cli-arguments', 'Run this file with node app.cjs --mode preview. Assess how the application receives its configuration.',
`console.log(process.argv.slice(2));
console.log(process.env.mode);`, "[ '--mode', 'preview' ]\nundefined\n", { args: ['--mode', 'preview'], unsetEnv: ['mode'] })
script('environment', 'Run this file with PORT=8080. Consider what the service receives before it starts listening.',
`const port = process.env.PORT;
console.log(typeof port);
console.log(port);`, 'string\n8080\n', { env: { PORT: '8080' } })
files('commonjs-exports', 'These two files are in the same directory. Consider what the consumer can use.', {
  'operations.cjs': `function add(a, b) { return a + b; }
function remove(items) { return items.slice(1); }
exports.add = add;
exports = { remove };`,
  'app.cjs': `const operations = require('./operations.cjs');
console.log(Object.keys(operations).join(','));`
}, 'app.cjs', 'add\n')
files('esm-bindings', 'Read the module and its consumer together. No other code modifies count.', {
  'counter.mjs': `export let count = 0;
export function increment() {
  count += 1;
}`,
  'app.mjs': `import { count, increment } from './counter.mjs';
console.log(count);
increment();
console.log(count);`
}, 'app.mjs', '0\n1\n')
files('module-cache', 'Run app.cjs in one fresh process. Both imports resolve to the file shown here.', {
  'counter.cjs': `let count = 0;
count += 1;
console.log('module body');
module.exports = { count };`,
  'reader.cjs': `module.exports = require('./counter.cjs');`,
  'app.cjs': `const first = require('./counter.cjs');
const second = require('./reader.cjs');
console.log(first.count);
console.log(first === second);`
}, 'app.cjs', 'module body\n1\ntrue\n')
fragment('npm-scripts', 'This package is installed in CI before its test command runs. Consider the script and its declared runner.',
`{
  "scripts": { "test": "jest" },
  "devDependencies": { "jest": "^29.7.0" }
}`, 'package.json excerpt · npm scripts', 'json')
fragment('semver', 'Consider the dependency constraint in this package manifest, using normal npm semantic-version rules.',
`{
  "dependencies": {
    "example-library": "^2.4.0"
  }
}`, 'package.json excerpt', 'json')
fragment('callback-errors', 'The readFile helper in this example simulates a failed asynchronous file read: it later calls this callback with an Error and undefined. reportError reports the error and returns normally. useSettings processes the supplied value. No helper throws or exits the process.',
`readFile('settings.json', 'utf8', (err, value) => {
  if (err) {
    reportError(err);
  }

  useSettings(value);
});`, 'Illustrative error-first callback · failed read · helper contracts stated above')
script('promise-executor', 'Consider this program without running it first.',
`console.log('A');

const promise = new Promise((resolve, reject) => {
  console.log('B');
  resolve('C');
  console.log('D');
  reject('E');
});

console.log('F');
promise.then(value => console.log(value));`, 'A\nB\nD\nF\nC\n')
script('await-control', 'Consider the function call and the caller shown here.',
`async function run() {
  console.log('A');
  await Promise.resolve();
  console.log('B');
}

const result = run();
console.log('C');
result.then(() => console.log('D'));`, 'A\nC\nB\nD\n')
script('promise-aggregation', 'All three operations are started before Promise.all is called. The operations here only log and settle promises.',
`function start(name, fails = false) {
  console.log('start', name);
  return Promise.resolve().then(() => {
    console.log('finish', name);
    if (fails) throw new Error(name);
    return name;
  });
}

const a = start('A');
const b = start('B', true);
const c = start('C');

Promise.all([a, b, c]).then(
  values => console.log(values),
  error => console.log('rejected', error.message)
);`, 'start A\nstart B\nstart C\nfinish A\nfinish B\nfinish C\nrejected B\n')
script('closures', 'Consider the functions created by these two factory calls.',
`function makeAccessRule(requiredRole) {
  return function (user) {
    return user.role === requiredRole;
  };
}

const canPublish = makeAccessRule('editor');
const canModerate = makeAccessRule('moderator');

console.log(canPublish({ role: 'editor' }));
console.log(canModerate({ role: 'editor' }));`, 'true\nfalse\n')
script('this-binding', 'Consider the ordinary method and the detached call in this strict-mode program.',
`'use strict';
const booking = {
  id: 'B-17',
  read() { return this.id; }
};

const read = booking.read;
console.log(booking.read());
try {
  console.log(read());
} catch (error) {
  console.log(error.name);
}`, 'B-17\nTypeError\n')
script('object-spread', 'Consider both objects after the final assignment.',
`const original = { settings: { retries: 2 } };
const copy = { ...original };

copy.settings.retries = 4;
console.log(original.settings.retries);
console.log(original === copy);
console.log(original.settings === copy.settings);`, '4\nfalse\ntrue\n')
script('buffer-bytes', 'The received bytes contain one UTF-8 encoded character. Inspect the byte sequence and the slices shown here.',
`const received = Buffer.from('é', 'utf8');
const firstChunk = received.subarray(0, 1);
const secondChunk = received.subarray(1);

console.log(received.length);
console.log(received.toString('utf8').length);
console.log(firstChunk.toString('hex'));
console.log(secondChunk.toString('hex'));`, '2\n1\nc3\na9\n')
script('event-emission', 'Consider the registrations and emissions below. No other listeners are registered.',
`const { EventEmitter } = require('node:events');
const emitter = new EventEmitter();

emitter.on('message', () => console.log('A'));
emitter.on('message', () => console.log('B'));
emitter.once('message', () => console.log('C'));

emitter.emit('message');
console.log('D');
emitter.emit('message');`, 'A\nB\nC\nD\nA\nB\n')
script('timer-delay', 'Consider what the requested delay does and does not guarantee while this program is running.',
`console.log('A');
setTimeout(() => console.log('B'), 10);

for (let i = 0; i < 100_000; i++) {
  Math.sqrt(i);
}
console.log('C');`, 'A\nC\nB\n')
fragment('filesystem-async', 'This existing Express handler reads a large file on each request. app is an Express application; the requested file is supplied by the deployment.',
`const fs = require('node:fs');

app.get('/download', (req, res, next) => {
  fs.readFile('/data/export.csv', (err, contents) => {
    if (err) return next(err);
    res.send(contents);
  });
});`, 'Illustrative Express handler · requires the application and filesystem setup')
fragment('basic-routing', 'The application supplies app and bookingRepository. findById returns a booking or null. Consider the HTTP boundary in this existing route.',
`app.get('/bookings/:id', async (req, res, next) => {
  try {
    const booking = await bookingRepository.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Not found' });
    res.json(booking);
  } catch (error) {
    next(error);
  }
});`, 'Illustrative Express route · repository operations require the application setup')
script('tick-queues', 'This program runs at the top level of a standalone CommonJS file.',
`console.log('A');
process.nextTick(() => console.log('B'));
Promise.resolve().then(() => console.log('C'));
console.log('D');`, 'A\nD\nB\nC\n')
script('timer-immediate', 'This is a top-level CommonJS program, not code running inside an I/O callback. No further ordering contract is supplied.',
`console.log('A');
setTimeout(() => console.log('B'), 0);
setImmediate(() => console.log('C'));
console.log('D');`, ['A\nD\nB\nC\n', 'A\nD\nC\nB\n'])
fragment('http-status', 'The API requires a nonempty string title. The client sends this body to POST /bookings. Consider how the API should handle it.',
`{
  "title": "",
  "customerId": "customer-17"
}`, 'HTTP request body · Content-Type: application/json', 'json')
fragment('middleware-next', 'This is the existing Express middleware. A request arrives without req.user. Consider the response and middleware chain.',
`function requireUser(req, res, next) {
  if (!req.user) {
    res.status(401).send('Sign in required');
  }

  next();
}

app.use(requireUser);
app.get('/bookings', listBookings);`, 'Illustrative Express middleware · app and listBookings belong to the application')
script('error-boundaries', 'Consider whether the catch block handles the error thrown by the scheduled callback. The thrown error is intentional in this example.',
`try {
  setTimeout(() => {
    throw new Error('timer failure');
  }, 0);
} catch (error) {
  console.log('caught', error.message);
}

console.log('scheduled');`, 'scheduled\n', { exitCode: 1, stderrIncludes: 'Error: timer failure' })
script('custom-errors', 'The service can produce either error object below. Consider how callers should distinguish and report them.',
`class BookingConflict extends Error {
  constructor(message) {
    super(message);
    this.code = 'BOOKING_CONFLICT';
  }
}

const conflict = new BookingConflict('Booking is locked');
const outage = new Error('Database connection unavailable');
console.log(conflict.code);
console.log(outage.code);`, 'BOOKING_CONFLICT\nundefined\n')
fragment('unit-boundaries', 'A unit test needs to exercise this service. repository.save persists the supplied record; Date.now reads the current clock.',
`async function createBooking(input) {
  const booking = {
    ...input,
    createdAt: Date.now()
  };
  await repository.save(booking);
  return booking;
}`, 'Illustrative service · repository is supplied by the application')
fragment('test-cleanup', 'This is the test setup. createPool opens a database pool, startServer opens an HTTP listener, and the assertion passes. No other test hooks are defined.',
`let pool;
let server;

beforeAll(async () => {
  pool = await createPool();
  server = await startServer({ pool });
});

test('loads bookings', async () => {
  expect(await pool.query('SELECT 1')).toBeDefined();
});`, 'Illustrative Jest test · setup helpers are application-specific; no teardown is shown')
fragment('integration-contract', 'The real database has a bookings table with columns id and customer_id. The unit test replaces db with a mock that returns a canned result.',
`async function loadBookings(customerId) {
  return db.query(
    'SELECT id FROM bookings WHERE customer = $1',
    [customerId]
  );
}

const mockDb = {
  query: async () => ({ rows: [{ id: 'B-17' }] })
};`, 'Illustrative query and mock · real schema and mock behavior are stated in the scenario')
script('jsdoc-contract', 'Consider what a caller needs to know about this helper. It is defined here without being called.',
`const { readFile } = require('node:fs/promises');

async function loadSettings(path) {
  const text = await readFile(path, 'utf8');
  return JSON.parse(text);
}`, '')
fragment('service-boundary', 'Cancellation must validate policy, update the booking and request any applicable refund. This is the current code. The scheduled job only discovers expired bookings so far. The named repositories and refund adapter are supplied by the application.',
`app.post('/bookings/:id/cancel', async (req, res) => {
  const booking = await bookings.findById(req.params.id);
  if (booking.status !== 'pending') {
    return res.status(409).json({ error: 'Cannot cancel' });
  }
  await bookings.setStatus(booking.id, 'cancelled');
  if (booking.paid) await refunds.request(booking.paymentId);
  res.sendStatus(204);
});

async function expiredBookingsJob() {
  const ids = await bookings.findExpiredIds();
  console.log('Expired bookings:', ids);
}`, 'Illustrative existing application · Express, persistence and refund adapters are not included')
fragment('dependency-injection', 'A unit test must exercise this service without making a real external charge. Gateway is the production payment client.',
`class PaymentService {
  async pay(booking) {
    const gateway = new Gateway(process.env.PAYMENT_URL);
    return gateway.charge(booking.paymentId, booking.total);
  }
}`, 'Illustrative service · Gateway is supplied by the application; do not make real payments')
script('stream-backpressure', 'The producer writes to this custom writable. The sink completes each write on a later callback; no files or network connections are used.',
`const { Writable } = require('node:stream');
const sink = new Writable({
  highWaterMark: 1,
  write(chunk, encoding, done) {
    setImmediate(done);
  }
});

sink.on('drain', () => {
  console.log('drain');
  sink.end();
});
console.log(sink.write(Buffer.from('AB')));`, 'false\ndrain\n')
script('stream-errors', 'These streams operate on in-memory values. The transform can fail for one of the inputs.',
`const { Readable, Transform, Writable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const source = Readable.from([1, 2]);
const transform = new Transform({
  objectMode: true,
  transform(value, encoding, done) {
    if (value === 2) return done(new Error('invalid item'));
    done(null, value * 2);
  }
});
const sink = new Writable({
  objectMode: true,
  write(value, encoding, done) { console.log(value); done(); }
});

pipeline(source, transform, sink).catch(error => console.log(error.message));`, '2\ninvalid item\n')
script('url-parsing', 'This is the URL received by the server. Consider the parsed query data.',
`const url = new URL('https://example.test/search?q=a%26b&tag=node&tag=js');
console.log(url.searchParams.get('q'));
console.log(url.searchParams.getAll('tag').join(','));`, 'a&b\nnode,js\n')
script('http-body', 'This in-memory readable represents three request-body chunks. Consider how the current handler processes the three chunks.',
`const { Readable } = require('node:stream');
const request = Readable.from(['{"na', 'me":"', 'Ada"}']);

request.on('data', chunk => {
  try {
    console.log(JSON.parse(chunk));
  } catch (error) {
    console.log(error.name);
  }
});`, 'SyntaxError\nSyntaxError\nSyntaxError\n')
script('abort-work', 'A client disconnect is represented by controller.abort(). The pending operation is Node’s promise-based timer, which accepts the shown signal.',
`const { setTimeout: delay } = require('node:timers/promises');
const controller = new AbortController();

async function handle() {
  try {
    await delay(1000, 'result', { signal: controller.signal });
    console.log('completed');
  } catch (error) {
    console.log(error.name);
  }
}

handle();
controller.abort();`, 'AbortError\n')
script('generator-control', 'Consider when the generator body executes and how its steps are consumed.',
`function* labels() {
  console.log('A');
  yield 'B';
  console.log('C');
  yield 'D';
  return 'E';
}

const iterator = labels();
console.log('F');
console.log(JSON.stringify(iterator.next()));
console.log(JSON.stringify(iterator.next()));
console.log(JSON.stringify(iterator.next()));`, 'F\nA\n{"value":"B","done":false}\nC\n{"value":"D","done":false}\n{"value":"E","done":true}\n')

fragment('transaction-transfer', 'Both account updates must succeed together. This is the current transfer function. db.query executes each statement against the database; no surrounding transaction is configured.',
`async function transfer(fromId, toId, amount) {
  await db.query(
    'UPDATE accounts SET balance = balance - $1 WHERE id = $2',
    [amount, fromId]
  );
  await db.query(
    'UPDATE accounts SET balance = balance + $1 WHERE id = $2',
    [amount, toId]
  );
}`, 'Illustrative PostgreSQL-style queries · db is supplied by the application')
fragment('parameterized-sql', 'The surname comes from the client. A normal input might be O\'Reilly. Consider the current query construction.',
`async function searchPeople(surname) {
  const sql = "SELECT id FROM people WHERE surname = '" + surname + "'";
  return db.query(sql);
}`, 'Illustrative SQL adapter · no database is contacted by the quiz')
fragment('connection-pool', 'pool.connect borrows a connection from a finite pool. query can reject. This is the current code.',
`async function saveBooking(id, status) {
  const connection = await pool.connect();
  await connection.query(
    'UPDATE bookings SET status = $1 WHERE id = $2',
    [status, id]
  );
  connection.release();
}`, 'Illustrative pool API · connection ownership follows the calls shown')
fragment('optimistic-update', 'Two requests read the same initial record. Both updates are later sent to the database. update replaces the supplied fields without adding any conditions of its own.',
`const firstRead = { id: 'B-17', version: 7, seats: 2 };
const secondRead = { id: 'B-17', version: 7, seats: 2 };

await repository.update(firstRead.id, {
  seats: firstRead.seats + 1
});
await repository.update(secondRead.id, {
  seats: secondRead.seats + 2
});`, 'Illustrative repository API · ES module with top-level await; no hidden version check')
fragment('indexes', 'This query is frequent. The bookings table is large and also receives many writes. Consider how to investigate and improve it.',
`SELECT id, created_at
FROM bookings
WHERE customer_id = $1
ORDER BY created_at DESC
LIMIT 50;`, 'PostgreSQL-style SQL · parameter $1 is a customer ID', 'sql')
fragment('layered-service', 'This is the current route. cancelAllowed checks booking policy; db and refunds are application adapters. Consider the responsibilities it combines.',
`app.post('/bookings/:id/cancel', async (req, res) => {
  if (typeof req.params.id !== 'string') return res.sendStatus(400);
  const booking = await db.findBooking(req.params.id);
  if (!cancelAllowed(booking)) return res.sendStatus(409);
  await db.setBookingStatus(booking.id, 'cancelled');
  if (booking.paid) await refunds.request(booking.paymentId);
  res.sendStatus(204);
});`, 'Illustrative Express route · business helpers and adapters are supplied')
fragment('event-contract', 'An order service publishes this payload for asynchronous consumers. Consider the contract the producer and consumers need to agree on.',
`{
  "type": "OrderAccepted",
  "version": 1,
  "operationId": "accept-order-17",
  "orderId": "order-17"
}`, 'Illustrative event payload · delivery may be delayed or repeated', 'json')
fragment('cache-aside', 'cache.get returns a stored object or null. The SQL-backed repository is the source of truth. This is the current read and write code.',
`async function readProduct(id) {
  const cached = await cache.get(id);
  if (cached) return cached;
  const product = await products.findById(id);
  await cache.set(id, product);
  return product;
}

async function changePrice(id, price) {
  await products.updatePrice(id, price);
}`, 'Illustrative cache and repository APIs · no automatic invalidation is configured')
fragment('graceful-shutdown', 'The service has an HTTP listener, in-flight requests and a database pool. This is its current shutdown handler.',
`const server = app.listen(3000);
const pool = createDatabasePool();

process.on('SIGTERM', () => {
  process.exit(0);
});`, 'Illustrative Node.js service · server and pool are application-owned resources')
script('serverless-reuse', 'The driver below represents two invocations in one warm process. The platform may instead create a different process for later invocations. The client here is an in-memory mock.',
`function createClient() {
  console.log('create client');
  return { read: async id => ({ id }) };
}

const client = createClient();
let invocationCount = 0;

async function handler(event) {
  invocationCount += 1;
  const item = await client.read(event.id);
  return { id: item.id, invocationCount };
}

(async () => {
  console.log(JSON.stringify(await handler({ id: 'A' })));
  console.log(JSON.stringify(await handler({ id: 'B' })));
})();`, 'create client\n{"id":"A","invocationCount":1}\n{"id":"B","invocationCount":2}\n')
script('serverless-retry', 'The source can redeliver an event. This local driver supplies the same event twice. payments.charge is a mock that only logs; it does not deduplicate calls or make real charges.',
`const payments = {
  async charge(paymentId) { console.log('charge', paymentId); }
};

async function handler(event) {
  await payments.charge(event.paymentId);
}

const event = { operationId: 'op-17', paymentId: 'payment-17' };
(async () => {
  await handler(event);
  await handler(event);
})();`, 'charge payment-17\ncharge payment-17\n')
fragment('cpu-isolation', 'Unrelated requests become slow while this endpoint is running. calculate is synchronous and performs CPU-heavy work on the calling thread.',
`app.get('/calculate', async (req, res) => {
  await Promise.resolve();
  const result = calculate(req.query.input);
  res.json({ result });
});`, 'Illustrative Express handler · calculate is an application-provided CPU-bound function')
fragment('pagination', 'This endpoint reads a large, frequently changing table. Consider its page boundaries and resource use.',
`SELECT id, created_at, title
FROM bookings
WHERE customer_id = $1
ORDER BY created_at DESC, id DESC
LIMIT $2 OFFSET $3;`, 'PostgreSQL-style SQL · page size and offset are client-controlled inputs', 'sql')
fragment('tls-verification', 'An outbound HTTPS client reports a certificate-verification failure. An engineer proposes the change below. Assess that proposal.',
`const https = require('node:https');

https.get('https://api.example.test/bookings', {
  rejectUnauthorized: false
}, response => {
  response.resume();
});`, 'Illustrative HTTPS client · remote endpoint and trust configuration are not included')
fragment('memory-leak', 'This map lives for the lifetime of the service. Each request body can be large. Consider the state retained after requests finish.',
`const requests = new Map();

app.post('/upload', (req, res) => {
  requests.set(req.id, req.body);
  res.sendStatus(202);
});`, 'Illustrative Express route · req.id is unique; no other code removes map entries')
files('worker-messages', 'These files use a worker thread. The message contains a normal object, not shared memory. Consider the data boundary and lifecycle.', {
  'worker.cjs': `const { parentPort } = require('node:worker_threads');
parentPort.on('message', data => {
  data.n += 1;
  parentPort.postMessage(data.n);
});`,
  'app.cjs': `const { Worker } = require('node:worker_threads');
const path = require('node:path');
const worker = new Worker(path.join(__dirname, 'worker.cjs'));
const data = { n: 1 };
worker.once('message', async value => {
  console.log('worker', value);
  await worker.terminate();
});
worker.postMessage(data);
data.n = 9;
console.log('main', data.n);`
}, 'app.cjs', 'main 9\nworker 2\n')
script('crypto-random', 'This is the current reset-token generator. Consider whether its contract is suitable for a security-sensitive bearer token. The function is not called here.',
`function makeResetToken() {
  return Math.random().toString(36).slice(2);
}`, '')
script('async-context', 'Two request boundaries create asynchronous work using the store below. No external I/O is performed.',
`const { AsyncLocalStorage } = require('node:async_hooks');
const context = new AsyncLocalStorage();

function handleRequest(id) {
  context.run({ requestId: id }, () => {
    Promise.resolve().then(() => {
      console.log(context.getStore().requestId);
    });
  });
}

handleRequest('A');
handleRequest('B');
console.log(context.getStore());`, 'undefined\nA\nB\n')
fragment('framework-error-policy', 'The framework currently uses this error handler. Consider its public response and internal diagnostic responsibilities.',
`app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    message: error.message,
    stack: error.stack
  });
});`, 'Illustrative Express error middleware · no response sanitization occurs elsewhere')
fragment('framework-hooks', 'client.connect is asynchronous. Routes use this client, and no other startup or shutdown hooks are registered. Consider the current lifecycle.',
`const client = createClient();
client.connect();

app.get('/bookings', async (req, res) => {
  res.json(await client.listBookings());
});

app.listen(3000);`, 'Illustrative application lifecycle · client methods and app are supplied by the application')
fragment('consumer-ack', 'This consumer writes a durable invoice before acknowledging the delivery. A crash may occur between awaited calls. db and broker follow the stated contracts; they do not share a transaction.',
`async function handle(delivery) {
  const invoice = JSON.parse(delivery.body);
  await db.saveInvoice(invoice);
  broker.ack(delivery);
}`, 'Illustrative message adapter · ack reports delivery handling, not a database transaction')
fragment('prefetch', 'A consumer receives tasks that are slow to process. Consider how to bound outstanding work. The channel exposes the usual prefetch and acknowledgement operations.',
`channel.prefetch(50);
channel.consume('exports', async delivery => {
  await createExport(delivery.body);
  channel.ack(delivery);
}, { noAck: false });`, 'Illustrative RabbitMQ-style consumer · connection setup and createExport are not included')
fragment('poison-message', 'Some deliveries contain malformed JSON. The consumer uses this failure path. The final nack argument requests requeueing.',
`channel.consume('jobs', async delivery => {
  try {
    const job = JSON.parse(delivery.body);
    await processJob(job);
    channel.ack(delivery);
  } catch (error) {
    channel.nack(delivery, false, true);
  }
});`, 'Illustrative RabbitMQ-style consumer · processJob is supplied; no attempt limit is configured')
fragment('offset-effects', 'applyPayment calls an external payment system. commitProgress records log-consumption progress. They do not share a transaction, and a crash can happen between them.',
`async function consume(record) {
  await applyPayment(record.operationId, record.payment);
  await commitProgress(record.partition, record.offset);
}`, 'Illustrative consumer adapter · the log and payment system have separate durable state')
fragment('log-shutdown', 'logger.info queues an event in memory for later remote delivery. logger.flush returns a promise when pending delivery finishes. Consider the current shutdown path.',
`process.on('SIGTERM', () => {
  logger.info({ event: 'shutdown' });
  process.exit(0);
});`, 'Illustrative buffered logger · local enqueue is not a remote storage confirmation')
fragment('label-cardinality', 'The URL includes client-selected identifiers and query parameters. requestsTotal creates a distinct metric series for each different label combination.',
`app.use((req, res, next) => {
  requestsTotal.inc({ path: req.originalUrl });
  next();
});

// Example incoming request URL:
// /orders/order-17?customer=customer-42`, 'Illustrative metrics middleware · metric labels follow the stated counter contract')
script('wasm-memory', 'A host keeps a view into WebAssembly linear memory. Consider that view after the memory is grown below.',
`const memory = new WebAssembly.Memory({ initial: 1, maximum: 2 });
const view = new Uint8Array(memory.buffer);
view[0] = 7;

memory.grow(1);
console.log(view.byteLength);
console.log(memory.buffer.byteLength);`, '0\n131072\n')

// Reviewed prose-only families: their questions assess a stated operational or
// design decision, not an omitted program that the student must reconstruct.
export const proseOnlyFamilies = [
  'package-lock', 'lint-role', 'debugging', 'sql-nosql', 'microservice-cost',
  'retry-safety', 'circuit-breaker', 'jwt-verification', 'authn-authz', 'tls-boundary',
  'docker-image', 'docker-network', 'readiness-liveness', 'ci-pipeline', 'cloud-model',
  'configuration-secrets', 'load-balancing', 'scaling-limits', 'documentation-api',
  'ssh-operations', 'oauth-code', 'password-storage', 'helmet-scope', 'npm-audit',
  'sandboxing', 'csrf-cors', 'auth-strategy', 'key-rotation', 'event-loop-lag',
  'benchmark-design', 'v8-shapes', 'cluster-state', 'stream-memory',
  'transaction-isolation', 'outbox', 'consistency-partition', 'least-privilege-db',
  'performance-budget', 'publisher-confirm', 'kafka-order', 'queue-backlog',
  'websocket-transport', 'socketio-vs-ws', 'socket-recovery', 'socket-scale',
  'structured-logging', 'log-levels', 'log-correlation', 'metric-types',
  'latency-distribution', 'alert-design', 'telemetry-security', 'wasm-boundary',
  'native-abi', 'native-failure', 'native-async'
]

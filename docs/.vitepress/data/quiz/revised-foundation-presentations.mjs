export function addRevisedFoundationPresentations(bank) {
  const set = (family, number, code, runtime = 'Illustrative Node.js 24 CommonJS snippet · read the stated scenario') => Object.assign(bank[family][number - 1], { code, runtime, language: 'javascript' })
  set('environment', 1, `const rawPort = process.env.PORT;
// Policy: reject blank/malformed values; require integer 1..65535.`)
  set('environment', 2, `// Launched with PORT=8080
const port = process.env.PORT;
console.log(typeof port);
console.log(port);`)
  set('environment', 3, `const raw = process.env.PORT;
const withOr = raw || '8080';
const onlyWhenAbsent = raw === undefined ? '8080' : raw;`)
  set('environment', 4, `// Launched with PORT=70000
const raw = process.env.PORT;
const numeric = Number(raw);`)
  set('environment', 5, `const raw = process.env.PORT;
const candidate = raw === undefined ? '8080' : raw;
// Presence/default selection is separate from validation.`)
  set('commonjs-exports', 1, `// operations.cjs
function add(a, b) { return a + b; }
function remove(xs) { return xs.slice(1); }
exports.add = add;
exports = { remove };`)
  set('commonjs-exports', 2, `function add(a, b) { return a + b; }
function remove(xs) { return xs.slice(1); }
exports.add = add;
// Proposed replacement for exports = { remove }:
module.exports = { remove };`)
  set('commonjs-exports', 3, `function add(a, b) { return a + b; }
function remove(xs) { return xs.slice(1); }
exports.add = add;
// Choose the next assignment that exposes both functions.`)
  set('commonjs-exports', 4, `const read = () => 'read';
const write = () => 'write';
exports.read = read;
// Original: exports = { write };
// Proposed:
module.exports = { write };`)
  set('commonjs-exports', 5, `const first = () => 1;
const second = () => 2;
exports.first = first;
// Compare: module.exports = { second };
// With:    exports.second = second;`)
  set('module-cache', 1, `// settings.cjs
console.log('evaluate settings');
module.exports = { mode: 'preview' };

// app.cjs (separate file)
require('./settings.cjs');
require('./settings.cjs');`, 'Node.js 24 · two separate CommonJS files shown; fresh process; run app.cjs')
  set('module-cache', 2, `// shared.cjs
module.exports = {};

// app.cjs (separate file)
const first = require('./shared.cjs');
const second = require('./shared.cjs');
console.log(first === second);`, 'Node.js 24 · separate CommonJS files; same resolved path and intact cache')
  set('module-cache', 3, `// counter.cjs
let count = 0;
count += 1;
module.exports = { count };

// app.cjs (separate file)
require('./counter.cjs');
require('./counter.cjs');
console.log(require('./counter.cjs').count);`, 'Node.js 24 · separate CommonJS files; fresh process; run app.cjs')
  set('module-cache', 4, `// shared.cjs
console.log('evaluate shared');
module.exports = {};
// reader.cjs (separate file)
module.exports = require('./shared.cjs');
// app.cjs (separate file)
const direct = require('./shared.cjs');
const indirect = require('./reader.cjs');`, 'Node.js 24 · three separate CommonJS files; fresh process; run app.cjs')
  set('module-cache', 5, `// counter.cjs
let count = 0;
count += 1;
module.exports = { count };
// reader.cjs (separate file)
module.exports = require('./counter.cjs');
// app.cjs (separate file)
const first = require('./counter.cjs');
const second = require('./reader.cjs');
console.log(first.count, first === second);`, 'Node.js 24 · three separate CommonJS files; fresh process; run app.cjs')
  set('callback-errors', 1, `function onRead(err, value) {
  if (err) reportError(err);
  useSettings(value);
}`, 'Illustrative error-first callback · failed invocation supplies Error and undefined; reportError returns normally; useSettings expects text')
  set('callback-errors', 2, `function onRead(err, value) {
  if (err) {
    reportError(err);
    // Choose where to add the early return.
  }
  useSettings(value);
}`, 'Illustrative error-first callback · reportError returns normally; failure supplies no settings text')
  set('callback-errors', 3, `function onLoad(err, value) {
  if (err) reportError(err);
  useSettings(value);
}
// Application invokes: onLoad(new Error('missing'), undefined);`, 'Illustrative callback · reportError returns normally; useSettings records its argument')
  set('callback-errors', 4, `function onRead(err, value) {
  if (err) {
    reportError(err);
    // reportError returns normally to this callback.
  }
  useSettings(value);
}`, 'Illustrative callback · success supplies text; failure supplies Error and undefined; reportError does not throw')
  set('callback-errors', 5, `function onRead(err, value) {
  if (err) reportError(err);
  useSettings(value);
}
// Exactly one failed invocation: onRead(new Error('read failed'), undefined);`, 'Illustrative callback · reportError returns normally; useSettings records its argument')
  set('closures', 1, `function makeRule(role) { return user => user.role === role; }
const rule = makeRule('editor');`)
  set('closures', 2, `function makeRule(role) { return user => user.role === role; }
const editorRule = makeRule('editor');
const moderatorRule = makeRule('moderator');`)
  set('closures', 3, `function makeRule(role) { return user => user.role === role; }
const editorRule = makeRule('editor');
const moderatorRule = makeRule('moderator');
console.log(editorRule({ role: 'editor' }));
console.log(moderatorRule({ role: 'editor' }));`)
  set('closures', 4, `function makeRule(role) {
  return {
    check: user => user.role === role,
    setRole(nextRole) { role = nextRole; }
  };
}
const rule = makeRule('author');
rule.setRole('reviewer');`)
  set('closures', 5, `function makeRule(policy) { return user => user.role === policy.role; }
const policy = { role: 'admin' };
const first = makeRule(policy);
const second = makeRule(policy);
policy.role = 'viewer';
console.log(first({ role: 'admin' }), second({ role: 'admin' }));`)
  set('this-binding', 1, `'use strict';
const booking = { id: 'B17', read() { return this.id; } };
console.log(booking.read());`)
  set('this-binding', 2, `'use strict';
const booking = { id: 'B17', read() { return this.id; } };
const read = booking.read;
try { read(); } catch (error) { console.log(error.name); }`)
  set('this-binding', 3, `'use strict';
const booking = { id: 'B17', read() { return this.id; } };
const read = booking.read;
// Compare the call forms in the choices.`)
  set('this-binding', 4, `'use strict';
const object = { id: 'A', read() { return this.id; } };
console.log(object.read());
const fn = object.read;
try { fn(); } catch (error) { console.log(error.name); }`)
  set('this-binding', 5, `'use strict';
const owner = { id: 'X', read() { return this.id; } };
const fn = owner.read;
// Compare owner.read(), fn(), and fn.bind(owner)().`)
  set('object-spread', 1, `const original = { settings: { retries: 2 } };
const copy = { ...original };
copy.settings.retries = 4;
console.log(original.settings.retries);`)
  set('object-spread', 2, `const original = { settings: {} };
const copy = { ...original };
console.log(original === copy);`)
  set('object-spread', 3, `const original = { settings: {} };
const copy = { ...original };
console.log(original.settings === copy.settings);`)
  set('object-spread', 4, `const original = { options: { attempts: 1 } };
const copy = { ...original };
original.options = { attempts: 9 };
copy.options.attempts = 3;`)
  set('object-spread', 5, `const source = { settings: { retries: 1, nested: { enabled: false } } };
const copy = { ...source, settings: { ...source.settings } };
copy.settings.retries = 5;
copy.settings.nested.enabled = true;`)
  set('promise-aggregation', 1, `function start(name) {
  console.log('start', name);
  return Promise.resolve().then(() => console.log('finish', name));
}
Promise.all([start('A'), start('B'), start('C')]);`)
  set('promise-aggregation', 2, `const a = Promise.resolve('A');
const b = Promise.reject(new Error('B'));
const c = Promise.resolve('C');
Promise.all([a, b, c]).then(console.log, error => console.log(error.message));`)
  set('promise-aggregation', 3, `const a = Promise.resolve('A');
const b = Promise.reject(new Error('B'));
const c = Promise.resolve().then(() => console.log('finish C'));
Promise.all([a, b, c]).catch(error => console.log(error.message));`)
  set('promise-aggregation', 4, `function start(name, fails = false) {
  console.log('start', name);
  return Promise.resolve().then(() => {
    if (fails) throw new Error(name);
    return name;
  });
}
Promise.all([start('A'), start('B', true), start('C')])
  .catch(error => console.log(error.message));`)
  set('promise-aggregation', 5, `function start(name, fails = false) {
  console.log('start', name);
  return Promise.resolve().then(() => {
    console.log('finish', name);
    if (fails) throw new Error(name);
    return name;
  });
}
Promise.all([start('A'), start('B', true), start('C')])
  .catch(error => console.log('rejected', error.message));`)
  set('event-emission', 1, `const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('message', () => console.log('A'));
e.on('message', () => console.log('B'));
e.once('message', () => console.log('C'));
e.emit('message');
console.log('D');`)
  set('event-emission', 2, `const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', () => console.log('A'));
e.on('x', () => console.log('B'));
e.once('x', () => console.log('C'));
e.emit('x');
// Which registrations remain for the next e.emit('x')?`)
  set('event-emission', 3, `const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('message', () => console.log('A'));
e.on('message', () => console.log('B'));
e.once('message', () => console.log('C'));
e.emit('message');
console.log('D');
e.emit('message');`)
  set('event-emission', 4, `const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', () => console.log('first'));
e.once('x', () => console.log('single'));
e.emit('x');
console.log('between');
e.emit('x');`)
  set('event-emission', 5, `const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', () => console.log('X'));
e.once('x', () => console.log('Y'));
e.emit('x');
console.log('separator');
e.emit('x');`)
  set('test-cleanup', 2, `async function teardown() {
  closeServer();
  closePool();
}`, 'Illustrative teardown · both supplied close functions return promises; the runner awaits teardown')
  set('test-cleanup', 4, `async function teardown() {
  await closeServer();
  await closePool();
}`, 'Illustrative candidate teardown · supplied shutdown adapters return promises; consider both completion and failure handling')
}

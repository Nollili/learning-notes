// Standalone Node 24 CommonJS programs. Variants change control flow, APIs or
// mutation behavior, rather than only identifiers/numbers. No external services.
export const traceFamilies = []
function family(id, level, topic, requirements, lesson, explanation, cases) {
  if (cases.length !== 10) throw new Error(`Expected ten trace cases: ${id}`)
  traceFamilies.push({ id, level, topic, requirements: requirements.split(','), lesson, explanation, cases })
}
family('call-stack',1,'Core JavaScript','R148','core-javascript',
'Ordinary calls finish on the current stack. A return exits only its own function; evaluating arguments happens before invoking the called function.',[
`function inner() {
  console.log('inner');
}
function outer() {
  console.log('start');
  inner();
  console.log('end');
}
outer();`,
`function value() {
  console.log('value');
  return 'result';
}
function show(x) {
  console.log(x);
}
show(value());
console.log('after');`,
`function run() {
  console.log('before');
  return console.log('return');
}
run();
console.log('caller');`,
`function run(flag) {
  console.log('enter');
  if (flag) return;
  console.log('tail');
}
run(true);
run(false);`,
`function a() {
  console.log('a');
  return () => console.log('b');
}
const b = a();
console.log('middle');
b();`,
`function run(n) {
  console.log('in', n);
  if (n > 0) run(n - 1);
  console.log('out', n);
}
run(1);`,
`function wrap(fn) {
  console.log('wrap');
  fn();
  return fn;
}
const fn = wrap(() => console.log('call'));
fn();`,
`function run() {
  try {
    console.log('try');
    return;
  } finally {
    console.log('finally');
  }
}
run();
console.log('end');`,
`function label(x) {
  console.log(x);
  return x;
}
console.log(label('left') + label('right'));`,
`function make() {
  console.log('make');
  return { run() {
      console.log('run');
    } };
}
make().run();
console.log('done');`
])
family('lexical-capture',1,'Core JavaScript','R150','core-javascript',
'Functions read captured bindings when called. Separate invocations can create separate environments, while reassignment can change a shared captured binding.',[
`let value = 'old';
const read = () => value;
value = 'new';
console.log(read());
console.log(value);`,
`function make() {
  let n = 0;
  return () => ++n;
}
const a = make();
const b = make();
console.log(a());
console.log(b());
console.log(a());`,
`const calls = [];
for (var i = 0; i < 3; i++) calls.push(() => i);
console.log(calls.map(fn => fn()).join(','));
console.log(i);`,
`const calls = [];
for (let i = 0; i < 3; i++) calls.push(() => i);
console.log(calls.map(fn => fn()).join(','));
console.log(calls[0]());`,
`function make(x) {
  return () => x++;
}
const read = make(2);
console.log(read());
console.log(read());`,
`let item = { name: 'first' };
const read = () => item.name;
item = { name: 'second' };
console.log(read());
console.log(item.name);`,
`function make(item) {
  return () => item.name;
}
let item = { name: 'first' };
const read = make(item);
item = { name: 'second' };
console.log(read());
console.log(item.name);`,
`function make() {
  let value = 'a';
  return { read: () => value, set: x => {
      value = x;
    } };
}
const state = make();
console.log(state.read());
state.set('b');
console.log(state.read());`,
`function outer(value) {
  return function (value) {
    console.log(value);
  };
}
outer('outside')('inside');
console.log('done');`,
`function make(value) {
  const saved = value;
  return () => console.log(saved);
}
let value = 'a';
const fn = make(value);
value = 'b';
fn();
console.log(value);`
])
family('function-receiver',1,'Core JavaScript','R149','core-javascript',
'Ordinary functions use the call receiver; bind fixes a receiver for ordinary calls. Arrow functions retain lexical this instead of taking it from call or apply.',[
`'use strict';
const obj = { name: 'book', read() {
    return this?.name;
  } };
console.log(obj.read());
const fn = obj.read;
console.log(fn());`,
`const a = { name: 'a' }, b = { name: 'b' };
function read() {
  return this.name;
}
console.log(read.call(a));
console.log(read.apply(b));`,
`function read() {
  return this.name;
}
const fn = read.bind({ name: 'bound' });
console.log(fn.call({ name: 'other' }));
console.log(fn());`,
`const obj = { value: 'outer', make() {
    return () => this.value;
  } };
const fn = obj.make();
console.log(fn.call({ value: 'inner' }));
console.log(fn());`,
`const obj = { n: 1, inc() {
    this.n++;
    return this.n;
  } };
console.log(obj.inc());
console.log(obj.n);`,
`function read(prefix) {
  return prefix + this.name;
}
const fn = read.bind({ name: 'node' }, 'hello ');
console.log(fn());
console.log(fn('ignored'));`,
`const a = { name: 'a', read() {
    return this.name;
  } };
const b = { name: 'b', read: a.read };
console.log(a.read());
console.log(b.read());`,
`const obj = { name: 'before', make() {
    return () => this.name;
  } };
const fn = obj.make();
obj.name = 'after';
console.log(fn());
console.log(obj.name);`,
`'use strict';
function read() {
  return this === undefined;
}
console.log(read());
console.log(read.call({}));`,
`const owner = { make() {
    return function () {
      return this.name;
    };
  } };
const fn = owner.make();
console.log(fn.call({ name: 'first' }));
console.log(fn.call({ name: 'second' }));`
])
family('object-aliases',1,'Core JavaScript','R148','core-javascript',
'Object assignment shares a reference. Spread copies the outer enumerable values shallowly; nested objects can still be shared, while rebinding a variable changes only that binding.',[
`const a = { n: 1 };
const b = a;
b.n = 2;
console.log(a.n);
console.log(a === b);`,
`const a = { n: 1 };
const b = { ...a };
b.n = 2;
console.log(a.n);
console.log(a === b);`,
`const a = { nested: { n: 1 } };
const b = { ...a };
b.nested.n = 2;
console.log(a.nested.n);
console.log(a.nested === b.nested);`,
`let a = { n: 1 };
let b = a;
b = { n: 2 };
console.log(a.n);
console.log(b.n);`,
`const a = { nested: { n: 1 } };
const b = { nested: { ...a.nested } };
b.nested.n = 2;
console.log(a.nested.n);
console.log(a.nested === b.nested);`,
`const a = { n: 1 };
function change(value) {
  value.n = 3;
}
change(a);
console.log(a.n);
console.log(Object.keys(a).join(','));`,
`const a = { n: 1 };
function change(value) {
  value = { n: 3 };
  return value.n;
}
console.log(change(a));
console.log(a.n);`,
`const a = { n: 1, name: 'a' };
const b = { ...a, n: 4 };
console.log(b.n);
console.log(a.n);`,
`const a = { n: 1, name: 'a' };
const b = { n: 4, ...a };
console.log(b.n);
console.log(b.name);`,
`const a = { nested: { n: 1 } };
const b = structuredClone(a);
b.nested.n = 7;
console.log(a.nested.n);
console.log(b.nested.n);`
])
family('array-operations',1,'Core JavaScript','R148','core-javascript',
'Array methods differ in mutation and return values. map and filter create arrays; push and splice mutate the receiver, and assigning length can remove elements.',[
`const xs = [1, 2];
console.log(xs.push(3));
console.log(xs.join(','));`,
`const xs = [1, 2, 3];
console.log(xs.splice(1, 1).join(','));
console.log(xs.join(','));`,
`const xs = [1, 2];
console.log(xs.map(x => x * 2).join(','));
console.log(xs.join(','));`,
`const xs = [1, 2, 3];
console.log(xs.filter(x => x > 1).join(','));
console.log(xs.length);`,
`const xs = [3, 10, 2];
console.log(xs.sort().join(','));
console.log(xs[0]);`,
`const xs = [3, 10, 2];
console.log(xs.sort((a, b) => a - b).join(','));
console.log(xs[0]);`,
`const xs = [1, 2, 3];
xs.length = 1;
console.log(xs.join(','));
console.log(xs[1]);`,
`const xs = [1];
xs[3] = 4;
console.log(xs.length);
console.log(Object.keys(xs).join(','));`,
`const xs = [1, 2, 3];
console.log(xs.slice(1).join(','));
console.log(xs.join(','));`,
`const xs = [1, 2];
const ys = xs.reverse();
console.log(ys === xs);
console.log(xs.join(','));`
])
family('generator-steps',1,'Asynchronous programming','R152','05-asynchronous-programming',
'A generator body starts on the first next call and suspends at yield. next values are delivered into the previous yield expression; return completes iteration.',[
`function* gen() {
  console.log('start');
  yield 'a';
  console.log('resume');
  yield 'b';
}
const it = gen();
console.log('made');
console.log(it.next().value);
console.log(it.next().value);`,
`function* gen() {
  yield 'a';
  return 'b';
}
const it = gen();
console.log(JSON.stringify(it.next()));
console.log(JSON.stringify(it.next()));`,
`function* gen() {
  const x = yield 'ask';
  console.log(x);
}
const it = gen();
console.log(it.next('ignored').value);
it.next('reply');`,
`function* gen() {
  yield 'a';
  yield 'b';
  return 'c';
}
for (const value of gen()) console.log(value);
console.log('done');`,
`function* gen() {
  try {
    yield 'a';
    yield 'b';
  } finally {
    console.log('cleanup');
  }
}
const it = gen();
console.log(it.next().value);
console.log(it.return('stop').value);`,
`function* gen() {
  yield* ['a', 'b'];
  console.log('tail');
}
const it = gen();
console.log(it.next().value);
console.log(it.next().value);
it.next();`,
`function* gen() {
  console.log('body');
  yield 'a';
}
const it = gen();
console.log('created');
console.log(typeof it.next);`,
`function* gen() {
  try {
    yield 'a';
  } catch (e) {
    console.log(e.message);
  }
}
const it = gen();
console.log(it.next().value);
it.throw(new Error('caught'));`,
`function* gen() {
  yield 'a';
  yield 'b';
}
for (const value of gen()) {
  console.log(value);
  break;
}
console.log('after');`,
`function* gen() {
  yield 'a';
  return 'done';
}
const it = gen();
it.next();
console.log(it.next().done);
console.log(it.next().value);`
])
family('promise-settlement',1,'Asynchronous programming','R009','05-asynchronous-programming',
'Promise executors run synchronously. Settlement happens once; calling resolve or reject is not an implicit return, and attached reactions run later.',[
`const p = new Promise(resolve => {
  console.log('executor');
  resolve('value');
  console.log('tail');
});
p.then(console.log);
console.log('sync');`,
`new Promise(resolve => {
  resolve('first');
  resolve('second');
}).then(console.log);
console.log('sync');`,
`new Promise((resolve, reject) => {
  reject('failure');
  resolve('success');
}).then(console.log, console.log);
console.log('sync');`,
`new Promise(resolve => {
  resolve('ok');
  throw new Error('late');
}).then(console.log);
console.log('sync');`,
`new Promise(() => {
  console.log('executor');
  throw new Error('oops');
}).catch(e => console.log(e.message));
console.log('sync');`,
`const p = Promise.resolve('value');
p.then(() => console.log('one'));
p.then(() => console.log('two'));
console.log('sync');`,
`let finish;
const p = new Promise(resolve => {
  finish = resolve;
});
p.then(console.log);
console.log('before');
finish('settled');
console.log('after');`,
`Promise.resolve(Promise.resolve('inner')).then(console.log);
console.log('sync');`,
`Promise.reject('failure').catch(x => {
  console.log(x);
  return 'fixed';
}).then(console.log);
console.log('sync');`,
`new Promise(resolve => {
  console.log('before');
  resolve();
  console.log('after');
}).then(() => console.log('reaction'));
console.log('end');`
])
family('promise-chains',1,'Asynchronous programming','R009','05-asynchronous-programming',
'A then callback’s return value feeds the next reaction. Missing return yields undefined; throws reject the next promise, while callback registration is not callback execution.',[
`Promise.resolve('a').then(x => {
  console.log(x);
  return 'b';
}).then(console.log);
console.log('sync');`,
`Promise.resolve('a').then(x => {
  console.log(x);
}).then(x => console.log(String(x)));
console.log('sync');`,
`Promise.resolve('a').then(x => x + 'b').then(console.log);
console.log('sync');`,
`Promise.resolve().then(() => {
  throw new Error('bad');
}).catch(e => console.log(e.message)).then(() => console.log('after'));
console.log('sync');`,
`Promise.reject('bad').then(() => console.log('skip')).catch(console.log);
console.log('sync');`,
`Promise.resolve('a').then(null).then(console.log);
console.log('sync');`,
`const p = Promise.resolve();
p.then(() => console.log('first')).then(() => console.log('third'));
p.then(() => console.log('second'));
console.log('sync');`,
`Promise.resolve('a').then(() => Promise.resolve('b')).then(console.log);
console.log('sync');`,
`Promise.resolve('a').then(console.log('registered')).then(console.log);
console.log('sync');`,
`Promise.resolve().then(() => {
  console.log('one');
  return 'two';
}).then(x => console.log(x)).then(() => console.log('three'));
console.log('sync');`
])
family('await-basics',1,'Asynchronous programming','R032','05-asynchronous-programming',
'An async function executes until its await suspension. Even an already fulfilled value resumes later, and a return from async becomes a promise outcome.',[
`async function run() {
  console.log('start');
  await 0;
  console.log('resume');
}
run();
console.log('caller');`,
`async function run() {
  console.log('body');
  return 'value';
}
run().then(console.log);
console.log('caller');`,
`async function run() {
  console.log('one');
  await Promise.resolve();
  console.log('two');
  await 0;
  console.log('three');
}
run();
console.log('caller');`,
`async function run() {
  await 0;
  return 'value';
}
const p = run();
console.log(p instanceof Promise);
p.then(console.log);`,
`async function run() {
  console.log('before');
  throw new Error('bad');
}
run().catch(e => console.log(e.message));
console.log('caller');`,
`async function run() {
  try {
    await Promise.reject('bad');
  } catch (x) {
    console.log(x);
  }
  console.log('tail');
}
run();
console.log('caller');`,
`async function child() {
  console.log('child');
  return 'value';
}
async function run() {
  console.log(await child());
  console.log('tail');
}
run();
console.log('caller');`,
`async function run() {
  console.log('body');
  return Promise.resolve('value');
}
run().then(console.log);
console.log('caller');`,
`async function run() {
  console.log('body');
}
run().then(x => console.log(String(x)));
console.log('caller');`,
`async function run() {
  const x = await 'a';
  console.log(x);
}
console.log('before');
run();
console.log('after');`
])
family('microtask-fifo',1,'Asynchronous programming','R009,R031,R157','05-asynchronous-programming',
'Synchronous code finishes before queued microtasks. Promise reactions and queueMicrotask callbacks enter the microtask queue as they are scheduled; nested jobs join its tail.',[
`queueMicrotask(() => console.log('micro'));
console.log('sync');
Promise.resolve().then(() => console.log('promise'));`,
`Promise.resolve().then(() => console.log('promise'));
queueMicrotask(() => console.log('micro'));
console.log('sync');`,
`queueMicrotask(() => {
  console.log('one');
  queueMicrotask(() => console.log('three'));
});
queueMicrotask(() => console.log('two'));
console.log('sync');`,
`Promise.resolve().then(() => {
  console.log('one');
  queueMicrotask(() => console.log('three'));
});
queueMicrotask(() => console.log('two'));
console.log('sync');`,
`queueMicrotask(() => console.log('one'));
Promise.resolve().then(() => console.log('two')).then(() => console.log('three'));
console.log('sync');`,
`Promise.resolve().then(() => console.log('one')).then(() => console.log('three'));
Promise.resolve().then(() => console.log('two'));
console.log('sync');`,
`async function run() {
  console.log('start');
  await 0;
  console.log('await');
}
run();
queueMicrotask(() => console.log('micro'));
console.log('sync');`,
`queueMicrotask(() => console.log('micro'));
(async () => {
  await 0;
  console.log('await');
})();
console.log('sync');`,
`queueMicrotask(() => {
  console.log('one');
  Promise.resolve().then(() => console.log('three'));
});
Promise.resolve().then(() => console.log('two'));
console.log('sync');`,
`Promise.resolve().then(() => console.log('first'));
console.log('sync');
queueMicrotask(() => {
  console.log('second');
  console.log('same callback');
});`
])
family('event-basics',1,'Events','R034','06-events-and-event-loop',
'EventEmitter invokes ordinary listeners synchronously. once registrations run once, removing a registration changes later deliveries, and a listener’s return value is not an emitted result.',[
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('go', () => console.log('one'));
e.on('go', () => console.log('two'));
e.emit('go');
console.log('after');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.once('go', () => console.log('once'));
e.on('go', () => console.log('always'));
e.emit('go');
e.emit('go');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
console.log(e.emit('none'));
e.on('go', () => console.log('listener'));
console.log(e.emit('go'));`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
const fn = () => console.log('called');
e.on('go', fn);
e.off('go', fn);
console.log(e.emit('go'));
console.log('end');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('go', () => {
  console.log('listener');
  return 'value';
});
console.log(e.emit('go'));`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('go', () => console.log('last'));
e.prependListener('go', () => console.log('first'));
e.emit('go');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('go', () => console.log('one'));
e.removeAllListeners('go');
console.log(e.listenerCount('go'));
console.log(e.emit('go'));`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('go', value => console.log(value));
console.log('before');
e.emit('go', 'payload');
console.log('after');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('go', function () {
  console.log(this === e);
});
e.emit('go');
console.log('after');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
const fn = () => console.log('same');
e.on('go', fn);
e.on('go', fn);
e.emit('go');
console.log(e.listenerCount('go'));`
])
family('buffer-values',1,'Core APIs','R036','07-core-apis',
'Buffers represent bytes. Encoding, view versus copy operations and numeric element access determine the printed values; JavaScript character count need not match UTF-8 byte count.',[
`const b = Buffer.from('hi');
console.log(b.length);
console.log(b.toString('hex'));`,
`const b = Buffer.from([65, 66]);
console.log(b.toString());
console.log(b[0]);`,
`const b = Buffer.from('é');
console.log(b.length);
console.log('é'.length);`,
`const b = Buffer.alloc(2, 65);
console.log(b.toString());
console.log(b.length);`,
`const a = Buffer.from([1, 2]);
const b = Buffer.from(a);
b[0] = 9;
console.log(a[0]);
console.log(b[0]);`,
`const a = Buffer.from([1, 2]);
const b = a.subarray(0, 1);
b[0] = 9;
console.log(a[0]);
console.log(b.length);`,
`console.log(Buffer.byteLength('é', 'utf8'));
console.log(Buffer.from('é').toString('base64'));`,
`const a = Buffer.from('ab');
const b = Buffer.from('cd');
console.log(Buffer.concat([a, b]).toString());
console.log(a.toString());`,
`const b = Buffer.from('4142', 'hex');
console.log(b.toString());
console.log(b.length);`,
`const b = Buffer.alloc(3);
b.fill(7);
console.log([...b].join(','));
console.log(Buffer.isBuffer(b));`
])
family('commonjs-values',1,'Modules','R004,R005','03-modules',
'CommonJS starts exports as an alias of module.exports. Mutating the alias differs from rebinding it; top-level variables are not automatically properties of the export value.',[
`exports.name = 'first';
exports = { name: 'second' };
console.log(module.exports.name);
console.log(exports.name);`,
`module.exports = { name: 'new' };
exports.name = 'old alias';
console.log(module.exports.name);
console.log(exports.name);`,
`exports.name = 'a';
module.exports.name = 'b';
console.log(exports.name);
console.log(module.exports.name);`,
`module.exports = () => 'call';
console.log(typeof module.exports);
console.log(module.exports());`,
`const hidden = 'secret';
exports.visible = 'shown';
console.log(module.exports.hidden);
console.log(module.exports.visible);`,
`exports = module.exports = { value: 'shared' };
exports.value = 'changed';
console.log(module.exports.value);
console.log(exports === module.exports);`,
`exports.value = 'old';
const saved = module.exports;
module.exports = { value: 'new' };
console.log(saved.value);
console.log(module.exports.value);`,
`module.exports = 'text';
console.log(typeof module.exports);
console.log(typeof exports);`,
`module.exports = { nested: { value: 'a' } };
const copy = { ...module.exports };
copy.nested.value = 'b';
console.log(module.exports.nested.value);
console.log(copy === module.exports);`,
`exports.first = 1;
module.exports.second = 2;
console.log(Object.keys(module.exports).join(','));
console.log(exports === module.exports);`
])
family('object-descriptors',1,'Core JavaScript','R148','core-javascript',
'Property descriptors govern writability, enumeration and configuration. Object.freeze is shallow, and spread reads enumerable values rather than copying accessor descriptors.',[
`const x = {};
Object.defineProperty(x, 'hidden', { value: 1 });
console.log(Object.keys(x).length);
console.log(x.hidden);`,
`const x = { nested: { n: 1 } };
Object.freeze(x);
x.nested.n = 2;
console.log(x.nested.n);
console.log(Object.isFrozen(x.nested));`,
`const x = { get value() {
    console.log('getter');
    return 3;
  } };
const y = { ...x };
console.log(y.value);
console.log('get' in Object.getOwnPropertyDescriptor(y, 'value'));`,
`const x = { a: 1 };
Object.seal(x);
x.a = 2;
console.log(x.a);
console.log(Object.isExtensible(x));`,
`const x = { a: 1 };
Object.preventExtensions(x);
delete x.a;
console.log('a' in x);
console.log(Object.isExtensible(x));`,
`const x = {};
Object.defineProperty(x, 'a', { value: 1, enumerable: true });
console.log(Object.keys(x).join(','));
console.log(Object.getOwnPropertyDescriptor(x, 'a').writable);`,
`'use strict';
const x = Object.freeze({ a: 1 });
try {
  x.a = 2;
} catch (e) {
  console.log(e.name);
}
console.log(x.a);`,
`const x = Object.create({ inherited: 1 });
x.own = 2;
console.log(Object.keys(x).join(','));
console.log(x.inherited);`,
`const key = Symbol('key');
const x = { [key]: 1, a: 2 };
console.log(Object.keys(x).join(','));
console.log(Object.getOwnPropertySymbols(x).length);`,
`const x = { a: 1 };
Object.defineProperty(x, 'a', { enumerable: false });
console.log(Object.keys(x).length);
console.log(x.a);`
])
family('coercion-control',1,'Core JavaScript','R148','core-javascript',
'Boolean conversion, short-circuit evaluation and nullish coalescing follow different rules. Only evaluated operands can cause effects; nullish is narrower than falsy.',[
`console.log(Boolean([]));
console.log(Boolean(''));`,
`console.log(0 || 'fallback');
console.log(0 ?? 'fallback');`,
`console.log('' || 'fallback');
console.log('' ?? 'fallback');`,
`function run() {
  console.log('called');
  return 'value';
}
console.log(false && run());
console.log('end');`,
`function run() {
  console.log('called');
  return 'value';
}
console.log(true && run());
console.log('end');`,
`console.log(null ?? 'fallback');
console.log(false ?? 'fallback');`,
`console.log('2' + 1);
console.log('2' - 1);`,
`console.log(Number.isNaN('no'));
console.log(Number.isNaN(Number('no')));`,
`console.log(Object.is(NaN, NaN));
console.log(NaN === NaN);`,
`const x = null;
console.log(x?.name);
console.log(x?.name ?? 'missing');`
])
family('collection-identity',1,'Core JavaScript','R148','core-javascript',
'Map and Set compare object keys by identity. Collection updates and insertion ordering differ from stringifying objects or creating a deep structural comparison.',[
`const a = {};
const b = {};
const m = new Map([[a, 'a']]);
console.log(m.get(b));
console.log(m.get(a));`,
`const m = new Map([['a', 1], ['b', 2]]);
m.set('a', 3);
console.log([...m.keys()].join(','));
console.log(m.get('a'));`,
`const m = new Map([['a', 1], ['b', 2]]);
m.delete('a');
m.set('a', 3);
console.log([...m.keys()].join(','));
console.log(m.size);`,
`const s = new Set([1, 1, 2]);
console.log(s.size);
console.log([...s].join(','));`,
`const s = new Set([{}, {}]);
console.log(s.size);
console.log(s.has({}));`,
`const key = {};
const m = new Map([[key, 'value']]);
key.name = 'changed';
console.log(m.get(key));
console.log(m.size);`,
`const m = new Map([[1, 'number'], ['1', 'string']]);
console.log(m.size);
console.log(m.get(1));`,
`const s = new Set([NaN, NaN]);
console.log(s.size);
console.log(s.has(NaN));`,
`const m = new Map([['a', 1]]);
console.log(m.delete('a'));
console.log(m.delete('a'));`,
`const key = {};
const m = new WeakMap([[key, 'value']]);
console.log(m.get(key));
console.log(typeof m.keys);`
])
family('nexttick-context',2,'Event loop','R033,R157','06-events-and-event-loop',
'These standalone files run as CommonJS. Top-level nextTick work is drained before the microtask queue; nextTick scheduled inside a running microtask does not interrupt that microtask drain.',[
`process.nextTick(() => console.log('tick'));
Promise.resolve().then(() => console.log('promise'));
console.log('sync');`,
`Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('tick'));
console.log('sync');`,
`process.nextTick(() => {
  console.log('tick1');
  process.nextTick(() => console.log('tick2'));
});
Promise.resolve().then(() => console.log('promise'));
console.log('sync');`,
`process.nextTick(() => {
  console.log('tick');
  queueMicrotask(() => console.log('nested micro'));
});
queueMicrotask(() => console.log('micro'));
console.log('sync');`,
`queueMicrotask(() => {
  console.log('micro');
  process.nextTick(() => console.log('tick'));
});
queueMicrotask(() => console.log('second micro'));
console.log('sync');`,
`Promise.resolve().then(() => {
  console.log('promise');
  process.nextTick(() => console.log('tick'));
}).then(() => console.log('chain'));
console.log('sync');`,
`process.nextTick(() => console.log('tick'));
(async () => {
  console.log('async');
  await 0;
  console.log('await');
})();
console.log('sync');`,
`process.nextTick(() => {
  console.log('tick1');
  Promise.resolve().then(() => console.log('nested promise'));
});
process.nextTick(() => console.log('tick2'));
console.log('sync');`,
`Promise.resolve().then(() => console.log('promise1'));
process.nextTick(() => console.log('tick'));
Promise.resolve().then(() => console.log('promise2'));
console.log('sync');`,
`process.nextTick(() => {
  console.log('tick');
  console.log('same callback');
});
queueMicrotask(() => console.log('micro'));
console.log('sync');`
])
family('rejection-paths',2,'Errors','R016,R009','10-error-handling',
'A rejection skips fulfillment-only handlers until a rejection handler is reached. Returning normally from catch recovers; throwing or returning a rejected promise preserves failure.',[
`Promise.reject('bad').catch(x => {
  console.log(x);
  return 'fixed';
}).then(console.log);
console.log('sync');`,
`Promise.reject('bad').catch(x => {
  console.log(x);
  throw 'again';
}).catch(console.log);
console.log('sync');`,
`Promise.resolve('ok').then(() => {
  throw 'bad';
}, () => console.log('same then error')).catch(console.log);
console.log('sync');`,
`Promise.reject('bad').then(() => console.log('skip')).then(() => console.log('also skip')).catch(console.log);
console.log('sync');`,
`Promise.resolve('ok').catch(() => console.log('skip')).then(console.log);
console.log('sync');`,
`Promise.reject('bad').catch(() => {
}).then(x => console.log(String(x)));
console.log('sync');`,
`Promise.reject('bad').catch(() => Promise.reject('replacement')).catch(console.log);
console.log('sync');`,
`Promise.resolve('ok').then(x => {
  console.log(x);
  return Promise.reject('bad');
}).catch(console.log);
console.log('sync');`,
`Promise.reject('bad').then(null, x => {
  console.log(x);
  return 'ok';
}).then(console.log);
console.log('sync');`,
`const p = Promise.reject('bad');
p.catch(() => console.log('handled'));
p.then(null, () => console.log('also handled'));
console.log('sync');`
])
family('finally-outcomes',2,'Errors','R016,R009','10-error-handling',
'finally observes completion without receiving the result argument. A normal return preserves the original outcome; throwing or returning a rejected promise replaces it.',[
`Promise.resolve('value').finally(() => console.log('cleanup')).then(console.log);
console.log('sync');`,
`Promise.resolve('value').finally(() => 'replacement').then(console.log);
console.log('sync');`,
`Promise.reject('bad').finally(() => console.log('cleanup')).catch(console.log);
console.log('sync');`,
`Promise.resolve('value').finally(() => {
  throw 'cleanup failed';
}).catch(console.log);
console.log('sync');`,
`Promise.reject('bad').finally(() => 'fixed').catch(console.log);
console.log('sync');`,
`Promise.resolve('value').finally(x => console.log(String(x))).then(console.log);
console.log('sync');`,
`Promise.resolve('value').finally(() => Promise.reject('other')).catch(console.log);
console.log('sync');`,
`Promise.reject('bad').finally(() => {
  throw 'other';
}).catch(console.log);
console.log('sync');`,
`Promise.resolve('value').finally(() => console.log('one')).finally(() => console.log('two')).then(console.log);
console.log('sync');`,
`Promise.reject('bad').catch(() => 'fixed').finally(() => console.log('cleanup')).then(console.log);
console.log('sync');`
])
family('async-catch',2,'Errors','R016,R032','10-error-handling',
'The synchronous prefix runs before the caller continues; await defers the continuation. An awaited rejection enters its surrounding catch, while an unawaited returned rejection escapes that catch. Finally executes on exit and can replace a return or failure.',[
`async function run() {
  try {
    await Promise.reject('bad');
  } catch (x) {
    console.log(x);
  }
  console.log('after');
}
run();
console.log('sync');`,
`async function run() {
  try {
    return Promise.reject('bad');
  } catch {
    console.log('inner');
  }
}
run().catch(x => console.log('outer', x));
console.log('sync');`,
`async function run() {
  try {
    return await Promise.reject('bad');
  } catch (x) {
    console.log('inner', x);
    return 'fixed';
  }
}
run().then(console.log);
console.log('sync');`,
`async function run() {
  try {
    throw 'bad';
  } catch (x) {
    console.log(x);
  } finally {
    console.log('cleanup');
  }
}
run();
console.log('sync');`,
`async function run() {
  try {
    await 0;
    throw 'bad';
  } finally {
    console.log('cleanup');
  }
}
run().catch(console.log);
console.log('sync');`,
`async function run() {
  try {
    return 'try';
  } finally {
    return 'finally';
  }
}
run().then(console.log);
console.log('sync');`,
`async function run() {
  try {
    await 0;
    return 'value';
  } finally {
    console.log('cleanup');
  }
}
run().then(console.log);
console.log('sync');`,
`async function run() {
  try {
    await Promise.reject('bad');
  } catch (x) {
    throw 'again';
  }
}
run().catch(console.log);
console.log('sync');`,
`async function run() {
  try {
    console.log('try');
    await 0;
  } finally {
    console.log('finally');
    await 0;
    console.log('after cleanup');
  }
}
run();
console.log('sync');`,
`async function run() {
  try {
    await Promise.resolve('ok');
    console.log('success');
  } catch {
    console.log('failure');
  }
  console.log('done');
}
run();
console.log('sync');`
])
family('timer-microtasks',2,'Event loop','R156,R157','06-events-and-event-loop',
'A timer waits until the current stack and pending microtasks finish. Microtasks scheduled inside a callback run after that callback returns; these examples avoid competing top-level timer/immediate races.',[
`setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
console.log('sync');`,
`setTimeout(() => {
  console.log('timer');
  queueMicrotask(() => console.log('micro'));
  console.log('tail');
}, 0);
console.log('sync');`,
`setTimeout(() => {
  console.log('timer');
  Promise.resolve().then(() => console.log('promise'));
  process.nextTick(() => console.log('tick'));
}, 0);
console.log('sync');`,
`Promise.resolve().then(() => {
  console.log('promise');
  setTimeout(() => console.log('timer'), 0);
});
console.log('sync');`,
`setTimeout(() => {
  console.log('outer');
  setTimeout(() => console.log('inner'), 0);
  console.log('tail');
}, 0);
console.log('sync');`,
`const timer = setTimeout(() => console.log('cancelled'), 0);
clearTimeout(timer);
queueMicrotask(() => console.log('micro'));
console.log('sync');`,
`setImmediate(() => {
  console.log('immediate');
  queueMicrotask(() => console.log('micro'));
  console.log('tail');
});
console.log('sync');`,
`setImmediate(() => {
  console.log('outer');
  setImmediate(() => console.log('inner'));
  Promise.resolve().then(() => console.log('promise'));
});
console.log('sync');`,
`setTimeout(async () => {
  console.log('timer');
  await 0;
  console.log('await');
}, 0);
console.log('sync');`,
`queueMicrotask(() => {
  console.log('micro');
  queueMicrotask(() => console.log('nested'));
});
setImmediate(() => console.log('immediate'));
console.log('sync');`
])
family('event-mutations',2,'Events','R034,R033','06-events-and-event-loop',
'emit delivers a synchronous snapshot of the listeners for that emission. Async listener continuations are not awaited by emit, and nested emits can run before the outer listener returns.',[
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', async () => {
  console.log('start');
  await 0;
  console.log('resume');
});
e.emit('x');
console.log('after emit');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
function second() {
  console.log('second');
}
e.on('x', () => {
  console.log('first');
  e.off('x', second);
});
e.on('x', second);
e.emit('x');
e.emit('x');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.once('x', () => {
  console.log('once');
  e.on('x', () => console.log('added'));
});
e.emit('x');
console.log('between');
e.emit('x');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('a', () => {
  console.log('a start');
  e.emit('b');
  console.log('a end');
});
e.on('b', () => console.log('b'));
e.emit('a');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('error', error => console.log(error.message));
e.emit('error', new Error('handled'));
console.log('after');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
try {
  e.emit('error', new Error('caught'));
} catch (error) {
  console.log(error.message);
}
console.log('after');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', () => {
  console.log('one');
  throw new Error('stop');
});
e.on('x', () => console.log('two'));
try {
  e.emit('x');
} catch (error) {
  console.log(error.message);
}`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
const fn = () => console.log('same');
e.on('x', fn);
e.on('x', fn);
e.off('x', fn);
e.emit('x');
console.log(e.listenerCount('x'));`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('x', () => queueMicrotask(() => console.log('micro')));
e.on('x', () => console.log('sync listener'));
e.emit('x');
console.log('after');`,
`const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.once('x', () => {
  console.log('once');
  e.emit('x');
});
console.log(e.emit('x'));
console.log(e.listenerCount('x'));`
])
family('all-settled',2,'Asynchronous programming','R009,R031,R157','05-asynchronous-programming',
'Promise.all and allSettled preserve input positions in their results. all rejects on an input rejection; allSettled produces outcome records. They do not cancel already started work.',[
`Promise.all([Promise.resolve('a'), Promise.resolve('b')]).then(xs => console.log(xs.join(',')));
console.log('sync');`,
`Promise.all([Promise.resolve('a'), Promise.reject('bad')]).then(() => console.log('success')).catch(console.log);
console.log('sync');`,
`Promise.allSettled([Promise.resolve('a'), Promise.reject('bad')]).then(xs => console.log(xs.map(x => x.status).join(',')));
console.log('sync');`,
`Promise.all([]).then(xs => console.log(xs.length));
console.log('sync');`,
`Promise.all([1, Promise.resolve(2)]).then(xs => console.log(xs.join(',')));
console.log('sync');`,
`let finish;
const slow = new Promise(resolve => {
  finish = resolve;
});
Promise.all([slow, Promise.resolve('fast')]).then(xs => console.log(xs.join(',')));
finish('slow');
console.log('sync');`,
`Promise.allSettled([Promise.reject('bad')]).then(xs => console.log(xs[0].reason));
console.log('sync');`,
`const a = Promise.reject('bad');
const b = Promise.resolve().then(() => console.log('still running'));
Promise.all([a, b]).catch(console.log);
console.log('sync');`,
`Promise.all([Promise.resolve('a')]).then(xs => {
  console.log(xs[0]);
  return 'done';
}).then(console.log);
console.log('sync');`,
`Promise.allSettled([]).then(xs => console.log(JSON.stringify(xs)));
console.log('sync');`
])
family('race-any',2,'Asynchronous programming','R009,R031,R157','05-asynchronous-programming',
'race follows the first settlement; any follows the first fulfillment and rejects with AggregateError only when every input rejects. Neither cancels other input operations.',[
`Promise.race([Promise.resolve('a'), Promise.resolve('b')]).then(console.log);
console.log('sync');`,
`Promise.race([Promise.reject('bad'), Promise.resolve('ok')]).then(console.log, console.log);
console.log('sync');`,
`Promise.any([Promise.reject('bad'), Promise.resolve('ok')]).then(console.log);
console.log('sync');`,
`Promise.any([Promise.reject('a'), Promise.reject('b')]).catch(error => console.log(error.errors.join(',')));
console.log('sync');`,
`Promise.any([]).catch(error => console.log(error.name));
console.log('sync');`,
`Promise.race([]).then(() => console.log('settled'));
queueMicrotask(() => console.log('micro'));
console.log('sync');`,
`let finish;
const slow = new Promise(resolve => {
  finish = resolve;
});
Promise.race([slow, Promise.resolve('fast')]).then(console.log);
queueMicrotask(() => {
  console.log('finish slow');
  finish('slow');
});
console.log('sync');`,
`Promise.any([Promise.resolve('first'), Promise.resolve('second')]).then(console.log);
console.log('sync');`,
`Promise.race([Promise.resolve('value')]).finally(() => console.log('cleanup')).then(console.log);
console.log('sync');`,
`Promise.any([Promise.reject('bad')]).catch(error => console.log(error.errors[0]));
console.log('sync');`
])
family('iteration-control',2,'Asynchronous programming','R031,R032,R157','05-asynchronous-programming',
'Await inside a for loop suspends each iteration, while building an array of promises can start operations before waiting. A loop’s synchronous portion still runs in normal statement order.',[
`async function run() {
  for (const x of ['a','b']) {
    console.log('start', x);
    await 0;
    console.log('end', x);
  }
}
run();
console.log('caller');`,
`async function run() {
  const xs = ['a','b'].map(async x => {
    console.log('start', x);
    await 0;
    console.log('end', x);
  });
  await Promise.all(xs);
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  for (const x of ['a','b']) {
    await 0;
    console.log(x);
    break;
  }
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  for (const x of ['a','b']) {
    if (x === 'a') continue;
    await 0;
    console.log(x);
  }
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  for (const x of ['a','b']) console.log(x);
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  for await (const x of ['a','b']) console.log(x);
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  for (const x of [Promise.resolve('a'), Promise.resolve('b')]) console.log(await x);
}
run();
console.log('caller');`,
`async function run() {
  let n = 0;
  while (n < 2) {
    console.log('before', n);
    await 0;
    n++;
  }
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  do {
    console.log('body');
    await 0;
  } while (false);
  console.log('done');
}
run();
console.log('caller');`,
`async function run() {
  await Promise.all(['a','b'].map(x => {
    console.log(x);
    return x;
  }));
  console.log('done');
}
run();
console.log('caller');`
])
family('array-async',2,'Asynchronous programming','R031,R032,R157','05-asynchronous-programming',
'Array callback methods do not generally await async callbacks. forEach returns undefined; map returns values (including promises), and a Promise object is truthy for synchronous filtering.',[
`async function run() {
  ['a','b'].forEach(async x => {
    await 0;
    console.log(x);
  });
  console.log('done');
}
run();
console.log('caller');`,
`const xs = [1,2].map(async x => x * 2);
console.log(xs[0] instanceof Promise);
Promise.all(xs).then(values => console.log(values.join(',')));`,
`const xs = [1,2].filter(async x => x === 1);
console.log(xs.join(','));
console.log(xs.length);`,
`const result = ['a'].forEach(x => console.log(x));
console.log(String(result));`,
`async function run() {
  await ['a','b'].forEach(async x => {
    await 0;
    console.log(x);
  });
  console.log('after await');
}
run();
console.log('caller');`,
`const result = [1,2].some(async () => false);
console.log(result);
console.log(typeof result);`,
`const result = [1,2].every(async () => false);
console.log(result);
console.log(typeof result);`,
`const result = [1,2].find(async x => x === 2);
console.log(result);
console.log('done');`,
`const xs = [1,2].map(x => {
  console.log('map', x);
  return Promise.resolve(x);
});
Promise.all(xs).then(() => console.log('all'));
console.log('caller');`,
`async function run() {
  const results = await Promise.all([1,2].map(async x => x * 2));
  console.log(results.join(','));
}
run();
console.log('caller');`
])
family('async-generators',3,'Asynchronous programming','R070,R031','05-asynchronous-programming',
'Async generators expose promise-based iterator steps. Their body starts on resume, and for-await iteration waits for each step before entering its body.',[
`async function* gen() {
  console.log('start');
  yield 'a';
  console.log('resume');
  yield 'b';
}
(async () => {
  for await (const x of gen()) console.log(x);
})();
console.log('caller');`,
`async function* gen() {
  yield 'a';
  return 'done';
}
const it = gen();
it.next().then(x => console.log(x.value));
console.log('caller');`,
`async function* gen() {
  await 0;
  console.log('body');
  yield 'a';
}
const it = gen();
console.log('created');
it.next().then(x => console.log(x.value));
console.log('caller');`,
`async function* gen() {
  yield 'a';
  yield 'b';
}
(async () => {
  for await (const x of gen()) {
    console.log(x);
    break;
  }
  console.log('done');
})();
console.log('caller');`,
`async function* gen() {
  try {
    yield 'a';
  } finally {
    console.log('cleanup');
  }
}
(async () => {
  for await (const x of gen()) {
    console.log(x);
    break;
  }
})();
console.log('caller');`,
`async function* gen() {
  throw new Error('bad');
}
gen().next().catch(e => console.log(e.message));
console.log('caller');`,
`async function* gen() {
  yield Promise.resolve('a');
}
gen().next().then(x => console.log(x.value));
console.log('caller');`,
`async function* gen() {
  console.log('never started');
  yield 'a';
}
const it = gen();
console.log('created');
console.log(typeof it.next);`,
`async function* gen() {
  yield 'a';
  return 'done';
}
(async () => {
  const it = gen();
  console.log((await it.next()).value);
  console.log((await it.next()).value);
})();
console.log('caller');`,
`async function* gen() {
  yield* ['a','b'];
  console.log('tail');
}
(async () => {
  for await (const x of gen()) console.log(x);
})();
console.log('caller');`
])
family('adapter-flow',2,'Frameworks','R168,R169','16-framework-applications',
'The provided functions are synchronous mocks, not Express itself: send only logs, and next calls the supplied callback immediately. Sending a response does not return from its caller.',[
`const send = x => console.log('send', x);
const next = () => console.log('next');
function route() {
  send('bad');
  next();
}
route();
console.log('after');`,
`const send = x => console.log('send', x);
const next = () => console.log('next');
function route() {
  return send('bad');
  next();
}
route();
console.log('after');`,
`const send = x => console.log('send', x);
function route() {
  if (true) {
    send('bad');
    return;
  }
  send('ok');
}
route();
console.log('after');`,
`function first(next) {
  console.log('before');
  next();
  console.log('after');
}
first(() => console.log('handler'));
console.log('done');`,
`function first(next) {
  console.log('before');
  return next();
}
first(() => {
  console.log('handler');
  return 'result';
});
console.log('done');`,
`const send = x => console.log('send', x);
async function route() {
  send('start');
  await 0;
  send('finish');
}
route();
console.log('caller');`,
`function route(next) {
  console.log('route');
  next(new Error('bad'));
  console.log('tail');
}
route(error => console.log(error.message));
console.log('done');`,
`function route(next) {
  console.log('route');
  return next(new Error('bad'));
}
route(error => console.log(error.message));
console.log('done');`,
`function route() {
  try {
    console.log('try');
    return;
  } finally {
    console.log('cleanup');
  }
}
route();
console.log('after');`,
`function first(next) {
  console.log('one');
  next(() => console.log('three'));
}
first(last => {
  console.log('two');
  last();
});
console.log('done');`
])
family('error-values',2,'Errors','R017,R044','10-error-handling',
'Error objects can carry names, causes and custom properties, but only explicit throws or rejected outcomes transfer control. Catch handles the actual thrown value.',[
`const error = new Error('bad');
console.log(error.message);
console.log(error.name);`,
`class Conflict extends Error {
  constructor() {
    super('conflict');
    this.name = 'Conflict';
  }
}
const error = new Conflict();
console.log(error instanceof Error);
console.log(error.name);`,
`const cause = new Error('root');
const error = new Error('outer', { cause });
console.log(error.message);
console.log(error.cause.message);`,
`function run() {
  new Error('not thrown');
  console.log('continues');
}
run();
console.log('done');`,
`try {
  throw 'text';
} catch (error) {
  console.log(typeof error);
  console.log(error);
}`,
`try {
  throw new Error('bad');
} catch (error) {
  console.log(error.message);
} finally {
  console.log('cleanup');
}
console.log('done');`,
`function run() {
  try {
    throw new Error('bad');
  } catch (error) {
    console.log(error.message);
    return 'fixed';
  }
}
console.log(run());`,
`const error = Object.assign(new Error('bad'), { code: 'E_BAD' });
console.log(error.code);
console.log(error instanceof Error);`,
`Promise.resolve(new Error('value')).then(error => console.log(error.message));
console.log('sync');`,
`async function run() {
  return new Error('value');
}
run().then(error => console.log(error.message));
console.log('sync');`
])
family('stream-consumption',2,'Core APIs','R042,R113','07-core-apis',
'The built-in stream APIs provide iterator, transform and completion boundaries. Read the actual chunk mode and awaited completion: source construction alone is not the final consumer result.',[
`const { Readable } = require('node:stream');
(async () => {
  console.log('start');
  for await (const x of Readable.from(['a','b'])) console.log(x);
  console.log('end');
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
const source = Readable.from(['a','b']);
console.log(source.readableObjectMode);
console.log('created');`,
`const { Readable } = require('node:stream');
(async () => {
  const xs = await Readable.from([1,2]).toArray();
  console.log(xs.join(','));
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  for await (const x of Readable.from([Promise.resolve('a')])) console.log(x);
  console.log('done');
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  let n = 0;
  for await (const x of Readable.from([1,2,3])) n += x;
  console.log(n);
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  for await (const x of Readable.from(['a','b'])) {
    console.log(x);
    break;
  }
  console.log('done');
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  try {
    for await (const x of Readable.from([Promise.reject(new Error('bad'))])) console.log(x);
  } catch (e) {
    console.log(e.message);
  }
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  const xs = await Readable.from([1,2]).map(x => x * 2).toArray();
  console.log(xs.join(','));
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  const xs = await Readable.from([1,2,3]).filter(x => x > 1).toArray();
  console.log(xs.join(','));
})();
console.log('caller');`,
`const { Readable } = require('node:stream');
(async () => {
  const n = await Readable.from([1,2,3]).reduce((sum, x) => sum + x, 0);
  console.log(n);
})();
console.log('caller');`
])
family('transaction-mock',3,'Databases','R138','17-databases',
'This is an in-memory transaction mock: only explicit calls log begin, commit and rollback. Awaited failures enter catch; finally runs for both success and failure. There is no real database or automatic rollback.',[
`async function run() {
  console.log('begin');
  try {
    await Promise.resolve();
    console.log('write');
    console.log('commit');
  } catch {
    console.log('rollback');
  } finally {
    console.log('release');
  }
}
run();
console.log('caller');`,
`async function run() {
  console.log('begin');
  try {
    await Promise.reject('failed');
    console.log('commit');
  } catch (x) {
    console.log(x);
    console.log('rollback');
  } finally {
    console.log('release');
  }
}
run();
console.log('caller');`,
`async function run() {
  try {
    console.log('begin');
    return 'early';
  } finally {
    console.log('release');
  }
}
run().then(console.log);
console.log('caller');`,
`async function run() {
  try {
    console.log('begin');
    throw 'failed';
  } catch (x) {
    console.log('rollback');
    throw x;
  } finally {
    console.log('release');
  }
}
run().catch(console.log);
console.log('caller');`,
`async function run() {
  console.log('begin');
  await 0;
  console.log('debit');
  await 0;
  console.log('credit');
  console.log('commit');
}
run();
console.log('caller');`,
`async function run() {
  console.log('begin');
  try {
    await 0;
    console.log('debit');
    throw 'credit failed';
  } catch {
    console.log('rollback');
  }
}
run();
console.log('caller');`,
`async function run() {
  try {
    console.log('begin');
    return Promise.reject('write failed');
  } catch {
    console.log('rollback');
  } finally {
    console.log('release');
  }
}
run().catch(console.log);
console.log('caller');`,
`async function run() {
  try {
    console.log('begin');
    return await Promise.reject('write failed');
  } catch {
    console.log('rollback');
    return 'handled';
  } finally {
    console.log('release');
  }
}
run().then(console.log);
console.log('caller');`,
`async function run() {
  try {
    console.log('commit');
    return 'saved';
  } finally {
    await 0;
    console.log('release');
  }
}
run().then(console.log);
console.log('caller');`,
`async function run() {
  try {
    console.log('begin');
    throw 'write failed';
  } finally {
    console.log('release');
    throw 'cleanup failed';
  }
}
run().catch(console.log);
console.log('caller');`
])
family('retry-mock',3,'Architecture','R101','18-architecture',
'These functions model attempts locally, without network IO. A retry occurs only where the loop or catch explicitly calls the operation again; returning, rethrowing and awaited cleanup change the flow.',[
`let n = 0;
async function work() {
  console.log('attempt', ++n);
  if (n === 1) throw 'temporary';
  return 'ok';
}
(async () => {
  try {
    console.log(await work());
  } catch {
    console.log(await work());
  }
})();
console.log('caller');`,
`let n = 0;
async function work() {
  console.log('attempt', ++n);
  throw 'failed';
}
work().catch(console.log);
console.log('caller');`,
`let n = 0;
async function work() {
  console.log('attempt', ++n);
  return 'ok';
}
(async () => {
  for (let i = 0; i < 2; i++) {
    console.log(await work());
    break;
  }
})();
console.log('caller');`,
`let n = 0;
async function work() {
  console.log('attempt', ++n);
  throw 'failed';
}
(async () => {
  for (let i = 0; i < 2; i++) {
    try {
      await work();
    } catch {
      console.log('retry');
    }
  }
  console.log('stop');
})();
console.log('caller');`,
`async function work() {
  console.log('attempt');
  throw 'failed';
}
work().catch(() => 'fallback').then(console.log);
console.log('caller');`,
`async function work() {
  console.log('attempt');
  throw 'failed';
}
work().catch(error => {
  console.log('observed');
  throw error;
}).catch(console.log);
console.log('caller');`,
`let n = 0;
async function work() {
  console.log('attempt', ++n);
  return 'ok';
}
Promise.all([work(), work()]).then(xs => console.log(xs.join(',')));
console.log('caller');`,
`let n = 0;
function work() {
  console.log('attempt', ++n);
  if (n === 1) throw 'failed';
  return 'ok';
}
try {
  work();
} catch {
  console.log(work());
}
console.log('caller');`,
`let n = 0;
async function work() {
  console.log('attempt', ++n);
  if (n < 2) throw 'failed';
  return 'ok';
}
(async () => {
  for (;;) {
    try {
      console.log(await work());
      return;
    } catch {
      await 0;
      console.log('backoff');
    }
  }
})();
console.log('caller');`,
`async function work() {
  console.log('attempt');
  return 'ok';
}
work().finally(() => console.log('cleanup')).then(console.log);
console.log('caller');`
])
family('dependency-selection',3,'Patterns','R063,R172','18-patterns',
'The code selects or wraps in-memory collaborators. Passing a function differs from calling it, closures can retain a particular dependency, and explicit delegation determines invocation order.',[
`function service(repo) {
  return () => repo.save();
}
const run = service({ save: () => console.log('saved') });
console.log('built');
run();`,
`const strategies = { fast: () => console.log('fast'), safe: () => console.log('safe') };
const run = strategies.safe;
console.log('chosen');
run();`,
`function wrap(fn) {
  return () => {
    console.log('before');
    fn();
    console.log('after');
  };
}
const run = wrap(() => console.log('work'));
run();`,
`function build(repo) {
  return () => repo.name;
}
let repo = { name: 'first' };
const run = build(repo);
repo = { name: 'second' };
console.log(run());
console.log(repo.name);`,
`function build(repo) {
  return () => repo.name;
}
const repo = { name: 'first' };
const run = build(repo);
repo.name = 'changed';
console.log(run());
console.log(repo.name);`,
`const repo = { save: () => console.log('save') };
function service(fn) {
  console.log(typeof fn);
}
service(repo.save());
console.log('after');`,
`const repo = { save: () => console.log('save') };
function service(fn) {
  console.log(typeof fn);
  fn();
}
service(repo.save);
console.log('after');`,
`function compose(a, b) {
  return () => {
    a();
    b();
  };
}
const run = compose(() => console.log('validate'), () => console.log('persist'));
console.log('ready');
run();`,
`const registry = new Map([['a', () => console.log('a')], ['b', () => console.log('b')]]);
registry.get('b')();
console.log(registry.size);`,
`function build(fn) {
  return { http: () => fn('http'), job: () => fn('job') };
}
const app = build(console.log);
app.job();
app.http();`
])
family('concurrency-boundaries',3,'Concurrency','R080,R101','09-concurrency',
'These promise-based operations run on one JavaScript thread. Calls execute their synchronous prefixes immediately; awaiting aggregate completion differs from awaiting operations one at a time.',[
`async function task(x) {
  console.log('start', x);
  await 0;
  console.log('end', x);
}
(async () => {
  await task('a');
  await task('b');
})();
console.log('caller');`,
`async function task(x) {
  console.log('start', x);
  await 0;
  console.log('end', x);
}
Promise.all([task('a'), task('b')]).then(() => console.log('all'));
console.log('caller');`,
`async function task(x) {
  console.log('start', x);
  await 0;
  return x;
}
(async () => {
  const a = task('a');
  const b = task('b');
  console.log(await a);
  console.log(await b);
})();
console.log('caller');`,
`async function task(x) {
  console.log('start', x);
  await 0;
  console.log('end', x);
}
['a','b'].forEach(task);
console.log('caller');`,
`async function task(x) {
  console.log('start', x);
  await 0;
  console.log('end', x);
}
(async () => {
  for (const x of ['a','b']) await task(x);
  console.log('all');
})();
console.log('caller');`,
`let active = 0;
async function task(x) {
  console.log('active', ++active);
  await 0;
  console.log('finish', x);
  active--;
}
Promise.all([task('a'),task('b')]).then(() => console.log('left', active));
console.log('caller');`,
`let active = 0;
async function task() {
  console.log('active', ++active);
  await 0;
  active--;
}
(async () => {
  await task();
  await task();
  console.log('left', active);
})();
console.log('caller');`,
`async function task(x) {
  await 0;
  console.log(x);
  return x;
}
Promise.all(['a','b'].map(task)).then(xs => console.log(xs.join(',')));
console.log('caller');`,
`async function task(x) {
  console.log(x);
  return x;
}
const factories = ['a','b'].map(x => () => task(x));
console.log('built');
factories[1]().then(console.log);`,
`async function task(x) {
  console.log(x);
  await 0;
  return x;
}
(async () => {
  const a = task('a');
  console.log('between');
  await a;
  console.log('after');
})();
console.log('caller');`
])
family('binary-views',4,'Core APIs','R036,R118','07-core-apis',
'Buffer subarray and typed-array views can share underlying bytes; copying operations can break that alias. Byte offsets, typed-array element widths and encoding determine the visible values.',[
`const a = Buffer.from([1,2,3]);
const b = a.subarray(1);
b[0] = 9;
console.log([...a].join(','));
console.log([...b].join(','));`,
`const a = Buffer.from([1,2,3]);
const b = Buffer.from(a.subarray(1));
b[0] = 9;
console.log([...a].join(','));
console.log([...b].join(','));`,
`const a = Buffer.alloc(4);
a.writeUInt16BE(258, 0);
console.log([...a].join(','));
console.log(a.readUInt16LE(0));`,
`const a = Buffer.alloc(4);
a.writeUInt16LE(258, 0);
console.log([...a].join(','));
console.log(a.readUInt16BE(0));`,
`const a = new Uint8Array([1,2]);
const b = Buffer.from(a.buffer);
b[0] = 9;
console.log(a[0]);
console.log(b[0]);`,
`const a = new Uint8Array([1,2]);
const b = Buffer.from(a);
b[0] = 9;
console.log(a[0]);
console.log(b[0]);`,
`const a = Buffer.from([1,2,3,4]);
const b = a.subarray(1,3);
b.fill(7);
console.log([...a].join(','));
console.log(b.length);`,
`const a = Buffer.from('abcd');
const b = a.subarray(1,3);
console.log(b.toString());
console.log(a.toString());`,
`const a = Buffer.from([1,2,3]);
a.copy(a, 1, 0, 2);
console.log([...a].join(','));
console.log(a.length);`,
`const a = Buffer.from('é');
const b = a.subarray(0,1);
console.log(a.toString('hex'));
console.log(b.toString('hex'));`
])
family('abort-lifecycle',4,'Core APIs','R119','07-core-apis',
'AbortController records its first abort reason and dispatches its abort event synchronously. A late listener is not automatically replayed the prior event, and cancellation must be observed cooperatively.',[
`const c = new AbortController();
c.signal.addEventListener('abort', () => console.log('listener'));
console.log('before');
c.abort('stop');
console.log(c.signal.aborted);`,
`const c = new AbortController();
c.abort('first');
c.abort('second');
console.log(c.signal.reason);
console.log(c.signal.aborted);`,
`const c = new AbortController();
c.abort('stop');
c.signal.addEventListener('abort', () => console.log('late'));
console.log(c.signal.aborted);
console.log('done');`,
`const c = new AbortController();
try {
  c.signal.throwIfAborted();
  console.log('active');
} catch {
  console.log('aborted');
}
console.log('done');`,
`const c = new AbortController();
c.abort('stop');
try {
  c.signal.throwIfAborted();
  console.log('active');
} catch (x) {
  console.log(x);
}
console.log('done');`,
`const c = new AbortController();
c.signal.addEventListener('abort', () => queueMicrotask(() => console.log('micro')));
c.abort();
console.log('after');`,
`const c = new AbortController();
const fn = () => console.log('listener');
c.signal.addEventListener('abort', fn);
c.signal.removeEventListener('abort', fn);
c.abort();
console.log(c.signal.aborted);
console.log('done');`,
`const c = new AbortController();
c.signal.addEventListener('abort', () => console.log('once'), { once: true });
c.abort();
c.abort();
console.log('done');`,
`const a = new AbortController();
const b = new AbortController();
const signal = AbortSignal.any([a.signal,b.signal]);
b.abort('b');
a.abort('a');
console.log(signal.reason);
console.log(signal.aborted);`,
`const signal = AbortSignal.abort('already');
console.log(signal.reason);
try {
  signal.throwIfAborted();
} catch (x) {
  console.log(x);
}`
])
family('url-boundaries',4,'Core APIs','R015,R119','07-core-apis',
'The WHATWG URL API separates components and URLSearchParams decodes and updates query values. Reading a parameter, reading its raw search text and resolving a relative URL are different operations.',[
`const u = new URL('https://example.test/a?x=a%26b');
console.log(u.searchParams.get('x'));
console.log(u.pathname);`,
`const u = new URL('https://example.test/a?x=1&x=2');
console.log(u.searchParams.get('x'));
console.log(u.searchParams.getAll('x').join(','));`,
`const u = new URL('/next', 'https://example.test/base/path');
console.log(u.pathname);
console.log(u.origin);`,
`const u = new URL('next', 'https://example.test/base/path');
console.log(u.pathname);
console.log(u.host);`,
`const u = new URL('https://example.test/?x=1&x=2');
u.searchParams.set('x','3');
console.log(u.searchParams.getAll('x').join(','));
console.log(u.search);`,
`const u = new URL('https://example.test/?q=a+b');
console.log(u.searchParams.get('q'));
console.log(u.search);`,
`const u = new URL('https://example.test:443/a#part');
console.log(u.port === '');
console.log(u.hash);`,
`const u = new URL('https://example.test/?x=0');
console.log(typeof u.searchParams.get('x'));
console.log(u.searchParams.get('missing'));`,
`const p = new URLSearchParams('a=1&b=2');
p.append('a','3');
console.log(p.getAll('a').join(','));
console.log(p.toString());`,
`const u = new URL('https://example.test/a');
u.pathname = '/b';
console.log(u.href);
console.log(u.searchParams.has('x'));`
])
family('async-local',4,'Core APIs','R119','07-core-apis',
'AsyncLocalStorage.run scopes the store for its callback and async work created there. After run returns, the outer context is restored; separate scoped runs do not overwrite each other’s store.',[
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run('a', () => {
  console.log(s.getStore());
  queueMicrotask(() => console.log(s.getStore()));
});
console.log(s.getStore());`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run('a', () => Promise.resolve().then(() => console.log(s.getStore())));
s.run('b', () => Promise.resolve().then(() => console.log(s.getStore())));
console.log('caller');`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run('outer', () => {
  console.log(s.getStore());
  s.run('inner', () => console.log(s.getStore()));
  console.log(s.getStore());
});`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
console.log(s.getStore());
s.run({ id: 'a' }, () => console.log(s.getStore().id));`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run('a', async () => {
  console.log(s.getStore());
  await 0;
  console.log(s.getStore());
});
console.log('caller');`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run({ id: 'a' }, () => {
  s.getStore().id = 'b';
  queueMicrotask(() => console.log(s.getStore().id));
  console.log(s.getStore().id);
});`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
const read = () => console.log(s.getStore());
s.run('a', read);
s.run('b', read);
read();`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run('outer', () => {
  s.run('inner', () => queueMicrotask(() => console.log(s.getStore())));
  queueMicrotask(() => console.log(s.getStore()));
});
console.log('caller');`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
s.run('a', () => {
  try {
    throw 'error';
  } catch {
    console.log(s.getStore());
  }
});
console.log(s.getStore());`,
`const { AsyncLocalStorage } = require('node:async_hooks');
const s = new AsyncLocalStorage();
const value = s.run('scope', () => {
  console.log(s.getStore());
  return 'returned';
});
console.log(value);
console.log(s.getStore());`
])
family('job-effects',5,'Messaging','R059,R097','19-messaging',
'This is a delivery mock: save and ack only log their calls; throw simulates failure. There is no broker, persistence or automatic transaction. Follow the actual order and explicit duplicate check.',[
`async function handle() {
  console.log('save');
  await 0;
  console.log('ack');
}
handle();
console.log('caller');`,
`async function handle() {
  console.log('ack');
  await 0;
  console.log('save');
}
handle();
console.log('caller');`,
`async function handle() {
  try {
    console.log('save');
    throw 'failed';
  } catch {
    console.log('retry');
  }
}
handle();
console.log('caller');`,
`const seen = new Set();
function handle(id) {
  if (seen.has(id)) {
    console.log('duplicate');
    return;
  }
  console.log('save');
  seen.add(id);
  console.log('ack');
}
handle('op');
handle('op');`,
`const seen = new Set();
function handle(id) {
  console.log('save');
  seen.add(id);
  console.log('ack');
}
handle('op');
handle('op');
console.log(seen.size);`,
`async function handle() {
  try {
    await Promise.reject('failed');
    console.log('ack');
  } finally {
    console.log('release');
  }
}
handle().catch(console.log);
console.log('caller');`,
`async function handle() {
  try {
    await Promise.reject('failed');
  } catch {
    console.log('nack');
  } finally {
    console.log('release');
  }
}
handle();
console.log('caller');`,
`async function handle() {
  console.log('effect');
  await 0;
  throw 'ack lost';
}
handle().catch(console.log);
console.log('caller');`,
`const seen = new Set(['op']);
async function handle(id) {
  if (seen.has(id)) {
    console.log('skip effect');
    console.log('ack');
    return;
  }
  console.log('save');
}
handle('op');
console.log('caller');`,
`async function handle() {
  console.log('effect');
  Promise.resolve().then(() => console.log('background'));
  console.log('ack');
}
handle();
console.log('caller');`
])
family('socket-listeners',5,'Real-time applications','R047,R075','specialized-systems',
'This uses Node EventEmitter as an in-process message mock, not a network socket. Message delivery is synchronous until an async listener suspends; no transport acknowledgement or replay is implied.',[
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.on('message', async () => {
  console.log('received');
  await 0;
  console.log('processed');
});
socket.emit('message');
console.log('sender');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.once('message', x => console.log(x));
socket.emit('message','first');
socket.emit('message','second');
console.log('sender');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.on('message', x => {
  if (!x.allowed) {
    console.log('rejected');
    return;
  }
  console.log('accepted');
});
socket.emit('message',{allowed:false});
socket.emit('message',{allowed:true});`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.on('message', () => console.log('first'));
socket.prependListener('message', () => console.log('prepended'));
socket.emit('message');
console.log('sender');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
const read = () => console.log('received');
socket.on('message',read);
socket.off('message',read);
console.log(socket.emit('message'));
console.log('sender');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
let connected = true;
socket.on('close', () => {
  connected = false;
  console.log('closed');
});
socket.emit('close');
console.log(connected);`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.on('message', () => {
  console.log('received');
  socket.emit('ack');
  console.log('tail');
});
socket.on('ack', () => console.log('ack'));
socket.emit('message');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
const seen = new Set();
socket.on('message', id => {
  if (seen.has(id)) {
    console.log('duplicate');
    return;
  }
  seen.add(id);
  console.log('applied');
});
socket.emit('message','op');
socket.emit('message','op');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.on('message', () => queueMicrotask(() => console.log('queued')));
socket.emit('message');
console.log('sender');`,
`const { EventEmitter } = require('node:events');
const socket = new EventEmitter();
socket.on('message', async x => {
  console.log('start',x);
  await 0;
  console.log('end',x);
});
socket.emit('message','a');
socket.emit('message','b');
console.log('sender');`
])

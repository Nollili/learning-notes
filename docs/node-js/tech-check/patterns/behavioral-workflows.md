---
outline: [2, 3]
---

# Behavioral patterns: requests and collaboration

Behavioral patterns help objects work together. This page covers handler chains, commands, coordination, state changes and shared workflows. See also [Strategy](../18-patterns.md#t18-q04) and [Observer](../18-patterns.md#observer).

Start with each explanation and its small example. Run one JavaScript block at a time in a separate `.mjs` file with `node filename.mjs`. No packages are needed. The expandable sections contain longer examples for a second reading. [Back to the pattern overview](../18-patterns.md).

---

<!-- tech-check: t18-q15; level: 2 -->

## Chain of Responsibility

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A support request passes through several staff members until someone can help. **Each handler can handle the request or pass it to the next handler.** Order matters.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
function helpDesk(request) {
  if (request === 'password') return 'Help desk: reset password';
  return technicalSupport(request);
}
function technicalSupport(request) {
  if (request === 'server') return 'Technical support: inspect server';
  throw new Error('No handler for this request');
}
console.log(helpDesk('password')); // Help desk: reset password
console.log(helpDesk('server')); // Technical support: inspect server
```

The help desk handles passwords and forwards other requests. Technical support is the final handler here. Express middleware uses a related idea: a handler can finish the response or call `next()`. Passing a request along is different from ignoring an error.


```mermaid
flowchart LR
 A["Request"] --> B{"Help desk can handle?"}
 B -->|Yes| C["Reset password"]
 B -->|No| D["Technical support"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

It fits a bounded sequence of product lookup sources or escalation rules when the sender should not name a single receiver. This version stops at the first handled result; a validation pipeline or Express continuation chain has a different explicit continuation protocol.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: chain-of-responsibility.mjs
import assert from 'node:assert/strict';
async function handle(request, handlers) {
  if (
    !Array.isArray(handlers) ||
    handlers.length > 5 ||
    Array.from(handlers).some((h) => typeof h !== 'function')
  )
    throw new TypeError('Handlers');
  for (const handler of handlers) {
    const result = await handler(request);
    if (result === null) continue;
    if (!result || result.handled !== true || !Object.hasOwn(result, 'value'))
      throw new TypeError('Handler result');
    return result.value;
  }
  throw new Error('Unhandled');
}
const calls = [];
const miss = () => {
  calls.push('local');
  return null;
};
const found = () => {
  calls.push('catalog');
  return { handled: true, value: 'Book' };
};
const later = () => {
  calls.push('later');
  return { handled: true, value: 'Wrong' };
};
assert.equal(await handle({ id: 'p1' }, [miss, found, later]), 'Book');
assert.deepEqual(calls, ['local', 'catalog']);
await assert.rejects(handle({}, [() => null]), /Unhandled/);
await assert.rejects(handle({}, [() => undefined]), TypeError);
const failure = Error('policy denied');
await assert.rejects(
  handle({}, [
    () => {
      throw failure;
    },
    later,
  ]),
  (e) => e === failure,
);
assert.deepEqual(calls, ['local', 'catalog']);
```

Only null delegates; a result envelope handles the request. Throws/rejections stop the chain and preserve their identity. Later handlers never run after handling or failure. The request payload itself belongs to the application’s validation/authentication boundary; this generic dispatcher does not validate a domain schema.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Swallowing a denial and falling through can bypass policy. An unbounded/dynamically cyclic chain can fail to terminate. This array-based chain has no next callback, so next-called-twice is avoided rather than solved generically. Use direct dispatch for a fixed obvious receiver.

<span class="notes-section-label">**A useful distinction**</span>

Is every middleware list this exact pattern? It may resemble a chain, but first-handler, all-validator and next/error semantics differ. Explain the actual continuation contract.

::: tip Key takeaway
Chain of Responsibility passes a request through candidate handlers.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add an authorized cache handler before the fallback. Acceptance: correct order, miss delegation, malformed result rejection, denied request never falling through and a documented cache ownership/freshness policy.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q16; level: 2 -->

## Command

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A restaurant waiter records an order and sends it to the kitchen later. **Command stores an action separately from the code that triggers it.** The action can be passed around and executed when needed.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const kitchen = { cook: meal => `Cooking ${meal}` };
function createMealOrder(meal) {
  return { execute: () => kitchen.cook(meal) };
}
const queue = [createMealOrder('soup'), createMealOrder('pasta')];
for (const command of queue) {
  console.log(command.execute());
}
// Cooking soup
// Cooking pasta
```

Each command remembers its meal. The queue only needs to know about `execute()`. Node.js job queues use a related separation, though durable queues normally store data rather than JavaScript functions. Retry and undo need their own rules; wrapping an action does not make either safe.


```mermaid
flowchart LR
 A["Create meal order"] --> B["Queue"] --> C["execute"] --> D["Kitchen cooks meal"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A rename action can be an object capturing the receiver and requested change. This synchronous one-process example allows one execution and at most one successful undo, guarded by a version. Durable queues need serializable command data and a trusted handler, not function closures.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: command.mjs
import assert from 'node:assert/strict';
function createNameStore() {
  let row = { name: 'Book', version: 1 };
  return {
    read: () => ({ ...row }),
    set(name, version) {
      if (typeof name !== 'string' || name.length < 1 || name.length > 80)
        throw new TypeError('Name');
      if (version !== row.version) throw new Error('Conflict');
      row = { name, version: row.version + 1 };
      return { ...row };
    },
  };
}
function renameCommand(store, name) {
  let before,
    applied,
    undone = false;
  return Object.freeze({
    execute() {
      if (applied) throw new Error('Already executed');
      const original = store.read();
      const result = store.set(name, original.version);
      before = original;
      applied = result;
      return result;
    },
    undo() {
      if (!applied || undone) throw new Error('No undo');
      const result = store.set(before.name, applied.version);
      undone = true;
      return result;
    },
  });
}
const store = createNameStore(),
  command = renameCommand(store, 'Pen');
assert.equal(command.execute().name, 'Pen');
assert.equal(command.undo().name, 'Book');
assert.throws(() => command.undo(), /No undo/);
assert.throws(() => command.execute(), /Already executed/);
const conflict = renameCommand(store, 'Draft');
conflict.execute();
store.set('Other', store.read().version);
assert.throws(() => conflict.undo(), /Conflict/);
assert.equal(store.read().name, 'Other');
assert.throws(() => renameCommand(store, '').execute(), TypeError);
```

The command owns the operation request and captured before-state; the store is the receiver. The version guard prevents undo from overwriting another edit. Failed execution does not record an applied result. This is a local synchronous contract, not proof of cross-process atomicity.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

An in-memory already-executed flag is not durable idempotency. Captured credentials can expire, and a queued command must be authorized at execution. Undo can fail or conflict; compensation is a new fallible operation. Use direct service calls when no scheduling/history/invoker separation is needed.

<span class="notes-section-label">**A useful distinction**</span>

Can a command be plain data? Yes. A type/payload envelope plus a handler can represent it; serialization, compatibility, authorization and deduplication still need explicit design.

::: tip Key takeaway
Command represents an operation so an invoker can trigger it without knowing its receiver’s details.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Put two commands behind a tiny invoker and add undo history bounds. Acceptance: execute/undo order, no-op/failed command policy, stale-version conflict and a clear distinction between local history and durable retries.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q19; level: 2 -->

## Mediator

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

In a restaurant, the waiter coordinates the kitchen and the table. They do not all need to call each other. **Mediator moves coordination into one component.** Each participant keeps a smaller job.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const kitchen = { prepare: meal => `Prepared ${meal}` };
const table = { serve: dish => `Table receives: ${dish}` };
const waiter = {
  order(meal) {
    const dish = kitchen.prepare(meal);
    return table.serve(dish);
  }
};
console.log(waiter.order('soup'));
// Table receives: Prepared soup
```

The waiter is the mediator. The kitchen does not know the table, and the table does not know the kitchen. Mediator focuses on communication between participants; Facade focuses on a simple interface for a subsystem. Avoid making one mediator responsible for the whole application.


```mermaid
flowchart LR
 A["Customer order"] --> B["Waiter: mediator"]
 B --> C["Kitchen prepares meal"]
 C --> B
 B --> D["Table receives meal"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A product form, save service and list refresh can coordinate through one submission owner. The form reports an action; the mediator sequences collaborators and exposes busy state. These are injected fixture capabilities, not an actual transaction or UI framework.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: mediator.mjs
import assert from 'node:assert/strict';
function createCoordinator(save, refresh) {
  if (typeof save !== 'function' || typeof refresh !== 'function')
    throw new TypeError('Peers');
  let busy = false;
  return Object.freeze({
    isBusy: () => busy,
    async submit(product) {
      if (busy) throw new Error('Busy');
      if (
        !product ||
        typeof product.id !== 'string' ||
        !/^[a-z0-9-]{1,20}$/.test(product.id)
      )
        throw new TypeError('Product');
      busy = true;
      try {
        const id = await save({ id: product.id });
        await refresh(id);
        return id;
      } finally {
        busy = false;
      }
    },
  });
}
let release;
const gate = new Promise((r) => (release = r));
const order = [];
const mediator = createCoordinator(
  async (p) => {
    order.push('save');
    await gate;
    return p.id;
  },
  async () => {
    order.push('refresh');
  },
);
const first = mediator.submit({ id: 'p1' });
assert.equal(mediator.isBusy(), true);
await assert.rejects(mediator.submit({ id: 'p2' }), /Busy/);
release();
assert.equal(await first, 'p1');
assert.deepEqual(order, ['save', 'refresh']);
assert.equal(mediator.isBusy(), false);
const failure = Error('refresh failed');
let saved = false;
const broken = createCoordinator(
  async (p) => {
    saved = true;
    return p.id;
  },
  async () => {
    throw failure;
  },
);
await assert.rejects(broken.submit({ id: 'p1' }), (e) => e === failure);
assert.equal(saved, true);
assert.equal(broken.isBusy(), false);
```

The peers do not hold references to each other; the mediator owns their collaboration. A held promise makes concurrent-submission rejection deterministic. The refresh failure occurs after save and is not reported as a rollback. Real recovery should distinguish “saved but view refresh failed” from “save failed.”

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Centralizing unrelated flows creates a god object and hidden event cycles. A Facade emphasizes a simplified entry point; a Mediator emphasizes peer interaction, and one service may play both roles. Use direct composition when there are only two obvious calls and no coordination policy.

<span class="notes-section-label">**A useful distinction**</span>

Does busy=false mean no remote effects remain? Only under the collaborators’ promised completion contract; detached background work would break that assumption.

::: tip Key takeaway
Mediator centralizes a set of collaborating peers so they need not call one another directly.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add an explicit saved-but-refresh-failed result policy and retry only the refresh. Acceptance: no duplicate save, busy reset on each failure, peers remain independent and one rejected global-event-bus alternative explained.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q21; level: 2 -->

## State

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

An order allows different actions before and after payment. **State puts state-specific behavior into separate objects.** The order delegates to its current state, and an action can move it to another state.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const paid = {
  pay() { throw new Error('Already paid'); },
  ship(order) { order.state = shipped; return 'Order shipped'; }
};
const shipped = {
  pay() { throw new Error('Already paid'); },
  ship() { throw new Error('Already shipped'); }
};
const draft = {
  pay(order) { order.state = paid; return 'Payment accepted'; },
  ship() { throw new Error('Pay before shipping'); }
};
class Order {
  constructor() { this.state = draft; }
  pay() { return this.state.pay(this); }
  ship() { return this.state.ship(this); }
}
const order = new Order();
console.log(order.pay()); // Payment accepted
console.log(order.ship()); // Order shipped
```

`Order` exposes the same methods throughout its life. The current state decides their behavior. A draft rejects shipping; a paid order permits it. This models behavior only, not a payment provider. Unlike Strategy, state changes follow the object's lifecycle rather than just a caller's algorithm choice.


```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> Paid: pay
 Paid --> Shipped: ship
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A draft product may be renamed and published, while a published product may only be archived in this simplified workflow. The state-specific handlers capture behavior; the context owns its current state and data. A small transition table is often sufficient before introducing classes.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: state.mjs
import assert from 'node:assert/strict';
function createProduct() {
  let state = 'draft',
    name = 'Book';
  const states = {
    draft: {
      rename(value) {
        if (typeof value !== 'string' || value.length < 1 || value.length > 80)
          throw new TypeError('Name');
        name = value;
      },
      publish() {
        state = 'published';
      },
    },
    published: {
      archive() {
        state = 'archived';
      },
    },
    archived: {},
  };
  function act(action, value) {
    if (!Object.hasOwn(states[state], action)) throw new Error('Transition forbidden');
    states[state][action](value);
  }
  return Object.freeze({
    rename: (value) => act('rename', value),
    publish: () => act('publish'),
    archive: () => act('archive'),
    snapshot: () => ({ state, name }),
  });
}
const product = createProduct();
assert.throws(() => product.rename(''), TypeError);
assert.equal(product.snapshot().name, 'Book');
product.rename('Pen');
product.publish();
assert.throws(() => product.rename('Other'), /forbidden/);
assert.throws(() => product.publish(), /forbidden/);
assert.deepEqual(product.snapshot(), { state: 'published', name: 'Pen' });
product.archive();
assert.equal(product.snapshot().state, 'archived');
assert.throws(() => product.publish(), /forbidden/);
const copy = product.snapshot();
copy.state = 'draft';
assert.equal(product.snapshot().state, 'archived');
```

The context exposes a stable API, while state-specific handlers decide which actions exist. Validation happens before name mutation. Returned snapshots cannot change the hidden state. This fixture’s rules are deliberate domain choices, not universal product-publication rules.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Directly exposing a writable status bypasses transition guards. Separate processes require authoritative version/transaction checks; a closure cannot synchronize replicas. Strategy chooses an algorithm for a common operation; State models behavior tied to lifecycle/transitions. A switch is clearer when there are few stable states.

<span class="notes-section-label">**A useful distinction**</span>

Can the context choose its state object internally? Yes. Encapsulation of transition rules matters more than whether each state uses a class or an object of functions.

::: tip Key takeaway
State delegates behavior according to the current lifecycle state and permitted transitions.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add an archived-to-draft recovery action with an explicit permission/version contract. Acceptance: invalid transitions leave state unchanged, snapshots are isolated and the server remains the authoritative transition owner.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q22; level: 2 -->

## Template Method

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).



<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

Every report follows the same steps, but its final format may differ. **Template Method keeps a workflow in a base class and lets subclasses change selected steps.**

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
class Report {
  generate(rows) {
    const title = 'Sales report';
    return this.format(title, rows);
  }
  format() { throw new Error('Choose a report format'); }
}
class TextReport extends Report {
  format(title, rows) {
    return `${title}: ${rows.join(', ')}`;
  }
}
console.log(new TextReport().generate(['Book', 'Pen']));
// Sales report: Book, Pen
```

`generate()` defines the workflow. `TextReport` supplies only the formatting step. Factory Method varies creation of an object; Template Method can vary any selected workflow step. JavaScript does not prevent subclasses from overriding `generate()`, so keeping the workflow intact is a design agreement.


```mermaid
flowchart LR
 A["generate"] --> B["Base class sets title"] --> C["Subclass formats rows"] --> D["Return report"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

An import workflow can parse input differently while preserving validation and save order. Here the parser varies by subclass and persistence is injected. This separates algorithm structure from replaceable parsing without pretending an import is automatically atomic.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: template-method.mjs
import assert from 'node:assert/strict';
class ImportJob {
  constructor(save) {
    if (typeof save !== 'function') throw new TypeError('Save');
    this.save = save;
  }
  parse() {
    throw new Error('Parser required');
  }
  async run(text) {
    if (typeof text !== 'string' || text.length > 1000) throw new TypeError('Input');
    const rows = await this.parse(text);
    if (
      !Array.isArray(rows) ||
      rows.length > 10 ||
      Array.from(rows).some((x) => typeof x !== 'string' || x.length > 80)
    )
      throw new TypeError('Rows');
    return this.save([...rows]);
  }
}
class JsonImport extends ImportJob {
  parse(text) {
    return JSON.parse(text);
  }
}
class LineImport extends ImportJob {
  parse(text) {
    return text === '' ? [] : text.split('\n');
  }
}
const saved = [];
const save = async (rows) => {
  saved.push(rows);
  return rows.length;
};
assert.equal(await new JsonImport(save).run('["Book","Pen"]'), 2);
assert.equal(await new LineImport(save).run('Book\nPen'), 2);
assert.deepEqual(saved, [
  ['Book', 'Pen'],
  ['Book', 'Pen'],
]);
await assert.rejects(new JsonImport(save).run('[1]'), TypeError);
assert.equal(saved.length, 2);
await assert.rejects(new JsonImport(save).run('{'), SyntaxError);
const failure = Error('save');
await assert.rejects(
  new JsonImport(async () => {
    throw failure;
  }).run('[]'),
  (e) => e === failure,
);
```

Both parsers reuse the inherited parse → validate → save sequence. Invalid parsed rows never reach save. Persistence rejection remains its original error; multi-row transaction and partial-write semantics belong to the real save implementation. The parser may be awaited, but the number/size of rows is still bounded.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Calling overridable hooks before required initialization or letting a subclass bypass validation breaks the workflow. Constructor injection/a pipeline of functions may be simpler than inheritance. Unlike Factory Method, the varying step here performs parsing rather than constructing a product; the patterns can coexist but their intents differ.

<span class="notes-section-label">**A useful distinction**</span>

How is this different from Strategy? Template Method varies steps through an inherited skeleton; Strategy composes an interchangeable algorithm into a context. Prefer the clearer variation boundary.

::: tip Key takeaway
Template Method fixes a workflow skeleton and lets subclasses provide selected steps.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add a delimiter-based parser with a bounded escaping contract. Acceptance: invalid input never reaches save, failures remain observable and shared workflow tests run against every subclass.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::


## Revision

Use these optional recall exercises after reading the lessons. Explain the reason, not just the term; then expand **Show answer** to check. Diagram questions link back to the visual so you can trace its parts and arrows.

<!-- revision-covers: t18-q15 -->

<span class="notes-section-label">**1. Predict — Handler A fails and the chain automatically invokes B as if A had passed. Why can this hide failure or repeat an effect, and which three outcomes must the contract distinguish?**</span>

::: details Show answer

**Handlers must distinguish handled, passed-on and failed.** Order affects behavior, and failure is not automatically permission to run the next handler.

[Revisit the explanation and examples](#t18-q15).

:::


---

<!-- revision-covers: t18-q16 -->

<span class="notes-section-label">**2. Compare — How does representing a payment as a Command differ from making it safely retryable or undoable? Contrast restoring an owned local value with compensating an external effect.**</span>

::: details Show answer

**Separate the operation from its trigger, then define execution, retry and undo independently.** Reversing an external effect is another checked operation that may fail.

[Revisit the explanation and examples](#t18-q16).

:::


---

<!-- revision-covers: t18-q19 -->

<span class="notes-section-label">**3. Explain diagram — Trace the [Mediator diagram](#t18-q19). How does focused coordination reduce peer-to-peer coupling, and why must ordering, overlapping work and failure remain explicit?**</span>

::: details Show answer

The peers send outcomes through a mediator focused on that interaction instead of all calling each other directly. The mediator selects and coordinates the next action, so it must define order, overlapping requests and failure/cleanup behavior. Keep that responsibility coherent; a global catch-all mediator can become a hidden dependency hub.

[Revisit the explanation and examples](#t18-q19).

:::


---

<!-- revision-covers: t18-q21 -->

<span class="notes-section-label">**4. Predict — An object changes status and mutates fields before checking whether publish is allowed. Why is that unsafe, and what makes state-specific behavior more than a status field?**</span>

::: details Show answer

**The current lifecycle state defines permitted behavior and transitions.** Validate transitions before mutation; a status field alone is not the pattern.

[Revisit the explanation and examples](#t18-q21).

:::


---

<!-- revision-covers: t18-q22 -->

<span class="notes-section-label">**5. Compare — Which steps stay fixed in Template Method, which may subclasses change, and how do contract tests protect validation order and cleanup without a JavaScript final keyword?**</span>

::: details Show answer

**Keep the overall workflow fixed while designated subclass steps vary.** Conventions and contract checks protect order and cleanup; JavaScript supplies no final-method guarantee.

[Revisit the explanation and examples](#t18-q22).

:::

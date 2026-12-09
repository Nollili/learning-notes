---
outline: [2, 3]
---

# Behavioral patterns: expressions, traversal and history

These four patterns help you evaluate rules, visit values one at a time, restore saved state and add operations to existing object types. Start with the small examples before exploring the longer versions.

Start with each explanation and its small example. Run one JavaScript block at a time in a separate `.mjs` file with `node filename.mjs`. No packages are needed. The expandable sections contain longer examples for a second reading. [Back to the pattern overview](../18-patterns.md).

---

<!-- tech-check: t18-q17; level: 2 -->

## Interpreter

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A shop may let staff combine simple filtering rules. **Interpreter represents the rules of a small language and evaluates them.** Here, the language has a minimum-price rule and an AND rule.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const atLeast = cents => ({
  interpret: product => product.price >= cents
});
const and = (left, right) => ({
  interpret: product => left.interpret(product) && right.interpret(product)
});
const inStock = { interpret: product => product.stock > 0 };
const rule = and(atLeast(1000), inStock);
console.log(rule.interpret({ price: 1500, stock: 2 })); // true
console.log(rule.interpret({ price: 1500, stock: 0 })); // false
```

Each expression knows how to evaluate itself. The AND expression combines two smaller expressions. This example builds expressions directly; parsing text would be another step. A simple `if` is better for one fixed rule. Never use `eval()` to run rules supplied by users.


```mermaid
flowchart TD
 A["AND rule"] --> B["Price at least 1000 cents"]
 A --> C["Stock greater than zero"]
 B --> D["Both true: product matches"]
 C --> D
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A catalogue filter may support only price/stock thresholds and conjunction. A structured expression tree avoids inventing a general parser in this lesson; parsing text into this grammar would be another bounded boundary. Never use eval or Function on user-supplied filters.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: interpreter.mjs
import assert from 'node:assert/strict';
function compileFilter(root) {
  let remaining = 50;
  function visit(node, depth) {
    if (--remaining < 0 || depth > 6) throw new RangeError('Expression budget');
    if (!node || typeof node !== 'object') throw new TypeError('Expression');
    if (node.kind === 'gte') {
      if (
        !['price', 'stock'].includes(node.field) ||
        !Number.isSafeInteger(node.value) ||
        node.value < 0 ||
        node.value > 10000
      )
        throw new TypeError('Threshold');
      const field = node.field,
        value = node.value;
      return (record) => {
        if (
          !record ||
          !Object.hasOwn(record, field) ||
          !Number.isSafeInteger(record[field]) ||
          record[field] < 0 ||
          record[field] > 10000
        )
          throw new TypeError('Record');
        return record[field] >= value;
      };
    }
    if (
      node.kind === 'all' &&
      Array.isArray(node.children) &&
      node.children.length > 0 &&
      node.children.length <= 5
    ) {
      const children = Array.from(node.children, (child) => visit(child, depth + 1));
      return (record) => children.every((test) => test(record));
    }
    throw new TypeError('Unknown expression');
  }
  return visit(root, 0);
}
const ast = {
  kind: 'all',
  children: [
    { kind: 'gte', field: 'price', value: 100 },
    { kind: 'gte', field: 'stock', value: 1 },
  ],
};
const test = compileFilter(ast);
ast.children[0].value = 999;
assert.equal(test({ price: 100, stock: 1 }), true);
assert.equal(test({ price: 99, stock: 1 }), false);
assert.throws(() => test({ price: '100', stock: 1 }), TypeError);
assert.throws(() => compileFilter({ kind: 'eval', source: 'anything' }), TypeError);
assert.throws(
  () =>
    compileFilter({
      kind: 'all',
      children: [{ kind: 'gte', field: 'price', value: 100 }, null],
    }),
  TypeError,
);
const cycle = { kind: 'all', children: [] };
cycle.children.push(cycle);
assert.throws(() => compileFilter(cycle), /budget/);
```

Compilation visits every expression before runtime short-circuiting, so an invalid later expression is not hidden by an earlier false result. Captured primitive thresholds and compiled child arrays isolate the executable predicate from later AST edits. Only evaluated fields are checked here; a complete product schema belongs at the record boundary. Inputs are intended to be plain parsed data, not arbitrary objects with side-effecting getters.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Adding unbounded regex, recursion or general property paths changes the resource/security contract. An AST without a clear grammar is not a safe language by itself. A normal parameterized query/filter object is simpler when no language is needed; avoid translating unchecked fields directly into SQL.

<span class="notes-section-label">**A useful distinction**</span>

Is JSON.parse an Interpreter for this domain? It parses JSON syntax; this filter’s grammar and price/stock semantics are still your application responsibility.

::: tip Key takeaway
Interpreter represents a grammar and defines how its expressions are evaluated.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add a bounded any expression. Acceptance: validate every child before evaluation, preserve depth/node limits, reject unknown fields/operators and document empty-expression semantics.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q18; level: 2 -->

## Iterator

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A playlist lets you move through songs one at a time without handling its storage yourself. **Iterator provides a standard way to visit values in a collection.** JavaScript can do this with a generator and `for...of`.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
function* playlist() {
  yield 'Morning song';
  yield 'Evening song';
}
const songs = playlist();
console.log(songs.next().value); // Morning song
console.log(songs.next().value); // Evening song
console.log(songs.next().done); // true
for (const song of playlist()) {
  console.log(song);
}
// Morning song
// Evening song
```

`function*` declares a generator. Each `yield` supplies one value and pauses until the next request. Calling `playlist()` again creates a fresh iterator. For iterators that open files or other resources, early stopping must also release those resources.


```mermaid
flowchart LR
 A["next"] --> B["Morning song"]
 B --> C["next"] --> D["Evening song"]
 D --> E["next: done"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A database cursor or paged feed can supply one item at a time. This synchronous fixture uses a lazy cursor factory so an iterator that is never started acquires nothing. Async cursors need the corresponding awaited iteration and cancellation protocol.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: iterator.mjs
import assert from 'node:assert/strict';
function* scan(open) {
  const cursor = open();
  try {
    while (true) {
      const item = cursor.next();
      if (item.done) return;
      yield item.value;
    }
  } finally {
    cursor.close();
  }
}
let opened = 0,
  closed = 0;
function openRows(rows) {
  const data = [...rows];
  let index = 0,
    done = false;
  opened++;
  return {
    next() {
      if (done) throw new Error('Closed');
      return index < data.length ? { done: false, value: data[index++] } : { done: true };
    },
    close() {
      if (!done) {
        done = true;
        closed++;
      }
    },
  };
}
const never = scan(() => openRows([1]));
never.return();
assert.equal(opened, 0);
const input = [1, 2, 3];
const values = [];
for (const value of scan(() => openRows(input))) {
  values.push(value);
  input[1] = 99;
  break;
}
assert.deepEqual(values, [1]);
assert.equal(closed, 1);
assert.deepEqual([...scan(() => openRows([2, 3]))], [2, 3]);
assert.equal(closed, 2);
const failure = Error('read');
let released = false;
assert.throws(
  () => [
    ...scan(() => ({
      next() {
        throw failure;
      },
      close() {
        released = true;
      },
    })),
  ],
  (e) => e === failure,
);
assert.equal(released, true);
```

Generator execution begins at the first pull, when open runs. The for-of break calls return and executes finally; normal exhaustion and read failure also close. The cursor snapshot is shallow and suitable for these primitive rows. Real paged iteration can reduce retention without promising an immutable snapshot across database changes. This traversal adapter does not impose an item-count/deadline on an arbitrary cursor; callers need explicit budgets for untrusted or infinite sources.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Opening a cursor before returning an unstarted generator is a common leak: return before its first next does not enter that generator’s finally. Explicitly own a never-consumed resource or acquire it lazily. A throwing close can replace a primary failure unless the API preserves both. Use arrays when the collection is small and already materialized.

<span class="notes-section-label">**A useful distinction**</span>

Does early break undo values already processed? No. Traversal cleanup and rollback of consumer effects are separate contracts.

::: tip Key takeaway
Iterator provides sequential traversal without exposing a collection’s representation.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Adapt the example to an async paged reader with cancellation. Acceptance: normal exhaustion, early break, read error, never-started iterator, close error policy and no overlapping/unbounded page requests.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-generator-objects). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q20; level: 2 -->

## Memento

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A text editor can save a draft before an edit. **Memento stores a snapshot that the original object can restore later.** The code keeping the snapshot does not need to edit its contents.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
function createEditor() {
  let text = '';
  const snapshots = new WeakMap();
  return {
    write(value) { text = value; },
    read() { return text; },
    save() {
      const token = {};
      snapshots.set(token, text);
      return token;
    },
    restore(token) {
      if (!snapshots.has(token)) throw new Error('Unknown snapshot');
      text = snapshots.get(token);
    }
  };
}
const editor = createEditor();
editor.write('Hello');
const saved = editor.save();
editor.write('Changed');
editor.restore(saved);
console.log(editor.read()); // Hello
```

The editor stores text privately. `save()` returns a token; a `WeakMap` connects that token to the saved text without exposing the text in the token. Only this editor can restore its snapshots. Restoring local text cannot undo an email or other external action.


```mermaid
flowchart LR
 A["Text: Hello"] -->|save| B["Snapshot token"]
 A -->|edit| C["Text: Changed"]
 B -->|restore| D["Text: Hello again"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

An editor owns text; a bounded history owner holds opaque checkpoint tokens. The originator controls which tokens are valid and how to restore them. This is different from a Command representing an action, though the two can cooperate in an undo design.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: memento.mjs
import assert from 'node:assert/strict';
function createEditor(initial = '') {
  let text = '';
  const snapshots = new WeakMap();
  function write(value) {
    if (typeof value !== 'string' || value.length > 4000) throw new RangeError('Text');
    text = value;
  }
  write(initial);
  return Object.freeze({
    write,
    read: () => text,
    checkpoint() {
      const token = Object.freeze({});
      snapshots.set(token, text);
      return token;
    },
    restore(token) {
      if (!snapshots.has(token)) throw new TypeError('Foreign checkpoint');
      text = snapshots.get(token);
    },
  });
}
const editor = createEditor('A'),
  history = [];
function remember() {
  history.push(editor.checkpoint());
  if (history.length > 3) history.shift();
}
remember();
editor.write('B');
remember();
editor.write('C');
editor.restore(history[0]);
assert.equal(editor.read(), 'A');
assert.deepEqual(Object.keys(history[0]), []);
assert.throws(() => createEditor('Other').restore(history[0]), /Foreign/);
assert.throws(() => editor.restore({}), /Foreign/);
assert.throws(() => editor.write('x'.repeat(4001)), RangeError);
assert.equal(editor.read(), 'A');
for (const value of ['D', 'E', 'F', 'G']) {
  editor.write(value);
  remember();
}
assert.equal(history.length, 3);
```

WeakMap entries bind opaque tokens to their originator’s string snapshots. The caretaker retains at most three tokens. Strings are immutable, so restoring an old value cannot mutate another checkpoint. Opaque tokens are not serializable durable checkpoints; JSON-copying the empty object loses its identity.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

An unbounded caretaker history still retains memory. A mutable object snapshot needs an explicit copy policy; an alias is not a memento. Cross-user history can expose private state. For persistence, define versioned checkpoint data and authorization separately. A direct immutable-state history is often simpler when opacity is not useful.

<span class="notes-section-label">**A useful distinction**</span>

Is Memento the same as event sourcing? No. A snapshot captures state; an event log records events under a separate durability/replay contract. A system can use both.

::: tip Key takeaway
Memento lets an originator capture/restores its state through snapshots held by a caretaker.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add redo behavior and document branching after a new edit. Acceptance: bounded past/future history, no-op policy, foreign-token rejection, snapshot isolation and no claim that restoring text rolls back a server write.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q23; level: 2 -->

## Visitor

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R164](../requirements.md#r164).



<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A shop has different product types. It may need several operations over them, such as shipping estimates and labels. **Visitor keeps an operation separate from the objects it visits.** Each object directs the visitor to its type-specific method.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
class Book {
  constructor(title) { this.title = title; }
  accept(visitor) { return visitor.visitBook(this); }
}
class Furniture {
  constructor(name) { this.name = name; }
  accept(visitor) { return visitor.visitFurniture(this); }
}
const shipping = {
  visitBook: book => `${book.title}: small parcel`,
  visitFurniture: item => `${item.name}: delivery van`
};
for (const item of [new Book('Node basics'), new Furniture('Desk')]) {
  console.log(item.accept(shipping));
}
// Node basics: small parcel
// Desk: delivery van
```

Each `accept()` selects the right visitor method. A new label visitor can provide another operation without changing the product classes. Adding a new product type requires updating visitors. Use this when object types are fairly stable and operations change often; a direct function is simpler for small cases.


```mermaid
flowchart TD
 A["Product accepts visitor"] --> B["Book: visitBook"]
 A --> C["Furniture: visitFurniture"]
 B --> D["Small parcel"]
 C --> E["Delivery van"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A small report-expression tree can support evaluation and readable formatting without adding both algorithms to each node. This bounded two-type structure is deliberately closed; a rapidly changing node taxonomy may fit a simple switch or different representation better.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: visitor.mjs
import assert from 'node:assert/strict';
class Literal {
  constructor(value) {
    if (!Number.isSafeInteger(value) || value < 0 || value > 100)
      throw new RangeError('Literal');
    this.value = value;
    this.depth = 0;
    Object.freeze(this);
  }
  accept(visitor) {
    return visitor.literal(this.value);
  }
}
class Add {
  constructor(left, right) {
    if (![left, right].every((x) => x instanceof Literal || x instanceof Add))
      throw new TypeError('Nodes');
    this.depth = 1 + Math.max(left.depth, right.depth);
    if (this.depth > 8) throw new RangeError('Depth');
    this.left = left;
    this.right = right;
    Object.freeze(this);
  }
  accept(visitor) {
    return visitor.add(this.left, this.right);
  }
}
class SumVisitor {
  literal(value) {
    return value;
  }
  add(left, right) {
    return left.accept(this) + right.accept(this);
  }
}
class TextVisitor {
  literal(value) {
    return String(value);
  }
  add(left, right) {
    return `(${left.accept(this)}+${right.accept(this)})`;
  }
}
const tree = new Add(new Literal(2), new Add(new Literal(3), new Literal(4)));
assert.equal(tree.accept(new SumVisitor()), 9);
assert.equal(tree.accept(new TextVisitor()), '(2+(3+4))');
assert.throws(() => new Add({}, new Literal(1)), TypeError);
assert.throws(() => tree.accept({ literal: (x) => x }), TypeError);
assert.throws(() => new Literal(-1), RangeError);
let deep = new Literal(1);
for (let i = 0; i < 8; i++) deep = new Add(deep, new Literal(1));
assert.throws(() => new Add(deep, new Literal(1)), /Depth/);
```

accept selects literal versus add; each visitor then implements its operation across those types. Adding TextVisitor did not change the nodes. A new Multiply node would require a matching method in every complete visitor. Immutable typed children and depth 8 bound this binary traversal; it is not a parser for arbitrary external graphs.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

A visitor missing a node method fails at runtime in this JS representation; typed exhaustiveness/contracts can improve diagnostics. Do not let visitors mutate supposedly immutable nodes or hide authorization/effects in a formatting operation. Interpreter can use a visitor, but grammar semantics and operation organization are distinct concerns.

<span class="notes-section-label">**A useful distinction**</span>

Why not just put evaluate and format methods on nodes? That is often simpler for few stable operations. Visitor helps when operations vary more often than the node family.

::: tip Key takeaway
Visitor separates operations from a stable family of node types.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add a node-count visitor without editing Literal/Add, then introduce Multiply and update every visitor. Acceptance: shared structure tests, incomplete-visitor failure, bounded depth and a clear explanation of the extension trade-off.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

Security reference: [OWASP Node.js guidance](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html) supports avoiding untrusted-code execution; the bounded Interpreter is a domain-specific data evaluator.

:::::


## Revision

Use these optional recall exercises after reading the lessons. Explain the reason, not just the term; then expand **Show answer** to check. Diagram questions link back to the visual so you can trace its parts and arrows.

<!-- revision-covers: t18-q17 -->

<span class="notes-section-label">**1. Choose — A valid filter expression has deeply nested operations and is applied to an invalid record. Which grammar, evaluation-budget and data-validation checks does an Interpreter need?**</span>

::: details Show answer

**Evaluate only the intended small language under syntax and work bounds.** Valid expression syntax does not validate the record being examined.

[Revisit the explanation and examples](#t18-q17).

:::


---

<!-- revision-covers: t18-q18 -->

<span class="notes-section-label">**2. Diagnose — A consumer takes one value from a resource-owning iterator, stores it and never calls next or return again. Why is cleanup not automatic, and what should a traversal owner define?**</span>

::: details Show answer

**Expose traversal without exposing storage details, and define closing on exhaustion, early exit and failure.** A manually abandoned resource-owning iterator still needs an owner.

[Revisit the explanation and examples](#t18-q18).

:::


---

<!-- revision-covers: t18-q20 -->

<span class="notes-section-label">**3. Explain diagram — In the [Memento sequence](#t18-q20), who creates and restores the snapshot and who stores it? Why does restoring it not automatically reverse a sent payment?**</span>

::: details Show answer

The originator creates a snapshot of the state it agrees to save; the caretaker holds it without interpreting or mutating its internals. The originator later validates and restores that covered state. A payment already sent is outside the snapshot unless an explicit external recovery design covers it, so restoring local memory is not a general transaction rollback.

[Revisit the explanation and examples](#t18-q20).

:::


---

<!-- revision-covers: t18-q23 -->

<span class="notes-section-label">**4. Explain diagram — Trace node.accept through the [Visitor diagram](#t18-q23). Why is adding another operation easier than adding another node type, and how should unsupported dispatch fail?**</span>

::: details Show answer

A node calls the visitor method for its own type, such as visitA or visitB, and that visitor supplies the operation. Another visitor can add an operation over the same stable node family, but a new node type requires the relevant visitors to handle another method. Define a deliberate failure for unsupported types or missing methods rather than silently inventing a result.

[Revisit the explanation and examples](#t18-q23).

:::

---
outline: [2, 3]
---

# Structural patterns

Structural patterns help you connect objects. This page covers Bridge, Composite, Facade, Flyweight and Proxy. The main page also explains [Adapter](../18-patterns.md#t18-q03) and [Decorator](../18-patterns.md#decorator).

Start with each explanation and its small example. Run one JavaScript block at a time in a separate `.mjs` file with `node filename.mjs`. No packages are needed. The expandable sections contain longer examples for a second reading. [Back to the pattern overview](../18-patterns.md).

---

<!-- tech-check: t18-q10; level: 2 -->

## Bridge

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R163](../requirements.md#r163).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A shop sends different messages through different channels. The message type and delivery channel can change separately. **Bridge connects two parts that can vary independently.** Here, an order message works with either email or SMS.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
class OrderMessage {
  constructor(channel) {
    this.channel = channel;
  }
  send(orderId) {
    return this.channel.send(`Order ${orderId} is ready`);
  }
}
class RefundMessage {
  constructor(channel) {
    this.channel = channel;
  }
  send(orderId) {
    return this.channel.send(`Order ${orderId} was refunded`);
  }
}
const email = { send: text => `Email: ${text}` };
const sms = { send: text => `SMS: ${text}` };
console.log(new OrderMessage(email).send(42));
// Email: Order 42 is ready
console.log(new RefundMessage(sms).send(42));
// SMS: Order 42 was refunded
```

Message classes decide the content; channel objects decide how it is sent. You can combine either message with either channel. These channels only return strings; they do not contact real providers. Bridge plans for two kinds of variation; Adapter helps an existing incompatible interface fit.


```mermaid
flowchart LR
 A["Order message"] --> C["Email channel"]
 A --> D["SMS channel"]
 B["Refund message"] --> C
 B --> D
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

Report content can vary between brief/detail while encoding varies between JSON/text. Four combinations need not mean four named subclasses. Report abstractions depend on an encoder contract, not a particular encoding class.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: bridge.mjs
import assert from 'node:assert/strict';
class Report {
  constructor(encoder) {
    if (typeof encoder?.encode !== 'function') throw new TypeError('Encoder');
    this.encoder = encoder;
  }
  content() {
    throw new Error('Content required');
  }
  output(items) {
    if (
      !Array.isArray(items) ||
      items.length > 10 ||
      Array.from(items).some((x) => typeof x !== 'string' || x.length > 80)
    )
      throw new TypeError('Items');
    const text = this.encoder.encode(this.content([...items]));
    if (typeof text !== 'string' || text.length > 2000) throw new TypeError('Output');
    return text;
  }
}
class Brief extends Report {
  content(items) {
    return { count: items.length };
  }
}
class Detail extends Report {
  content(items) {
    return { items };
  }
}
const json = { encode: JSON.stringify };
const text = {
  encode: (value) =>
    Object.entries(value)
      .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
      .join(';'),
};
assert.equal(new Brief(json).output(['Book']), '{"count":1}');
assert.equal(new Brief(text).output(['Book']), 'count=1');
assert.equal(new Detail(json).output(['Book']), '{"items":["Book"]}');
assert.equal(new Detail(text).output(['Book']), 'items=["Book"]');
assert.throws(() => new Brief({}), TypeError);
assert.throws(() => new Brief({ encode: () => null }).output([]), TypeError);
```

The two report classes and two implementation objects produce all four combinations. Some code also resembles a template workflow; pattern roles can overlap. The Bridge intent here is independent content and encoding evolution, not merely the presence of inheritance.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Extracting a Bridge for one stable combination adds wiring without useful variation. Check which axis changed before adding another subclass. For small requirements, two composed functions may be clearer than the class representation.

<span class="notes-section-label">**A useful distinction**</span>

Can a Bridge be introduced during refactoring? Yes; the distinction from Adapter is intent and responsibility, not a required point in the project timeline.

::: tip Key takeaway
Bridge separates an abstraction from its implementation so both can evolve independently.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add a third encoder without editing Brief/Detail, then another report abstraction without editing encoders. Acceptance: shared output/error tests and a reasoned comparison with four concrete combined classes.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q11; level: 2 -->

## Composite

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R163](../requirements.md#r163).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A shopping basket can contain individual products and gift boxes. A gift box can contain more products or boxes. **Composite gives individual items and groups the same operation.** The caller asks for a price without checking which kind of item it received.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const product = cents => ({ price: () => cents });
const box = items => ({
  price: () => items.reduce((total, item) => total + item.price(), 0)
});
const giftBox = box([product(500), product(300)]);
const basket = box([giftBox, product(200)]);
console.log(basket.price()); // 1000 (cents)
```

Every item has `price()`. A box calls it on each child, including other boxes. This works well for trees such as folders, menus or grouped orders. This small example assumes valid items and no circular references; real input needs checks.


```mermaid
flowchart TD
 A["Basket: 1000 cents"] --> B["Gift box: 800 cents"]
 A --> C["Product: 200 cents"]
 B --> D["Product: 500 cents"]
 B --> E["Product: 300 cents"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A product bundle can contain products and nested bundles. A caller asks for the same price operation without branching on every shape. This owned immutable tree is deliberately smaller than an arbitrary external graph.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: composite.mjs
import assert from 'node:assert/strict';
class Product {
  constructor(cents) {
    if (!Number.isSafeInteger(cents) || cents < 0 || cents > 10000)
      throw new RangeError('Price');
    this.cents = cents;
    Object.freeze(this);
  }
  price() {
    return total(this);
  }
}
class Bundle {
  constructor(children) {
    if (
      !Array.isArray(children) ||
      children.length > 10 ||
      Array.from(children).some((c) => !(c instanceof Product || c instanceof Bundle))
    )
      throw new TypeError('Children');
    this.children = Object.freeze([...children]);
    Object.freeze(this);
  }
  price() {
    return total(this);
  }
}
function total(root) {
  let remaining = 100;
  function visit(node, depth) {
    if (--remaining < 0 || depth > 8) throw new RangeError('Tree budget');
    return node instanceof Product
      ? node.cents
      : node.children.reduce((n, c) => n + visit(c, depth + 1), 0);
  }
  return visit(root, 0);
}
const book = new Product(500),
  pen = new Product(100);
const children = [book, new Bundle([pen, pen])];
const basket = new Bundle(children);
children.length = 0;
assert.equal(book.price(), 500);
assert.equal(basket.price(), 700);
assert.equal(new Bundle([]).price(), 0);
assert.throws(() => new Bundle([{}]), TypeError);
let deep = book;
for (let i = 0; i < 10; i++) deep = new Bundle([deep]);
assert.throws(() => deep.price(), /Tree budget/);
```

Product and Bundle expose price while the internal traversal applies a common total operation. Constructors accept only already constructed components, copy/freeze child arrays and do not expose a mutation path that forms cycles. Repeated references are counted per occurrence, not deduplicated. A generic parsed graph would additionally need identity/cycle validation.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Exposing a mutable children array can invalidate ownership and introduce cycles. Unlimited depth or repeated subtrees can exhaust CPU/stack even when each group looks small. A flat list is simpler when nesting is not a real domain concept.

<span class="notes-section-label">**A useful distinction**</span>

Does Composite require every leaf to support addChild? No. Uniform domain operations do not justify meaningless mutation methods on leaves.

::: tip Key takeaway
Composite represents a part-whole tree so callers can apply the same operation to leaves and groups.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add a discount-bundle type with a defined bounded price contract. Acceptance: nested/empty/repeated components, depth/node-budget failure and immutable child ownership; document whether repeated references mean repeated charges.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q12; level: 2 -->

## Facade

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R163](../requirements.md#r163).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

Booking a trip may involve a hotel and a train. **Facade gives the caller one simple entry point to several components.** The caller does not need to know their individual method names or order.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const hotel = { reserve: name => `Hotel reserved for ${name}` };
const train = { book: name => `Train booked for ${name}` };
const travelDesk = {
  bookTrip(name) {
    return [hotel.reserve(name), train.book(name)];
  }
};
console.log(travelDesk.bookTrip('Anna').join('\n'));
// Hotel reserved for Anna
// Train booked for Anna
```

`travelDesk` is the facade. It coordinates the two services. These are local demonstrations, not real bookings. If a real train booking fails after the hotel succeeds, a facade does not automatically undo the hotel booking. Use it to simplify a subsystem, not to hide failures.


```mermaid
flowchart LR
 A["Caller"] --> B["Travel desk: bookTrip"]
 B --> C["Hotel: reserve"]
 B --> D["Train: book"]
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

A product-preview endpoint should not know how a reader and shipping rule combine. The facade below owns that narrow use case. It performs public fixture reads and pure calculations; an actual protected service must supply trusted authorization at its existing boundary.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: facade.mjs
import assert from 'node:assert/strict';
function createPreviewFacade(reader, shipping) {
  if (typeof reader?.get !== 'function' || typeof shipping !== 'function')
    throw new TypeError('Dependencies');
  return Object.freeze({
    async preview(id) {
      if (typeof id !== 'string' || !/^[a-z0-9-]{1,20}$/.test(id))
        throw new TypeError('Id');
      const row = await reader.get(id);
      if (row === null) return null;
      if (!Number.isSafeInteger(row?.price) || row.price < 0 || row.price > 10000)
        throw new TypeError('Price');
      const fee = shipping(row.price);
      if (!Number.isSafeInteger(fee) || fee < 0 || fee > 1000) throw new TypeError('Fee');
      return { id, totalCents: row.price + fee };
    },
  });
}
const facade = createPreviewFacade(
  { get: async (id) => (id === 'p1' ? { price: 500, private: 'omit' } : null) },
  () => 100,
);
assert.deepEqual(await facade.preview('p1'), { id: 'p1', totalCents: 600 });
assert.equal(await facade.preview('missing'), null);
await assert.rejects(facade.preview('../'), TypeError);
const failure = Error('reader failure');
const broken = createPreviewFacade(
  {
    get: async () => {
      throw failure;
    },
  },
  () => 0,
);
await assert.rejects(broken.preview('p1'), (e) => e === failure);
```

The caller asks for preview, not a sequence of low-level calls. The returned DTO is explicit. A reader failure is preserved and missing is distinct from outage. The facade has no writes, so there is no fabricated all-or-nothing behavior.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

A facade that grows into every business workflow becomes a dependency hub. Split by cohesive use case. For actual multi-step writes, define the transaction or compensation boundary explicitly; catching an error does not undo earlier calls. Compare with a plain application service: the same object can play both roles.

<span class="notes-section-label">**A useful distinction**</span>

How is this different from Adapter? The facade simplifies a multi-collaborator use case rather than translating one incompatible provider interface.

::: tip Key takeaway
A Facade offers a focused entry point to a subsystem.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add a second independent preview use case. Acceptance: keep DTOs small, test missing/dependency failure, preserve permissions and explain the transaction design before adding a side effect.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q13; level: 2 -->

## Flyweight

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R163](../requirements.md#r163).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A map may show thousands of trees. Each tree has its own position, but many use the same picture. **Flyweight shares common data while keeping per-item data separate.**

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const oakStyle = Object.freeze({ image: 'oak.svg', color: 'green' });
const trees = [
  { x: 10, y: 20, style: oakStyle },
  { x: 80, y: 40, style: oakStyle }
];
console.log(trees[0].style === trees[1].style); // true
console.log(trees[0].x === trees[1].x); // false
```

Both trees refer to the same style object, but keep separate positions. The shared style is called intrinsic state; position is extrinsic state. Use this when repeated data uses meaningful memory. A cache that keeps every style forever can create a new memory problem.


```mermaid
flowchart TD
 A["Tree at 10,20"] --> C["Shared oak style"]
 B["Tree at 80,40"] --> C
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

Many product badges can reuse one style descriptor for each of two categories. Each badge’s text remains outside the shared descriptor. This fixed finite key space makes retention explicit instead of introducing an unbounded user-keyed cache.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: flyweight.mjs
import assert from 'node:assert/strict';
function createBadgeStyles() {
  const cache = new Map();
  return (kind) => {
    if (!['available', 'limited'].includes(kind)) throw new TypeError('Kind');
    if (!cache.has(kind))
      cache.set(
        kind,
        Object.freeze({
          kind,
          color: kind === 'available' ? 'green' : 'amber',
          describe(text) {
            if (typeof text !== 'string' || text.length > 80) throw new TypeError('Text');
            return { kind, text };
          },
        }),
      );
    return cache.get(kind);
  };
}
const getStyle = createBadgeStyles();
const first = getStyle('available');
assert.equal(getStyle('available'), first);
assert.notEqual(getStyle('limited'), first);
assert.deepEqual(first.describe('Book'), { kind: 'available', text: 'Book' });
assert.deepEqual(first.describe('Pen'), { kind: 'available', text: 'Pen' });
assert.equal(Object.hasOwn(first, 'text'), false);
assert.throws(() => {
  first.color = 'red';
}, TypeError);
assert.throws(() => getStyle('private-user-123'), TypeError);
```

Only two descriptors can be retained. Text is passed per operation and not captured as shared mutable request state. The color strings are semantic fixture data, not CSS/accessibility guidance. No measured memory-saving claim follows from these two objects.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

Caching by arbitrary text/user/tenant can retain private data and grow without bound. Sharing mutable descriptors couples callers. Use direct immutable constants for a tiny static domain; use a measured bounded cache/eviction policy only when the actual key space requires it.

<span class="notes-section-label">**A useful distinction**</span>

How does Flyweight differ from Singleton? Flyweight can maintain many shared instances keyed by intrinsic state; Singleton restricts a particular capability to one instance in its scope.

::: tip Key takeaway
Flyweight shares reusable intrinsic state while callers supply changing extrinsic context.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Compare many badge instances using copied versus shared descriptors. Acceptance: no retained text/principal, immutable intrinsic state, explicit maximum keys and measured memory results before claiming a benefit.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

:::::

---


<!-- tech-check: t18-q14; level: 2 -->

## Proxy

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](../requirements.md#r063), [R163](../requirements.md#r163).



<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A photo viewer may delay loading a large image until someone opens it. **Proxy stands in front of another object and controls access to it.** It offers the same operation to the caller.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
function createPhotoProxy(filename) {
  let photo;
  return {
    display() {
      if (!photo) {
        console.log(`Loading ${filename}`);
        photo = { display: () => `Showing ${filename}` };
      }
      return photo.display();
    }
  };
}
const photo = createPhotoProxy('holiday.jpg');
console.log(photo.display()); // Loading holiday.jpg, then Showing holiday.jpg
console.log(photo.display()); // Showing holiday.jpg
```

The first call creates the photo object; the second reuses it. This models lazy loading without reading a real file. A proxy can also check access or cache results. The design pattern does not require JavaScript's built-in `Proxy` API.


```mermaid
flowchart LR
 A["display"] --> B["Photo proxy"]
 B --> C{"Photo loaded?"}
 C -->|No| D["Create photo"]
 C -->|Yes| E["Show photo"]
 D --> E
```

::::: details Further reading and practice

:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Why and when**</span>

The protection proxy below gates a reader through an injected policy on every call. The actor must come from a trusted authentication boundary; constructing an actor-shaped object in client input grants no authority. This is an application authorization seam, not an identity verifier.

<span class="notes-section-label">**Worked example — predict before running**</span>

```js
// file: protection-proxy.mjs
import assert from 'node:assert/strict';
function protectReader(reader, authorize) {
  if (typeof reader?.get !== 'function' || typeof authorize !== 'function')
    throw new TypeError('Dependencies');
  return Object.freeze({
    async get(id, actor) {
      if (typeof id !== 'string' || !/^[a-z0-9-]{1,20}$/.test(id))
        throw new TypeError('Id');
      const allowed = await authorize(actor, id);
      if (typeof allowed !== 'boolean') throw new TypeError('Policy result');
      if (!allowed) throw new Error('Forbidden');
      return reader.get(id);
    },
  });
}
let allowed = true,
  calls = 0;
const actor = Object.freeze({ id: 'verified-user' });
const reader = protectReader(
  {
    async get(id) {
      calls++;
      return { id };
    },
  },
  async (a, id) => a === actor && id === 'p1' && allowed,
);
assert.deepEqual(await reader.get('p1', actor), { id: 'p1' });
allowed = false;
await assert.rejects(reader.get('p1', actor), /Forbidden/);
assert.equal(calls, 1);
await assert.rejects(reader.get('../', actor), TypeError);
const failure = Error('backend');
await assert.rejects(
  protectReader(
    {
      get() {
        throw failure;
      },
    },
    () => true,
  ).get('p1', actor),
  (e) => e === failure,
);
await assert.rejects(protectReader({ get() {} }, () => null).get('p1', actor), TypeError);
```

The reader is not invoked on denial or invalid input. Revocation is visible because permission is not cached forever. Dependency errors propagate rather than become “not found.” The exposed contract is just get; resource ownership and other methods are not automatically forwarded.

::::

<span class="notes-section-label">**Mistakes, alternatives and debugging**</span>

A permission check followed by a separate write can race with revocation/state changes; the authoritative operation needs the appropriate atomic policy. A remote proxy adds transport/deadline/partial-failure concerns. Prefer direct injection when no access/remote/lazy boundary exists. Decorator emphasizes added behavior; Proxy emphasizes controlled substitution/access.

<span class="notes-section-label">**A useful distinction**</span>

Is hiding a button equivalent to this protection proxy? No. Every protected server operation still needs authoritative authorization; client visibility is only presentation.

::: tip Key takeaway
A Proxy stands in for another capability to control access, loading or remote interaction.
:::

<span class="notes-section-label">**Practice**</span>

- [ ] Add revocation and cross-resource tests around a real trusted identity source. Acceptance: denied calls never reach storage, policy outages fail closed, errors remain distinguishable and no global principal/cache leaks between users.

<span class="notes-section-label">**Official implementation reference**</span>

[Documentation](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). References explain runtime mechanics; the design choices and bounded contracts are the teaching examples above.

Security reference: [OWASP authorization checks and fail-closed behavior](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). The proxy fixture does not implement authentication.

:::::


## Revision

Use these optional recall exercises after reading the lessons. Explain the reason, not just the term; then expand **Show answer** to check. Diagram questions link back to the visual so you can trace its parts and arrows.

<!-- revision-covers: t18-q10 -->

<span class="notes-section-label">**1. Explain diagram — Trace the [Bridge diagram](#t18-q10). Which two dimensions can change independently, and how does that design intent differ from adapting a legacy incompatible interface?**</span>

::: details Show answer

The caller-facing abstraction and the implementation family can each vary through their connecting interface. This avoids defining one subclass for every pair while keeping a stable operation contract. Bridge plans independent variation; Adapter primarily translates an existing incompatible interface. Names alone do not establish either role.

[Revisit the explanation and examples](#t18-q10).

:::


---

<!-- revision-covers: t18-q11 -->

<span class="notes-section-label">**2. Explain diagram — In the [Composite tree](#t18-q11), how can the caller use a leaf and a group through one operation? Which cycle, depth, size and failure rules remain necessary?**</span>

::: details Show answer

A group and a leaf both support the agreed operation; the group recursively calls its children and combines results under the application rule. The common method does not prevent a cycle, excessive depth or huge input. Define size/depth limits, child mutation rights, combination behavior and how any child failure affects the group result.

[Revisit the explanation and examples](#t18-q11).

:::


---

<!-- revision-covers: t18-q12 -->

<span class="notes-section-label">**3. Explain diagram — A Facade completes subsystem A and then subsystem B fails in the [sequence diagram](#t18-q12). What does the simpler entry point not guarantee about the first effect?**</span>

::: details Show answer

The Facade gives the caller one entry point while it coordinates A and B. A may already have changed state when B fails, so returning failure does not undo A. Authorization, local transaction scope or an explicit compensating/recovery action must be designed for the real effects. Hiding several calls behind one method does not strengthen their atomicity.

[Revisit the explanation and examples](#t18-q12).

:::


---

<!-- revision-covers: t18-q13 -->

<span class="notes-section-label">**4. Choose — Many requests use the same immutable document style but different current-user data. Which belongs in Flyweight shared state, and what retention/mutation risks should be avoided?**</span>

::: details Show answer

**Share common immutable data and supply per-use mutable context separately.** Bound retention so the shared cache does not grow without limit.

[Revisit the explanation and examples](#t18-q13).

:::


---

<!-- revision-covers: t18-q14 -->

<span class="notes-section-label">**5. Diagnose — An authorization Proxy exposes the same method names but uses stale user permissions and converts all remote errors to missing. Which parts of the reader contract has it broken?**</span>

::: details Show answer

**Control access while preserving the reader's results and failure contract.** Use trusted caller identity and sufficiently current policy; a JavaScript trap alone is not authorization.

[Revisit the explanation and examples](#t18-q14).

:::

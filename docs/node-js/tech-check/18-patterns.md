---
outline: [2, 3]
---

# Design patterns in Node.js applications

This page starts with a short overview of all **23 Gang of Four (GoF) design patterns**, named after the four authors of the classic pattern catalogue. The lessons explain each pattern with simple language, a small example and a practical use case. Each pattern in the overview links to its lesson. Optional recall exercises follow the explanations.

Examples use plain JavaScript. Run each small example separately: save it as `example.mjs`, then run `node example.mjs`. No packages are needed. Longer examples use the [Express catalog](./16-framework-applications.md#application-frameworks) for context.

<span class="notes-section-label">**Reading order**</span>

Start with the three families below. Open a pattern, read its explanation, run the small example, then read the walkthrough. **You do not need to learn all 23 patterns at once.** The expandable sections contain longer examples for a second reading. The examples demonstrate a design idea; they are not complete production applications.

## Pattern overview and worked catalogue {#full-worked-catalogue}

Use these tables to compare purposes and recognize when a pattern may help. Follow a pattern link for worked code, failure cases, alternatives and practice.

- [Creational patterns](./patterns/creational.md): choose how to create, build, copy or share objects.
- [Structural patterns](./patterns/structural.md): connect objects, simplify calls and add wrappers.
- [Behavioral workflows](./patterns/behavioral-workflows.md): pass requests, represent actions and coordinate behavior.
- [Behavioral data and traversal](./patterns/behavioral-data.md): evaluate rules, visit values and save state.

### Creational patterns {#creational-—-how-do-we-create-objects}

<div class="notes-table-scroll notes-pattern-table" tabindex="0" role="region" aria-label="Pattern summary; scroll horizontally on narrow screens">

| Pattern | Purpose and when to use it |
| --- | --- |
| [Factory Method](./patterns/creational.md#t18-q05) | A subclass chooses which object a shared workflow creates. For example, the same export workflow uses different document creators for PDF and HTML. |
| [Abstract Factory](./patterns/creational.md#t18-q06) | **Creates a family of related objects.** For example, select matching product and user repositories for one storage backend. |
| [Builder](./patterns/creational.md#t18-q07) | Builds a complex object in **meaningful steps**, such as a report with a header, sections and totals. A simple options object is often enough for basic configuration. |
| [Prototype](./patterns/creational.md#t18-q08) | Creates an object by copying an existing example, such as a configured document template. Avoid accidentally sharing mutable nested data. |
| [Singleton](./patterns/creational.md#t18-q09) | Provides **one shared instance within a defined scope**, such as application configuration. Separate server processes do not share that instance. |

</div>

<span class="notes-section-label">**A factory from the catalog example:**</span>

```js
createCatalogService(repository);
```

This is a **simple factory**: it creates a component and wires its dependency. A factory function is not automatically the classic Factory Method pattern.

### Structural patterns {#structural-—-how-do-we-connect-the-parts}

<div class="notes-table-scroll notes-pattern-table" tabindex="0" role="region" aria-label="Pattern summary; scroll horizontally on narrow screens">

| Pattern | Purpose and when to use it |
| --- | --- |
| [Adapter](./18-patterns.md#t18-q03) | **Converts an existing interface into the interface the caller expects.** For example, `{ sku, title }` → `{ id, name }` when integrating an external or legacy system. |
| [Bridge](./patterns/structural.md#t18-q10) | Separates two independently changing dimensions, such as report type (sales/inventory) and renderer (HTML/PDF). |
| [Composite](./patterns/structural.md#t18-q11) | Lets callers **treat individual items and groups alike**, such as calculating the size of files and folders containing more folders. |
| [Decorator](./18-patterns.md#decorator) | **Adds behavior while preserving the promised interface.** For example, wrap a repository with timing or logging. This differs from TypeScript’s `@` decorator syntax. |
| [Facade](./patterns/structural.md#t18-q12) | Provides **a simple entry point to several complex components**. For example, `placeOrder()` coordinates inventory, payment and order storage. |
| [Flyweight](./patterns/structural.md#t18-q13) | Shares common, immutable data to save memory. For example, many game trees share one model but have separate positions. |
| [Proxy](./patterns/structural.md#t18-q14) | **Controls or mediates access to another object.** For example, load an expensive object on first use or check access permissions. It need not use JavaScript’s `Proxy` API. |

</div>

<span class="notes-section-label">**Quick comparison:**</span>

- Adapter: “You expect a different interface? I translate it.”
- Decorator: “Keep the same calls; I add behavior.”
- Facade: “I hide coordination between several components.”
- Proxy: “You access the object through me.”

### Behavioral patterns {#behavioral-—-how-do-we-organize-behavior-and-communication}

<div class="notes-table-scroll notes-pattern-table" tabindex="0" role="region" aria-label="Pattern summary; scroll horizontally on narrow screens">

| Pattern | Purpose and when to use it |
| --- | --- |
| [Chain of Responsibility](./patterns/behavioral-workflows.md#t18-q15) | Passes a request along a chain of handlers; each decides whether to handle it or pass it on. Express middleware uses a related idea. |
| [Command](./patterns/behavioral-workflows.md#t18-q16) | Represents an action as an object with its data and execution, such as “rename this product.” Useful for queues or history; **undo and safe retries are not automatic**. |
| [Interpreter](./patterns/behavioral-data.md#t18-q17) | Interprets expressions in a small, defined language, such as custom filtering rules. Usually excessive for simple conditions. |
| [Iterator](./patterns/behavioral-data.md#t18-q18) | Traverses a collection without exposing its storage. JavaScript iterators and `for...of` relate to this pattern. |
| [Mediator](./patterns/behavioral-workflows.md#t18-q19) | Coordinates components so they do not all control each other directly. For example, a form coordinator manages fields and buttons. |
| [Memento](./patterns/behavioral-data.md#t18-q20) | Saves a state snapshot for later restoration, such as editor undo. It does not reverse external effects like a sent email. |
| [Observer](./18-patterns.md#observer) | Notifies subscribers about a change. EventEmitter is a related example you have already seen. Subscription cleanup and error handling still need an owner. |
| [State](./patterns/behavioral-workflows.md#t18-q21) | Changes behavior according to current state. For example, an order allows different actions in its `draft`, `paid` and `shipped` states. |
| [Strategy](./18-patterns.md#t18-q04) | Selects among algorithms for the same task, such as standard, express or pickup shipping-cost calculations. |
| [Template Method](./patterns/behavioral-workflows.md#t18-q22) | A base class defines workflow steps; subclasses implement or override selected steps. For example, load → process → export, with different export behavior. |
| [Visitor](./patterns/behavioral-data.md#t18-q23) | Adds operations over an object structure without repeatedly changing every element type. For example, separate validation and export visitors traverse a syntax tree. Less common in beginner applications. |

</div>

The lessons below introduce the main ideas. Use the catalogue links to read the other patterns.

---

<!-- tech-check: t18-q01; level: 2 -->

## Design patterns

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](./requirements.md#r063), [R162](./requirements.md#r162), [R163](./requirements.md#r163), [R164](./requirements.md#r164).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A design pattern is a named approach to a problem that appears repeatedly. It explains which parts take which roles and the costs of arranging them that way.

- **Creational patterns organize how objects are created.**
- **Structural patterns organize how parts fit together.**
- **Behavioral patterns organize how parts communicate and act.**

Choose a pattern to solve a concrete problem, such as replacing one algorithm independently of its caller. A pattern name does not prove the code behaves correctly. Check that it preserves the results, errors and other behavior callers rely on.

</div>

<span class="notes-section-label">**Choose the changing responsibility first**</span>

Use the family as a way to describe the problem. Keep a direct solution when an extra abstraction does not make the change clearer.

```mermaid
flowchart TD
    Problem["What needs to change independently?"] --> Kind{"Main responsibility"}
    Kind -->|construct objects| Create["Creational: how instances are made"]
    Kind -->|connect interfaces or parts| Structure["Structural: how parts fit"]
    Kind -->|choose actions or coordinate them| Behavior["Behavioral: how parts act and communicate"]
    Create --> Check["Compare with the simpler direct solution"]
    Structure --> Check
    Behavior --> Check
```


<span class="notes-section-label">**Start here — one working example**</span>

You need a title in its original form or in uppercase. First keep the choice visible:

```js
function formatTitle(title, format) {
  if (format === 'text') return title;
  if (format === 'upper') return title.toUpperCase();
  throw new Error('Unknown format');
}
console.log(formatTitle('File reads', 'text'));
```

Try changing the format to `upper`: it prints `FILE READS`. Two simple choices do not require a pattern hierarchy. If formatting later grows into independently tested algorithms, you can pass the selected formatting function to its caller—a Strategy. Explain the change that makes that extra separation useful before adding it.

In NestJS, an injected provider can supply the chosen behavior; in Express, a factory argument can do the same. Both express dependency injection. The provider/container vocabulary is useful, but does not require introducing a class for every function.



:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Reason from a concrete change**</span>

Our catalog already has router → controller → service → repository factories. Now one storage provider returns a different representation, pricing rules change independently, and read outcomes need observation. These are distinct pressures:

| Change | Candidate | What stays stable | Cost to consider |
|---|---|---|---|
| Construct an isolated application with selected dependencies | Factory/composition boundary | Callers receive the agreed capabilities | More wiring; resource disposal still needs an owner |
| Integrate a provider's incompatible read interface | Adapter | Application reader contract | Mapping and failure semantics must be maintained |
| Observe an existing reader without changing consumers | Decorator | Reader inputs/results/errors | Wrapper ordering and extra execution |
| Replace a pricing algorithm | Strategy | Quote operation and result contract | Selection still exists; multiple algorithms need tests |
| Notify optional local listeners | Observer | Publisher need not name each listener | Delivery/error/lifetime coupling still exists |

Before refactoring, write a failing behavior or change scenario, identify what changes independently, state the boundary contract, and compare a direct implementation with the proposed pattern. Preserve tests for results, failures, mutation and cleanup. Keep the simpler design when both meet the requirement. A two-case switch can be clearer than five classes.

<span class="notes-section-label">**Patterns are not interchangeable labels**</span>

Factory Method is a particular creation hook in a creator's workflow; a function named `createService` is usually a simple factory, not automatically that GoF pattern. An Adapter changes the interface/representation; a Decorator adds behavior through the interface it promises to preserve. A Strategy supplies an interchangeable algorithm; State changes behavior according to an object's current state and allowed transitions.

The classic [GoF catalogue](https://www.pearson.com/en-us/subject-catalog/p/design-patterns-elements-of-reusable-object-oriented-software/P200000009480/9780321700698) contains 23 object-oriented patterns. JavaScript can express many roles with functions, closures and objects; **classes are an implementation choice, not the requirement**. ESM encapsulation, dependency injection, middleware and Repository are useful related techniques, but they are not additional members of those 23. One design may have more than one role; explain its intent instead of counting labels.

For Express, factories connect collaborators explicitly. Nest's provider container can wire a factory or strategy; its `@Controller`/`@Injectable` syntax does not by itself demonstrate the object Decorator pattern. Framework interception can resemble decoration but has its own lifecycle contract.

::::

<span class="notes-section-label">**Common mistakes**</span>

- Choosing a pattern before identifying the change or invariant it addresses.
- Assuming matching method names imply matching authorization, errors, transactions or cancellation.
- Treating a local singleton as coordination across replicas.
- Extracting similar-looking code that represents independently changing business rules.
- Measuring quality by the number of abstractions instead of explainability and preserved behavior.

<span class="notes-section-label">**Further comparisons**</span>

1. <span class="notes-section-label">**Where does the selection switch go after introducing Strategy?**</span> Usually at a request/application composition boundary. The algorithm's consumer need not contain that selection.
2. <span class="notes-section-label">**Can a plain function implement a GoF idea?**</span> Yes, when it expresses the relevant roles and contract. Do not rename every callback Strategy without explaining the family of algorithms.
3. <span class="notes-section-label">**Does a repository abstraction make persistence interchangeable?**</span> Only if adapters preserve the behavior callers rely on, including ownership, concurrency and failure semantics.

::: tip Key takeaway
Name the changing responsibility, the stable contract and the cost before naming the pattern.
:::

<span class="notes-section-label">**Practice**</span>

Choose one real catalog change. Write a short decision comparing a direct solution with a pattern. Acceptance: identify an invariant, a failure test, the variation point, one rejected alternative and how the design could be simplified later. Do not invent a requirement merely to justify a pattern.

<span class="notes-section-label">**References**</span>

[Existing design-decision context](../../engineering/design.md), [existing pattern pitfalls](../../senior_growth/Coding_principles_patterns_conventions/What_are_the_common_pitfalls_when_applying_a_design_pattern.md), [official Nest custom-provider mechanics](https://docs.nestjs.com/fundamentals/custom-providers). Pattern selection here is a reasoned design interpretation, not a framework mandate or an official detailed examination rubric.


---

<!-- tech-check: t18-q02; level: 2 -->

## Factory

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](./requirements.md#r063), [R162](./requirements.md#r162).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A factory is a function or object that creates other objects. **It keeps creation details in one place.** For example, an online shop can create the right notification sender without making checkout know how each sender works.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
function createNotifier(channel) {
  if (channel === 'email') {
    return { send: text => `Email: ${text}` };
  }
  if (channel === 'sms') {
    return { send: text => `SMS: ${text}` };
  }
  throw new Error('Unknown notification channel');
}
const notifier = createNotifier('email');
console.log(notifier.send('Your order is ready'));
// Email: Your order is ready
```

`createNotifier()` chooses which object to create. Checkout can call `send()` on either result. These senders only return text; real senders would contact a provider. This is a simple factory, not the exact GoF Factory Method pattern. See [Factory Method](./patterns/creational.md#t18-q05) for the subclass-based version. [Builder](./patterns/creational.md#t18-q07) creates a result in steps; [Singleton](./patterns/creational.md#t18-q09) controls sharing.



::::: details Further reading and practice

<span class="notes-section-label">**See the scope of shared instances**</span>

The factory supplies dependencies to each application. Sharing within an application does not imply sharing across processes.

```mermaid
flowchart TD
    Factory["Factory receives configuration and dependencies"] --> AppA["Application A: one chosen shared service instance"]
    Factory --> AppB["Application B: a separate service instance"]
    AppA --> CallA["Callers in A reuse A instance"]
    AppB --> CallB["Callers in B reuse B instance"]
    Process["Another process"] --> Other["Its own memory and instances"]
```


:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Apply the creational family**</span>

Refer to the [overview of creational patterns](#creational-—-how-do-we-create-objects) for the full list. The examples below focus on state isolation, copying and resource ownership.

A simple factory is a useful creation idiom outside the exact GoF list. Use the [existing Factory Method and builder comparisons](../../senior_growth/Coding_principles_patterns_conventions/What_kind_of_creational_design_patterns_do_you_know.md#ownership-and-creation-checks) for subclass/clone contrasts. Start with explicit composition rather than introduce inheritance solely to fit a name.

<span class="notes-section-label">**Worked example — an owned product-reader factory**</span>

This reader is deliberately bounded to 100 fixture products. It is a small standalone read capability, not a replacement for the catalog's authenticated service. Save the following as `owned-reader.mjs`:

```js
// file: owned-reader.mjs
export function createOwnedReader(rows) {
  if (!Array.isArray(rows) || rows.length > 100) throw new TypeError('Bounded rows required');
  const store = new Map();
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || !/^[a-z0-9-]{1,64}$/.test(row.id) ||
        typeof row.name !== 'string' || row.name.length < 1 || row.name.length > 80 ||
        !Number.isSafeInteger(row.unitPriceCents) || row.unitPriceCents < 1 ||
        row.unitPriceCents > 1_000_000 || store.has(row.id)) {
      throw new TypeError('Invalid or duplicate fixture product');
    }
    store.set(row.id, Object.freeze({
      id: row.id, name: row.name, unitPriceCents: row.unitPriceCents
    }));
  }
  let closed = false;
  return Object.freeze({
    async get(id) {
      if (closed) throw new Error('Reader closed');
      if (typeof id !== 'string' || !/^[a-z0-9-]{1,64}$/.test(id)) throw new TypeError('Invalid id');
      const row = store.get(id);
      return row ? { ...row } : null;
    },
    close() { closed = true; store.clear(); }
  });
}
```

The factory projects three primitive fields into private storage, so later mutation of the input array/rows cannot change its products. Each call creates a new Map. Reads return a fresh DTO; freezing the public capability does not itself freeze hidden Map state. Repeated close is safe, and later reads reject. A missing product is `null`; invalid input and a closed capability are distinct failures.

This copying policy is enough only because the retained fields are primitives. Spread and `Object.freeze` are shallow. Adding nested metadata requires an explicit validation/copy/freeze policy; `Object.create(source)` establishes delegation rather than a snapshot. `structuredClone` supports many data values but is not an arbitrary behavior/class copier.

<span class="notes-section-label">**Apply it to the framework app**</span>

The [catalog composition factory](./16-framework-applications.md#t16-q11) already assembles repository, service, controllers and router. Create a real database pool once at an intended application boundary; close it from the owner that acquired it. A failed construction path must dispose of resources acquired before failure. Injecting an externally owned pool does not automatically transfer permission to close it.

A module-exported object may be shared by consumers of the same loaded module instance, but separate worker/process contexts and replicas have separate memory. Cache identity also depends on module resolution/loading. Keep the authenticated actor in explicit request arguments; never overwrite `singleton.currentUser` for concurrent requests. Nest's default provider lifetime is application-context sharing, with request/transient scopes available deliberately.

::::

<span class="notes-section-label">**Common mistakes and alternatives**</span>

A builder returning its mutable internal object lets later setter calls modify an earlier result. Return a validated independent result or document one-shot transfer. A factory that silently defaults an unknown privileged mode can create the wrong capability; validate selection explicitly. Prefer a validated options object for a short stable configuration and a directly injected dependency when construction is already simple.

<span class="notes-section-label">**Further comparisons**</span>

1. <span class="notes-section-label">**Why is this not classic Factory Method?**</span> There is no creator superclass workflow with a subclass-overridden creation hook. It is a closure-based simple factory.
2. <span class="notes-section-label">**Does freezing the returned object prevent all changes?**</span> No. Its methods can still modify closed-over state; nested objects also need their own ownership policy.
3. <span class="notes-section-label">**Does a factory guarantee isolation?**</span> No. A factory can return a global object or retain caller-owned references. Inspect and test what it actually owns.

::: tip Key takeaway
Choose construction and sharing deliberately; the factory name alone promises neither isolation nor cleanup.
:::

<span class="notes-section-label">**Practice**</span>

Run two readers from the same input. Mutate the input and a returned DTO, close one twice, and prove the other still works. Acceptance: duplicate/invalid products fail before a usable reader is returned; missing returns null; closed reads reject. Add nested metadata and demonstrate the alias bug before implementing its copy policy. Explain which owner would close a real pool.

<span class="notes-section-label">**Official references**</span>

[ECMAScript Object.create](https://tc39.es/ecma262/multipage/fundamental-objects.html#sec-object.create), [Object.freeze](https://tc39.es/ecma262/multipage/fundamental-objects.html#sec-object.freeze), [Node 24 structuredClone](https://nodejs.org/download/release/v24.18.0/docs/api/globals.html#structuredclonevalue-options), [Nest provider scopes](https://docs.nestjs.com/fundamentals/injection-scopes). These document implementation mechanics; pattern names describe the design intent above.

:::::

---


<!-- tech-check: t18-q03; level: 2 -->

## Adapter

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](./requirements.md#r063), [R163](./requirements.md#r163).


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A travel adapter lets one plug fit another socket. A software adapter does a similar job. **Adapter translates an existing interface into the interface your code expects.** An interface here means the methods and data shapes used to communicate.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const supplier = {
  findProduct(sku) {
    return { sku, title: 'Notebook' };
  }
};
const productReader = {
  get(id) {
    const product = supplier.findProduct(id);
    return { id: product.sku, name: product.title };
  }
};
console.log(productReader.get('book-1'));
// { id: 'book-1', name: 'Notebook' }
```

`productReader` translates both the method (`get` to `findProduct`) and the field names (`id/name` to `sku/title`). The supplier stays unchanged. Use this when integrating an external API or older code. A real adapter also needs to handle missing products and provider errors.

## Decorator {#decorator}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Decorator adds behavior around an object while keeping its existing interface.** Imagine adding gift wrapping around a product: the product is still there, with an extra layer. In code, a wrapper can add logging before calling the original component.

</div>

```js
const reader = { get: id => ({ id, name: 'Notebook' }) };
function withLogging(original) {
  return {
    get(id) {
      console.log(`Reading ${id}`);
      return original.get(id);
    }
  };
}
const loggedReader = withLogging(reader);
console.log(loggedReader.get('book-1'));
// Reading book-1
// { id: 'book-1', name: 'Notebook' }
```

Both readers have `get(id)`. The wrapper logs the call and returns the original result. **Adapter changes how an interface fits; Decorator adds behavior around it.** This object pattern is separate from TypeScript's `@` decorator syntax. When wrapping asynchronous methods, preserve their results and errors too.



::::: details Further reading and practice

<span class="notes-section-label">**Compare adapting with decorating**</span>

An Adapter translates an interface. A Decorator surrounds an existing interface while preserving the behavior it promises.

```mermaid
flowchart TD
    subgraph Adapt["Adapter: translate the boundary"]
        Caller["Application reader"] --> Adapter["Adapter maps methods, fields and errors"]
        Adapter --> Legacy["Legacy provider interface"]
    end
    subgraph Decorate["Decorator: add behavior around the boundary"]
        Consumer["Application reader"] --> Wrapper["Same reader contract plus observation"]
        Wrapper --> Reader["Original reader implementation"]
    end
```


:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Apply the structural family**</span>

Refer to the [overview of structural patterns](#structural-—-how-do-we-connect-the-parts) for the full list. The examples below focus on interface compatibility, observation and wrapper order.

These roles can overlap in a concrete object. Explain the intent: a Facade simplifies a subsystem, while an Adapter makes a particular interface fit. A cache often resembles a Proxy, but adding caching without tenant keys, invalidation and bounds breaks the reader contract. A JavaScript `Proxy` object is a language mechanism, not automatically a sound implementation of the design pattern.

<span class="notes-section-label">**Worked example — translation, then observation**</span>

The legacy provider has `findProduct({ sku })` and returns either null or `{ sku, title, cents }`. The application read contract is `get(id)` → promise of `{ id, name, unitPriceCents }` or null. This fixture concerns public products; **it must not replace an owner-filtered repository without preserving that authorization contract**.

```js
// file: reader-wrappers.mjs
const validId = id => typeof id === 'string' && /^[a-z0-9-]{1,64}$/.test(id);
export function adaptLegacyReader(legacy) {
  if (typeof legacy?.findProduct !== 'function') throw new TypeError('Legacy reader required');
  return Object.freeze({
    async get(id) {
      if (!validId(id)) throw new TypeError('Invalid id');
      const row = await legacy.findProduct({ sku: id });
      if (row === null) return null;
      if (!row || row.sku !== id || typeof row.title !== 'string' ||
          row.title.length < 1 || row.title.length > 80 ||
          !Number.isSafeInteger(row.cents) || row.cents < 1 || row.cents > 1_000_000) {
        throw new TypeError('Invalid legacy product');
      }
      return { id: row.sku, name: row.title, unitPriceCents: row.cents };
    }
  });
}
export function withReadMetrics(reader) {
  if (typeof reader?.get !== 'function') throw new TypeError('Reader required');
  let active = 0, hits = 0, misses = 0, failures = 0;
  return Object.freeze({
    async get(id) {
      active++;
      try {
        const value = await reader.get(id);
        value === null ? misses++ : hits++;
        return value;
      } catch (error) {
        failures++;
        throw error;
      } finally { active--; }
    },
    metrics() { return { active, hits, misses, failures }; }
  });
}
```

`adaptLegacyReader` keeps the legacy method's receiver by calling it through `legacy`; it does not detach `findProduct` and lose `this`. It rejects an unexpected provider representation and projects away extra fields. A backend failure remains the original rejection rather than becoming a false “not found.” If your application needs normalized domain errors, add a documented mapping at the adapter boundary and test it explicitly.

`withReadMetrics` preserves the async `get` result, null and original rejection. `finally` decrements active work on either outcome. It stores only fixed counters, not IDs, credentials or product data. Counts are local observations, not durable business receipts; very long-lived counters eventually need a suitable metrics implementation. It does not infer success from the moment a promise is created.

The wrapper promises only the read interface plus metrics. **It does not own or forward a pool's close method.** Keep the original resource owner for disposal. If callers require streams, cancellation, transactions or additional methods, this narrow wrapper is insufficient until those contracts are deliberately supported. It also creates a different object identity; equality/private fields/prototype behavior are not magically transparent.

<span class="notes-section-label">**Composition order changes meaning**</span>

`withReadMetrics(adaptLegacyReader(legacy))` counts mapping failures as reader failures. Metrics placed only around the raw legacy call would count successful transport before a later mapping failure. Retry inside a wrapper can count one user operation versus several attempts depending on placement. Neither retry nor caching belongs in a “transparent” wrapper unless the operation's correctness and observability contracts permit it.

This is ordinary object/function composition. The [NestJS interceptor](./16-framework-applications.md#t16-q11) is a framework-specific interception mechanism; TypeScript `@decorator` syntax is a separate language/compiler feature. Do not copy syntax from one and assume the other has the same lifecycle or metadata behavior.

::::

<span class="notes-section-label">**Common mistakes**</span>

Converting every dependency failure to null hides outages. Spreading a class instance into a wrapper can lose prototype methods, private state and receiver binding. Broadly catching errors can replace their identity/cause. A read cache shared across users can expose data even though it has the correct method name. A wrapper that starts unreturned async work can report completion too soon.

<span class="notes-section-label">**Further comparisons**</span>

1. <span class="notes-section-label">**Why is mapping `{ sku, title }` an Adapter?**</span> Its purpose is compatibility with the application's different interface/representation.
2. <span class="notes-section-label">**Is adding `metrics()` incompatible with decoration?**</span> Extra capabilities are possible, but consumers relying on `get` must retain that contract. Do not promise full object transparency.
3. <span class="notes-section-label">**Should metrics failure replace a successful write?**</span> Decide the observation policy explicitly. These local counters have no external exporter; a real exporter needs its own bounded failure policy and must not accidentally reclassify a committed write.

::: tip Key takeaway
Adapter changes how a capability fits; Decorator changes what happens around it. Both require behavioral contract tests.
:::

<span class="notes-section-label">**Practice**</span>

Wrap the factory reader and the legacy adapter with the same metrics decorator. Acceptance: shared read-contract tests pass; missing differs from rejection; the exact thrown error survives; concurrent held reads appear active until settlement; returned metrics cannot mutate internal counts. Demonstrate a mismatched legacy SKU and explain which wrapper layer records the failure. Retain resource ownership outside the wrapper.

<span class="notes-section-label">**Official references**</span>

[Node assertions for contract checks](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html), [promise completion mechanics](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises), [ECMAScript function calls and receiver semantics](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html#sec-function-calls). The [existing Decorator lesson](../../senior_growth/Coding_principles_patterns_conventions/What_do_you_know_about_Decorator_design_pattern_Where_in_React.js_it%27s_used.md) supplies a frontend comparison.

:::::

---


<!-- tech-check: t18-q04; level: 2 -->

## Strategy

*Study depth: Intermediate*

Level Up: L2 — Software Engineer\
Tech Check level: ⭐⭐

Source mapping: [R063](./requirements.md#r063), [R164](./requirements.md#r164).



<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A shop can calculate delivery prices in several ways. **Strategy lets you swap the rule used for the same task.** In JavaScript, the strategy can be a function passed to another function.

</div>

<span class="notes-section-label">**Everyday example**</span>

```js
const standardDelivery = subtotal => subtotal >= 10000 ? 0 : 500;
const expressDelivery = _subtotal => 1200;
function deliveryPrice(subtotal, pricingRule) {
  return pricingRule(subtotal);
}
console.log(deliveryPrice(4000, standardDelivery)); // 500
console.log(deliveryPrice(4000, expressDelivery)); // 1200
```

All amounts are integer cents. `deliveryPrice()` does not choose the rule: its caller supplies one. Both strategies accept the same input and return a delivery price. Use this when rules need to change independently. For two tiny fixed cases, an `if` may be enough.

## Observer {#observer}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Observer notifies interested listeners when something happens.** Think of subscribing to a shop's order updates. The shop announces a change; registered listeners react. The shop does not need to name each listener in its order logic.

</div>

```js
import { EventEmitter } from 'node:events';
const orders = new EventEmitter();
function showConfirmation(orderId) {
  console.log(`Order ${orderId} confirmed`);
}
orders.on('paid', showConfirmation);
orders.emit('paid', 42); // Order 42 confirmed
orders.off('paid', showConfirmation);
orders.emit('paid', 43); // No output: the listener was removed
```

`on()` subscribes, `emit()` announces an event, and `off()` removes the subscription. Node.js calls these listeners synchronously. Removing listeners when they are no longer needed avoids unwanted calls and retained memory. This example does not save events for later delivery; listener failures need explicit handling.

[Command](./patterns/behavioral-workflows.md#t18-q16) is a different idea: it represents an action that can be triggered later. Strategy chooses a rule; Observer announces an event; Command represents an operation.



::::: details Further reading and practice

<span class="notes-section-label">**Picture Strategy**</span>

The caller uses the selected algorithm through one agreed input and result contract.

```mermaid
flowchart TD
    Setup["Selection boundary chooses a pricing rule"] --> Selected["Selected strategy function"]
    Caller["Quote operation"] -->|compatible input| Selected
    Selected -->|agreed result| Caller
```


<span class="notes-section-label">**Picture Observer**</span>

A publisher notifies listeners without naming them in its business logic. Each subscription and listener failure still needs an owner.

```mermaid
flowchart TD
    Publisher["Publisher emits a local event"] --> Emitter["Registered subscriptions"]
    Emitter --> A["Listener A"]
    Emitter --> B["Listener B"]
    Emitter --> C["Listener C"]
```


<span class="notes-section-label">**Picture Command**</span>

The trigger and the operation are separate. The command still performs checks and reports a result or failure.

```mermaid
flowchart TD
    Trigger["HTTP handler, CLI or job trigger"] --> Command["Command: represent the requested operation"]
    Command --> Checks["Validate input and check permission"]
    Checks --> Action["Perform the operation"]
    Action --> Outcome["Owned result or failure"]
```


:::: details Deeper explanation and additional examples

<span class="notes-section-label">**Apply the behavioral family**</span>

Refer to the [overview of behavioral patterns](#behavioral-—-how-do-we-organize-behavior-and-communication) for the full list. The examples below focus on interchangeable algorithms, subscription lifetimes and operation outcomes.

Use the family names to describe the problem you are solving. The following examples develop Strategy, Observer and Command, with a State comparison; the overview links cover the remaining patterns.

<span class="notes-section-label">**Worked Strategy — replace rules, preserve the quote boundary**</span>

Shipping uses integer cents in one illustrative currency. Save `shipping-rules.mjs`:

```js
// file: shipping-rules.mjs
export const standardShipping = subtotal => subtotal >= 10_000 ? 0 : 500;
export const expressShipping = _subtotal => 1200;
export function quoteShipping(subtotal, rule) {
  if (!Number.isSafeInteger(subtotal) || subtotal < 0 || subtotal > 1_000_000) {
    throw new RangeError('Invalid subtotal');
  }
  if (typeof rule !== 'function') throw new TypeError('Shipping rule required');
  const fee = rule(subtotal);
  if (!Number.isSafeInteger(fee) || fee < 0 || fee > 1_000_000) {
    throw new RangeError('Invalid shipping fee');
  }
  return { subtotalCents: subtotal, shippingCents: fee, totalCents: subtotal + fee };
}
```

`quoteShipping` is the context; injected functions are the strategies. The contract is synchronous and side-effect free by design. All rules accept the same validated subtotal and must return bounded integer cents. Passing an async function returns a promise, which fails the output check; it does not turn the context asynchronous. A throwing rule propagates its original error. The caller still selects a rule through an explicit allowed option, switch or map. This synchronous boundary does not own promises returned by invalid async rules; a rejecting async rule can additionally create an unobserved rejection. Use a separately awaited context for I/O algorithms instead of treating numeric validation as async lifecycle management.

A pickup rule `() => 0` needs no context change. However, if tax/currency/customer information becomes necessary, evolve the shared contract deliberately. A payment provider is not interchangeable merely because it has `pay()`: timeout, cancellation, idempotency, refund and error semantics also matter. Do not silently switch payment providers after an uncertain write.

<span class="notes-section-label">**Worked Observer — scope local notification and disposal**</span>

The existing [events chapter](./06-events-and-event-loop.md#t06-q01) owns full EventEmitter mechanics. This small executable shows the design boundary:

```js
// file: observer-lifetime.mjs
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
const events = new EventEmitter();
const seen = [];
function subscribe(onViewed) {
  if (typeof onViewed !== 'function') throw new TypeError('Listener required');
  const deliver = id => onViewed(id); // unique registration owner
  events.on('viewed', deliver);
  return () => { events.off('viewed', deliver); };
}
const callback = id => { seen.push(id); };
const stopFirst = subscribe(callback);
const stopSecond = subscribe(callback);
events.emit('viewed', 'p1');
assert.deepEqual(seen, ['p1', 'p1']);
stopFirst(); stopFirst();
events.emit('viewed', 'p2');
assert.deepEqual(seen, ['p1', 'p1', 'p2']);
stopSecond();
assert.equal(events.listenerCount('viewed'), 0);
```

Each subscription owns a unique function, even when callers reuse a callback. Its disposer removes only that registration and is idempotent. The listener policy here is synchronous callbacks only; this API does not await or manage promises returned by async listeners. Node invokes EventEmitter listeners synchronously in registration order; a synchronous throw interrupts that emit and propagates to its caller. Reuse the event chapter for rejection/error policies rather than assume notification is isolated or durable.

If a catalog write commits and a later local notification throws, the commit still happened. An HTTP 500 at that point is not proof the write failed. Use durable outcome/idempotency and an outbox when the business requirement needs reliable cross-process publication; those belong to the retained architecture/messaging scope. A local emitter supplies neither persistence nor broker acknowledgments/backpressure. Avoid leaking a listener on every request, and do not disable warnings instead of fixing ownership.

<span class="notes-section-label">**Worked Command and State — separate the request from its execution**</span>

A command can be ordinary validated data:

```js
// Illustrative data, not a complete dispatcher or authorization implementation.
const rename = Object.freeze({
  type: 'RenameProduct', productId: 'p1', name: 'Revised title', expectedVersion: 3
});
```

An invoker accepts that request; a handler supplies the trusted actor separately and calls the existing service's version-checked update. Validate an allowlisted command type and fields. The command is a request for authority, not a grant of it. A command object containing a function closure cannot simply be serialized into a durable queue; define the data schema, compatibility, deduplication and trusted execution owner.

A retry with version 3 after a successful update to 4 can produce a conflict. It does not necessarily tell the caller whether an earlier uncertain attempt committed. Idempotency keys and durable receipts solve a different problem from optimistic concurrency. An “undo” command may itself fail or conflict; it is not transaction rollback or guaranteed compensation of a payment. The [bounded text-history example](../../senior_growth/Coding_principles_patterns_conventions/What_design_patterns_do_you_use_on_daily_basis_in_JS%2C_why_are_they_useful.md#bounded-undo-and-redo-for-owned-text) deliberately limits restoration to owned local strings.

For State, imagine `Draft` allows rename/publish while `Published` requires a different edit/review policy. Behavior follows current state and permitted transitions; Strategy instead chooses among algorithms for the same operation. Start with a small transition table and explicit guards. State classes become useful when state-specific behavior grows, not merely because a record has a `status` field. Concurrency/authorization still belong in the authoritative service/store operation.

::::

<span class="notes-section-label">**Common mistakes and debugging**</span>

If two strategies disagree on cents versus units, the interface is broken despite both returning numbers. If work finishes after its caller has returned, inspect missing returned/awaited promises. If memory grows, inspect listener ownership and retained command/history data before increasing limits. If a repeated command duplicates an effect, inspect its durable operation contract rather than add an in-memory singleton flag.

<span class="notes-section-label">**Further comparisons**</span>

1. <span class="notes-section-label">**Are Observer and broker pub/sub equivalent?**</span> They share notification ideas; topology, durability, acknowledgment and failure semantics differ. State the actual implementation's guarantees.
2. <span class="notes-section-label">**Can one request use several patterns?**</span> Yes: a controller invokes a command handler that uses an injected strategy and an adapted reader. Keep each boundary justified; avoid abstractions with no actual variation.
3. <span class="notes-section-label">**Does a chain guarantee the next handler runs?**</span> No. A handler may respond, reject or deliberately stop. Middleware must have explicit continuation/error behavior.

::: tip Key takeaway
Interchangeable behavior needs a common contract; notification needs ownership; an operation request needs an authoritative execution and outcome policy.
:::

<span class="notes-section-label">**Practice**</span>

Add pickup shipping and test threshold, negative, oversized, throwing and invalid-output rules. Demonstrate synchronous listener failure and stop every registration. Represent a rename request, execute it through the real service, then demonstrate a stale version and explain an uncertain-response retry. Acceptance: preserve the shared quote contract, distinguish notification from durability, and explain why local history cannot undo an external effect.

<span class="notes-section-label">**Official references**</span>

[Node 24 event delivery and listener lifetime](https://nodejs.org/download/release/v24.18.0/docs/api/events.html), [promise return/settlement](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises), [Node 24 assertions](https://nodejs.org/download/release/v24.18.0/docs/api/assert.html). See also the existing [async-iteration explanation](./05-asynchronous-programming.md) and [framework lifecycle](./16-framework-applications.md#t16-q08).

:::::


## Revision and practice evidence

Use these optional recall exercises after reading the lessons. Explain the reason, not just the term; then expand **Show answer** to check. Diagram questions link back to the visual so you can trace its parts and arrows.

<!-- revision-covers: t18-q01 -->

<span class="notes-section-label">**1. Choose — A two-case switch is easy to understand, but someone proposes a large pattern hierarchy. Which changing responsibility and preserved contract would justify the added structure?**</span>

::: details Show answer

**Choose a pattern for an independently changing responsibility.** Creational patterns organize creation, structural patterns connect parts, behavioral patterns organize actions and communication.

[Revisit the explanation and examples](#t18-q01).

:::


---

<!-- revision-covers: t18-q02 -->

<span class="notes-section-label">**2. Compare — How do a factory, builder and singleton answer different creation questions? Who should own an injected shared pool, and what does another process share automatically?**</span>

::: details Show answer

**Factories construct, builders assemble, singletons share within a defined scope.** Decide state lifetime and resource ownership; a singleton is not shared across processes.

[Revisit the explanation and examples](#t18-q02).

:::


---

<!-- revision-covers: t18-q03 -->

<span class="notes-section-label">**3. Compare and explain diagram — Use the [Adapter/Decorator diagram](#t18-q03). A legacy reader changes field names, while another wrapper records metrics: which role fits each, and what behavior must remain stable?**</span>

::: details Show answer

**An Adapter translates an interface; a Decorator adds behavior while preserving its contract.** Results, errors, effects and cleanup matter as much as method names.

[Revisit the explanation and examples](#t18-q03).

:::


---

<!-- revision-covers: t18-q04 -->

<span class="notes-section-label">**4. Compare — Shipping rules need interchangeable algorithms, optional listeners need notifications, and a UI button triggers a stored operation. Where do Strategy, Observer and Command fit, and what guarantees do their names not provide?**</span>

::: details Show answer

**Strategy chooses an algorithm; Observer notifies listeners; Command represents an operation.** None automatically supplies durable delivery, safe retries or undo.

[Revisit the explanation and examples](#t18-q04).

:::


| Design question | Evidence to retain |
|---|---|
| Why this pattern? | A concrete change, simpler alternative and accepted trade-off |
| What is preserved? | Shared success/missing/error/mutation contract tests |
| Who owns state and resources? | Isolation, subscription disposal and cleanup failure cases |
| What crosses a process boundary? | Explicit persistence/delivery/identity assumptions; no local-memory guarantees invented |

- [ ] Explain all three families and compare simple factory/Factory Method, Adapter/Decorator, Strategy/State.
- [ ] Run and extend the creation example, including a nested alias failure and repair.
- [ ] Integrate the Adapter/Decorator with a real application reader and preserve its authorization/error contract.
- [ ] Add and contract-test a new shipping rule; demonstrate listener failure and cleanup.
- [ ] Execute a versioned command through the catalog and explain retry versus undo versus compensation.

These checkboxes track **your practice**, not whether learning material exists. A written answer or author-run fixture does not complete them.

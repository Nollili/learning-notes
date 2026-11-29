---
outline: [2, 3]
---

# Core JavaScript

This page has two parts: the three official Tech Check topics, followed by an everyday JavaScript refresher. The refresher helps you remember how to write small functions before adding Node.js APIs or frameworks.

<span class="notes-section-label">**Find your starting point**</span>

| Part | What it covers |
| --- | --- |
| Official Tech Check: 1 of 3 | [Object references and copying](#t26-q01) |
| Official Tech Check: 2 of 3 | [Function calls and `this`](#t26-q02) |
| Official Tech Check: 3 of 3 | [Closures and shared state](#t26-q03) |
| Supporting refresher | [Values](#refresher-values), [loops](#refresher-loops), [functions](#refresher-functions), [arrays](#refresher-arrays), [objects](#refresher-objects), [strings and numbers](#refresher-strings), [Map and Set](#refresher-collections), [errors and async](#refresher-async) |
| Recall and practice | [Revision with expandable answers](#revision), [Codewars katas](#codewars-practice) |

**Only the three topics marked “Official Tech Check” are the listed Core JavaScript requirements.** The supporting sections are extra explanations, not additional Tech Check questions. If everyday syntax feels rusty, start at the [supporting refresher](#refresher-values), then return to the three official topics.

---

<!-- tech-check: t26-q01; level: 1 -->

## How do object references affect assignment and copying?

*Study depth: Foundational*

Level Up: L1 — Junior\
Tech Check level: ⭐

Source mapping: [R148](./requirements.md#r148).

<span class="notes-section-label">**Official Tech Check — 1 of 3**</span>


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Assigning an object to another variable does not copy it.** Both variables point to the same object, so a change through one variable is visible through the other.

Object spread, such as `{ ...original }`, creates a new outer object. It copies the object's own enumerable properties: roughly, the properties included when JavaScript lists that object's own values. **Nested objects are still shared** unless you copy them too.

</div>

<span class="notes-section-label">**Picture the references**</span>

Arrows mean “points to”. Spreading creates a second outer object, but both objects still reach the same nested settings.

```mermaid
flowchart TD
    A["original"] --> O1["Outer object A"]
    B["copy = spread original"] --> O2["Outer object B"]
    O1 -->|settings| S["One shared object: retries = 2"]
    O2 -->|settings| S
    C["copy.settings.retries = 4"] --> S
```


:::: details Deeper explanation and additional examples

```js
const original = { settings: { retries: 2 } };
const copy = { ...original };
copy.settings.retries = 4;
console.log(original === copy, original.settings.retries);
```

The output is `false 4`. The outer objects have different identities and both `settings` properties point to the same object. To update that branch independently, copy it too: `{ ...original, settings: { ...original.settings } }`.

::::

---

<!-- tech-check: t26-q02; level: 1 -->

## What determines the value of this in a function?

*Study depth: Foundational*

Level Up: L1 — Junior\
Tech Check level: ⭐

Source mapping: [R149](./requirements.md#r149).

<span class="notes-section-label">**Official Tech Check — 2 of 3**</span>


<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

For an ordinary method call such as `counter.read()`, **`this` is the object before the dot**: here, `counter`. If you store the method in another variable and call it on its own, it loses that connection. Use `bind()` or a wrapper function when you need to preserve it.

**An arrow function uses `this` from the surrounding code**, rather than choosing it from the way the arrow is called.

</div>

<span class="notes-section-label">**Follow the call**</span>

Read each branch as a separate way of calling the function. The detached-call result below assumes an ES module.

```mermaid
flowchart TD
    C{"How is read called?"}
    C -->|counter.read| M["Ordinary method: this is counter"]
    C -->|detached ordinary function| D["Plain call in ESM: this is undefined"]
    C -->|bound with bind| B["this is the bound object"]
    C -->|arrow function| A["this comes from the surrounding scope"]
```


:::: details Deeper explanation and additional examples

```js
const counter = {
  value: 3,
  read() { return this.value; }
};
const read = counter.read.bind(counter);
console.log(read());
```

Save as an ES module. The bound call prints `3`. Calling a detached `counter.read` without binding it gives the method `undefined` as its receiver in this module, and reading `this.value` throws. Use a bound callback or a wrapper such as `() => counter.read()` when passing the method to another API.

::::

---

<!-- tech-check: t26-q03; level: 1 -->

## What does a closure capture, and when do two closures share state?

*Study depth: Foundational*

Level Up: L1 — Junior\
Tech Check level: ⭐

Source mapping: [R150](./requirements.md#r150).

<span class="notes-section-label">**Official Tech Check — 3 of 3**</span>



<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A closure is a function that can still access variables from the place where it was created, even after the outer function has finished. **It remembers access to the variables, not just a copy of their values.**

Functions created during the same outer call can share a variable. **Each new call to the outer function creates separate local variables.** For example, two calls to `makeCounter()` can create two independent counters.

</div>

<span class="notes-section-label">**Picture the captured variables**</span>

The two functions from one call share one count. A second call creates a different count.

```mermaid
flowchart TD
    A["First makeCounter call"] --> I1["first.increment"]
    A --> R1["first.read"]
    I1 --> C1["First count: 0 becomes 1"]
    R1 --> C1
    B["Second makeCounter call"] --> R2["second.read"]
    R2 --> C2["Second count: still 0"]
```


:::: details Deeper explanation and additional examples

```js
function makeCounter() {
  let count = 0;
  return {
    increment: () => ++count,
    read: () => count
  };
}

const first = makeCounter();
const second = makeCounter();
first.increment();
console.log(first.read(), second.read());
```

The output is `1 0`. Both functions returned by the first call see the same `count` binding, so `read` sees the increment. The second call creates a separate binding. A callback that closes over a large object can keep it reachable while the callback is registered, so release subscriptions when their work ends.

::::

---

## Supporting refresher: values and comparisons {#refresher-values}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Use `===` when you want equality without type conversion.** The number `3` and the string `"3"` are different values. A condition such as `if (value)` instead asks whether the value counts as true.

**Use `??` when only `null` and `undefined` mean “missing”.** Use `||` when every falsy value should trigger the fallback, including `0`, `false` and `""`.

</div>

`undefined` often means a value was not supplied, a property was not found, or a function returned nothing. `null` is commonly used to explicitly represent “no value”. They are distinct values; their meaning in your data depends on the contract you choose.

::: details Examples and easily confused values

```js
console.log(3 === "3");          // false
console.log(0 || 10, 0 ?? 10);   // 10 0
console.log(Boolean([]));       // true
console.log(Boolean("false"));  // true
```

The usual falsy values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`. An empty array and an empty object are truthy. A nonempty string is truthy even when its text says `"false"` or `"0"`.

`===` compares objects by identity, not by checking their properties. Two separately created arrays are different objects: `[] === []` is false. This connects to [object references](#t26-q01).

`NaN` represents an invalid numeric result. Even `NaN === NaN` is false; use `Number.isNaN(value)` to check for it.

:::

---

## Supporting refresher: conditions and loops {#refresher-loops}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Use a loop when you need to repeat a step.** `for...of` gives you each value in an iterable such as an array or string. A counter-based `for` loop is useful when the position matters.

`continue` skips the rest of the current iteration. `break` leaves the loop. **`return` leaves the whole function**, even when it appears inside a loop.

</div>

A common pattern is an accumulator: create a result before the loop, then update it as you visit each item. The result might be a count, a total, an array or an object.

```mermaid
flowchart TD
    A["Start with total = 0"] --> B{"Another duration?"}
    B -->|No| F["Return total"]
    B -->|Yes| C{"Duration is negative?"}
    C -->|Yes| B
    C -->|No| D["Add duration to total"]
    D --> B
```

::: details Follow the accumulator through a loop

```js
function totalMinutes(durations) {
  let total = 0;
  for (const minutes of durations) {
    if (minutes < 0) continue;
    total += minutes;
  }
  return total;
}
console.log(totalMinutes([12, -1, 8])); // 20
```

The first value changes the total to `12`. The negative value is skipped. The last value changes the total to `20`. **The return belongs after the loop** because we need to visit every value. With an empty array, the loop body never runs and the function returns `0`.

A counter loop over an array usually uses `i < items.length`. The last valid index is `items.length - 1`; `i <= items.length` also visits an index beyond the array.

Use `for...of` for array values. `for...in` visits enumerable property names, including inherited ones, so it is usually the wrong choice for this job.

:::

---

## Supporting refresher: functions, scope and callbacks {#refresher-functions}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

A parameter is a name in a function definition; an argument is the value supplied in a call. **`return` sends a value back to the caller.** `console.log()` displays a value; it does not make that value the function's result.

A callback is a function passed to other code so that code can call it. **A callback's return goes to the code that called that callback.** It does not automatically return from your outer function.

</div>

Use `const` when the variable will keep the same assigned value, and `let` when you need to reassign it. Both are block scoped: a declaration inside `{ ... }` belongs to that block. `const` prevents reassignment; it does not freeze an object or array. A function can also read names from surrounding scopes, which leads to [closures](#t26-q03).

::: details Missing returns and callback calls

```js
const label = (name) => `Topic: ${name}`;
const missing = (name) => { `Topic: ${name}`; };
const makeRecord = (name) => ({ name });

console.log(label("Modules"));    // Topic: Modules
console.log(missing("Modules"));  // undefined
console.log(makeRecord("Modules").name); // Modules

function applyToTopic(topic, transform) {
  return transform(topic);
}
console.log(applyToTopic(" modules ", (text) => text.trim())); // modules
```

An arrow with an expression body returns that expression. An arrow with a block body needs an explicit `return`. Parentheses around `({ name })` tell JavaScript that this is an object expression, rather than the start of a block.

In the last call, `transform` refers to the supplied callback. The callback returns its trimmed text to `applyToTopic`; `applyToTopic` then returns that result to its own caller. Leaving out either needed return breaks that chain.

A callback does not necessarily run later: array `map()` calls its callback synchronously. Timing depends on the API receiving the callback.

:::

---

## Supporting refresher: choosing an array operation {#refresher-arrays}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Choose the operation by the result you need.** `map` transforms values; `filter` keeps matches; `find` gets the first match; `some` and `every` answer yes/no questions. A loop is a good choice when the steps are easier to read explicitly.

**A new array can still contain shared objects.** Creating a new container does not guarantee independent copies of its items.

</div>

| Needed result | Operation | If the array is empty |
| --- | --- | --- |
| One transformed result per item | `map(callback)` | `[]` |
| All matching items | `filter(predicate)` | `[]` |
| First matching item | `find(predicate)` | `undefined` |
| Whether at least one item matches | `some(predicate)` | `false` |
| Whether all items match | `every(predicate)` | `true` |
| One accumulated result | `reduce(callback, initialValue)` | The initial value |
| Perform an action for each item | `forEach(callback)` | Returns `undefined`, as usual |

A predicate is a function whose result is treated as true or false to decide whether an item matches. An empty array makes `every` return true because there is no failing item; add a length check if your rule also requires at least one item.

::: details Transform, select and accumulate

```js
const topics = [
  { name: "Modules", done: true },
  { name: "Streams", done: false }
];
const names = topics.map((topic) => topic.name);
const remaining = topics.filter((topic) => !topic.done);
const next = topics.find((topic) => !topic.done);

console.log(names.join(", "));        // Modules, Streams
console.log(remaining.length);        // 1
console.log(next?.name ?? "All done"); // Streams
console.log([12, 8].reduce((total, n) => total + n, 0)); // 20
```

`next?.name` reads the property only if `next` is not null or undefined. Otherwise it produces undefined, and `??` supplies the fallback. `remaining[0]` and `topics[1]` still refer to the same object.

With `reduce`, the callback returns the accumulator for the next step. Supplying an initial value makes the empty-array result explicit. A loop can often express the same calculation more clearly.

:::

::: details Sorting, mutation and common mistakes

```js
const scores = [8, 30, 4];
const ordered = [...scores].sort((a, b) => a - b);
console.log(scores.join(","));  // 8,30,4
console.log(ordered.join(",")); // 4,8,30
```

`sort()` changes its array. Copying first preserves the original order. Without a comparator, sorting compares string forms, so numeric values may appear in an unexpected order. A numeric comparator returns a negative number when `a` should come before `b`, zero when they compare equal, and a positive number when `a` should come after `b`.

`push`, `pop`, `splice`, `reverse` and `sort` mutate the array. `map`, `filter`, `slice` and spread create a new array. Compare `slice` (copy a range) with `splice` (remove or insert in place).

Returning from `forEach` only finishes that callback call. It cannot break the iteration, and `forEach` itself returns undefined. Use a loop for early exit, or `find`/`some` for a search.

:::

---

## Supporting refresher: working with objects {#refresher-objects}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Use dot notation for a known property name and brackets for a name stored in a variable.** Destructuring takes selected properties into variables. Spread copies properties into another object; later properties overwrite earlier ones with the same key.

</div>

::: details Property access, destructuring and object entries

```js
const topic = { name: "Streams", minutes: 20 };
const key = "minutes";
console.log(topic[key]); // 20

const { name: title, level = "intro" } = topic;
console.log(title, level); // Streams intro

const updated = { ...topic, minutes: 25 };
console.log(topic.minutes, updated.minutes); // 20 25

for (const [property, value] of Object.entries(topic)) {
  console.log(`${property}: ${value}`);
}
// name: Streams
// minutes: 20
```

`topic.key` would look for a property literally named `key`. `topic[key]` reads the variable, then looks for `minutes`. A computed key also works when creating an object: `{ [key]: 25 }` creates a `minutes` property.

`name: title` gives the local variable a new name; it does not rename the property on `topic`. Destructuring defaults apply to missing or undefined values, **not to null**. The copied `minutes` is independent here because it is a number; nested objects require the care described in [the official copying topic](#t26-q01).

`Object.keys` returns own enumerable string keys; `Object.values` returns their values; `Object.entries` returns key/value pairs. These are useful when you need to loop over a record's fields.

:::

---

## Supporting refresher: strings and numbers {#refresher-strings}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Strings are immutable: string methods return a result instead of editing the original text.** `trim` removes outer whitespace, `split` makes an array of pieces, and array `join` combines pieces into a string.

**Convert input deliberately, then validate it.** `Number(text)` attempts a full numeric conversion. `Number.isFinite(value)` checks that a value is a finite number.

</div>

::: details Text transformation and numeric conversion

```js
const raw = "  modules,streams  ";
const labels = raw.trim().split(",");
console.log(labels.join(" / ")); // modules / streams
console.log(raw.startsWith(" ")); // true: raw was not changed

console.log(Number("12"));       // 12
console.log(Number("12min"));    // NaN
console.log(parseInt("12min", 10)); // 12
console.log(Number.isFinite(Number("12"))); // true
console.log("3" + 2, Number("3") + 2); // 32 5
```

`parseInt(text, 10)` reads an integer prefix in base ten. That can be useful, but it does not prove the whole input is a valid number. `Number("")` and `Number("   ")` produce `0`; if blank input is invalid, check for it before conversion. If a quantity must be an integer, also use `Number.isInteger` and check its allowed range.

The `+` operator can concatenate strings. Convert string input before numeric addition. `text.includes(part)` checks whether a substring is present; `text.toLowerCase()` returns a lowercase version for comparisons where case should not matter.

:::

---

## Supporting refresher: arrays, objects, Map and Set {#refresher-collections}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Choose a collection by what you need to look up.** An array holds a sequence, an object holds named fields, a `Map` holds key/value entries, and a `Set` holds unique values.

</div>

| Need | Usual starting point |
| --- | --- |
| Keep items in order and transform or filter them | Array |
| Describe one thing with known fields | Object |
| Look up values by keys added during the program | `Map` |
| Record membership or remove duplicate primitive values | `Set` |

::: details Lookup and uniqueness

```js
const tags = ["node", "testing", "node"];
const uniqueTags = [...new Set(tags)];
console.log(uniqueTags.join(", ")); // node, testing

const minutesByTopic = new Map([["Modules", 15]]);
minutesByTopic.set("Streams", 20);
console.log(minutesByTopic.get("Streams")); // 20
console.log(minutesByTopic.has("Errors"));  // false
```

A Map can use objects as keys as well as primitive values. Plain object property keys are strings or symbols. Use `has` to distinguish a missing Map key from a key explicitly storing undefined.

A Set checks object values by identity: two separately created `{ name: "Node" }` objects remain two entries. Removing duplicate objects by one field needs an explicit rule for which field identifies a duplicate.

:::

---

## Supporting refresher: errors and asynchronous results {#refresher-async}

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Throw an error when the function cannot produce its promised result.** `try...catch` lets the caller handle a thrown error. An async function always returns a promise: it fulfills with a returned value or rejects when an error escapes.

**`await` pauses the current async function until the promise settles.** It does not pause the whole Node.js process. An awaited rejection acts like a throw at that point, so a surrounding `try...catch` can handle it.

</div>

```mermaid
flowchart TD
    A["Caller awaits result"] --> B["Async function runs"]
    B --> C{"Can it produce the result?"}
    C -->|Yes: return value| D["Promise fulfills"]
    C -->|No: throw error| E["Promise rejects"]
    D --> F["Caller continues with value"]
    E --> G["Caller's surrounding catch handles error"]
```

::: details Return, throw and await in a small example

```js
async function readTitle(record) {
  if (!record.title) throw new Error("A title is required");
  return record.title.trim();
}

async function showTitle() {
  try {
    const title = await readTitle({ title: " Modules " });
    console.log(title); // Modules
    await readTitle({});
  } catch (error) {
    console.log(error.message); // A title is required
  }
}

showTitle();
```

Without `await`, calling `readTitle(...)` gives the caller a promise, not the final title string. A `try...catch` around an unawaited promise does not catch its later rejection. Await it inside the try block or attach a rejection handler.

`array.map(asyncCallback)` produces an array of promises, not completed values. `await Promise.all(promises)` collects fulfilled results and rejects if any input rejects. `forEach` does not wait for promises returned by async callbacks. Use `for...of` with `await` when each step must finish before the next begins.

For the scheduling details, continue with [Asynchronous programming](./05-asynchronous-programming.md).

:::

---

## Revision

Try each question without opening its answer. Explain the reason, not just the term; then expand **Show answer** to check. Diagram questions link back to the visual so you can trace its parts and arrows.

<!-- revision-covers: t26-q01 -->

<span class="notes-section-label">**1. Predict and explain diagram — In the [reference diagram](#t26-q01), copy is made with object spread. Why does changing copy.settings.retries also change original.settings.retries, while original === copy is false?**</span>

::: details Show answer

The spread creates a **different outer object**, so the identity comparison is false. Both settings properties still point to the same nested object, so editing retries through either path changes that shared object. Copy the nested branch too when it needs independent ownership.

[Revisit the explanation and examples](#t26-q01).

:::


---

<!-- revision-covers: t26-q02 -->

<span class="notes-section-label">**2. Compare — In an ES module, how do counter.read(), a detached ordinary read(), and an arrow function choose this? What does bind preserve?**</span>

::: details Show answer

The ordinary method call uses counter as its receiver. A detached plain call has undefined as this in an ES module; it has lost the object-before-the-dot connection. A bound function keeps its specified receiver, while an arrow keeps this from the surrounding scope.

[Revisit the explanation and examples](#t26-q02).

:::


---

<!-- revision-covers: t26-q03 -->

<span class="notes-section-label">**3. Predict and explain diagram — Two calls to makeCounter create first and second. After first.increment(), why does first.read() return 1 while second.read() returns 0?**</span>

::: details Show answer

The two functions returned by the first call reach **one shared count binding**, so its reader sees the increment. The second outer call created a separate count binding. Closures preserve access to variables, not a shared global counter or a frozen copy of the initial value.

[Revisit the explanation and examples](#t26-q03).

:::


---

<span class="notes-section-label">**4. Compare — A configured limit is 0. What do limit || 10 and limit ?? 10 return? Why?**</span>

::: details Show answer

`0 || 10` returns `10` because zero is falsy. `0 ?? 10` returns `0` because zero is neither null nor undefined. Use `??` when zero is a valid supplied value.

[Revisit the supporting explanation](#refresher-values).

:::


---

<span class="notes-section-label">**5. Trace — In the loop diagram, why does a negative duration not change total? What would returning inside the loop change?**</span>

::: details Show answer

`continue` skips the addition and moves to the next value. Returning inside the loop would leave the whole function early, before later durations could contribute. An empty input returns the initial total, zero.

[Revisit the supporting explanation](#refresher-loops).

:::


---

<span class="notes-section-label">**6. Debug — An arrow uses braces, logs a result and gives its caller undefined. What is missing? Does returning inside a callback return from its outer function?**</span>

::: details Show answer

A block-bodied arrow needs an explicit `return` to send its result back. Logging only displays it. A callback return goes to whoever called that callback; the outer function needs its own return if it should pass that result on.

[Revisit the supporting explanation](#refresher-functions).

:::


---

<span class="notes-section-label">**7. Choose — You need all unfinished topics, the first unfinished topic, or just whether one exists. Which array methods fit? What if none match?**</span>

::: details Show answer

Use `filter` for all matches (`[]` if none), `find` for the first (`undefined` if none), and `some` for a boolean (`false` if none). Their callbacks express the same condition but their outputs serve different needs.

[Revisit the supporting explanation](#refresher-arrays).

:::


---

<span class="notes-section-label">**8. Compare — Why copy before sort? How do slice and splice differ? Does filter clone the objects it keeps?**</span>

::: details Show answer

`sort` mutates its array; copy first to preserve the original order. `slice` copies a range, while `splice` changes an array in place. `filter` creates a new array but keeps references to the selected objects.

[Revisit the supporting explanation](#refresher-arrays).

:::


---

<span class="notes-section-label">**9. Explain — key contains "minutes". How do topic.key and topic[key] differ? Does a destructuring default replace null?**</span>

::: details Show answer

`topic.key` requests a property literally named key; `topic[key]` uses the value of the variable, minutes. A destructuring default replaces undefined, including a missing property, but leaves null unchanged.

[Revisit the supporting explanation](#refresher-objects).

:::


---

<span class="notes-section-label">**10. Predict — Why can Number("12min") and parseInt("12min", 10) disagree? Why check blank text separately?**</span>

::: details Show answer

Number attempts a full conversion and produces NaN for this text. parseInt accepts the integer prefix and produces 12. Blank or whitespace-only text converts to zero, so reject it first when the contract requires a supplied number.

[Revisit the supporting explanation](#refresher-strings).

:::


---

<span class="notes-section-label">**11. Choose — How would you keep unique string tags, and how would you look up a value by a key added at runtime? Will a Set merge separate objects with equal fields?**</span>

::: details Show answer

A Set fits unique string tags; a Map fits key/value lookup. A Set compares object identity, so separate objects remain separate entries even if their fields match.

[Revisit the supporting explanation](#refresher-collections).

:::


---

<span class="notes-section-label">**12. Trace — What does an async function call return? Where must await go for try...catch to handle a rejection? Does map wait for async callbacks?**</span>

::: details Show answer

The call returns a promise. Await it inside the try block to handle rejection there. map returns an array of the callback results, which are promises for async callbacks; Promise.all can collect their completed values. Awaiting each operation in a for...of loop instead processes them in sequence.

[Revisit the supporting explanation](#refresher-async).

:::


---

## Codewars practice

These are practice choices, not homework requirements. Select **JavaScript** on Codewars. The links go to kata pages, without solutions here.

| When you want to practise | Kata | Level |
| --- | --- | --- |
| Conditions and returning a result | [Even or Odd](https://www.codewars.com/kata/even-or-odd) | 8 kyu |
| Loops, conditions and an accumulator | [Sum of positive](https://www.codewars.com/kata/5715eaedb436cf5606000381/javascript) | 8 kyu |
| Transforming array values | [Beginner — Lost Without a Map](https://www.codewars.com/kata/57f781872e3d8ca2a000007e/javascript) | 8 kyu |
| String operations and repetition | [String repeat](https://www.codewars.com/kata/57a0e5c372292dd76d000d7e/javascript) | 8 kyu |
| Scanning text and counting matches | [Vowel Count](https://www.codewars.com/kata/54ff3102c1bad923760001f3/javascript) | 7 kyu |

Start with whichever 8 kyu topic feels rusty; try Vowel Count when those feel comfortable. **A clear loop is a useful solution.** You do not need a clever one-line expression to show that you understand the steps.

For recall, try writing your first attempt without AI completion. If you get stuck, identify the smallest missing piece—such as looping over values or returning from an arrow—and look up that piece. After checking your result, explain the input, changing state and output in your own words. Trying it again later without notes can show which parts you still need to practise.

These katas practise small synchronous functions. The explanations above cover additional topics, including object identity, `this`, closures and asynchronous errors.

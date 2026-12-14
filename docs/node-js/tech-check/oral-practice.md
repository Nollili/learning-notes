---
title: Node.js oral practice
description: Foundation questions, mock-test follow-ups and brief revision of broader Node.js topics.
outline: [2, 2]
---

# Node.js oral practice

Practise **130 questions**: the original 87 foundation questions, 15 focused mock-test additions and 28 brief broader-topic recaps. The foundation material includes 29 JavaScript questions. Level 1 and Level 2 refer to Tech Check stars, not career levels; mock extensions and broad recaps are not additional official L1–L2 requirements. Use the topic menu to jump between sections.

For code reading, **predict the behavior before opening the answer**. The snippet comes first and may be correct as written. Explain your reasoning aloud, then check the main answer and both short follow-ups. Aim for 60–90 seconds for foundation and focused mock answers. Broader recaps are shorter, roughly 30–45 seconds, with one answered follow-up each.

Examples follow the learning material: Node 24.18.0, Express 5.2.1 and the Nest 11.1.6 companion. JavaScript uses ESM unless a CommonJS filename is shown. Each example is independent; labelled fragments omit application setup. Ten related JavaScript questions broaden the practice beyond the main chart topics.

For the mock, revisit [closures](#question-10), [this and context](#question-15) and [test differences](#question-77), then continue with [runtime and dependency follow-ups](#mock-runtime-and-dependencies), [API choices](#mock-api-and-middleware-choices), [authentication and security](#mock-authentication-and-security) and [databases](#mock-database-choices-and-transactions). The [broader recap](#broader-core-recap) covers the additional ungrouped syllabus.

[Back to Check yourself](./check-yourself.md)

---

<span class="notes-section-label">**Scope flags**</span>

Flags appear directly below question headings, before the answer is revealed. They follow the **Tech Check star column**, not the career-level L1/L2 columns, in the [requirements matrix](./requirements.md).

- **↑ Beyond L1–L2:** the main topic is mapped above Tech Check 2. Keep it as extension practice, especially when it came up in your mock.
- **↑ Mixed scope:** the question combines L1–L2 material with higher-star coverage. Learn the foundation first, then use the extension to demonstrate depth.
- **↑ Extra topic:** the matrix does not explicitly classify it. This is additional preparation, without an invented official level.

Unflagged questions stay in the existing L1–L2 foundation or related practice; absence of a flag is not a guarantee of what the examiner will ask. A topic shared with higher stars still counts as L1–L2 when the matrix includes Tech Check 1 or Tech Check 2.

Flagged questions: [Q71](#question-71), [Q96](#question-96), [Q97](#question-97), [Q98](#question-98), [Q99](#question-99), [Q100](#question-100), [Q101](#question-101), [Q102](#question-102), [Q116](#question-116), [Q118](#question-118), [Q126](#question-126), [Q127](#question-127), [Q128](#question-128), [Q129](#question-129), [Q130](#question-130).

## JavaScript objects {#javascript-objects}

### Question 01 {#question-01}

What does this code print? Explain your reasoning.

Level 1 · Code reading

```js
const first = { settings: { mode: 'study' } };
const second = { ...first };
second.settings.mode = 'exam';
console.log(first === second, first.settings.mode);
```

:::: details Show the answer and follow ups

Expected output: false exam. Both settings properties reach the same object.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Object assignment copies a reference, while object spread creates a new outer object.** It does not recursively copy everything inside that object.

In this example, first and second are different outer objects, but their settings properties refer to the same nested object. Changing second.settings.mode therefore changes the value reached through first.settings as well. The output is false followed by exam.

The const declaration prevents reassignment of a variable; it does not make the referenced object immutable. To change the nested settings independently, I would copy that branch too, using a new settings object inside the new outer object. If I needed a deeper copy, I would first check what kinds of values the data contains rather than assuming every cloning technique supports functions, class instances or cycles.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does Object.freeze protect?**</span>

::: details Show follow-up answer

It prevents extensions and makes own data properties nonwritable and nonconfigurable. It does not recursively freeze nested objects.

:::

<span class="notes-section-label">**When could structuredClone be suitable?**</span>

::: details Show follow-up answer

For supported structured data, including cycles. Functions are unsupported, and custom prototypes and property descriptors are not generally preserved.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling spread a deep copy.

::::

---

### Question 02 {#question-02}

What is logged when this property is inspected and assigned?

Level 1 · Code reading

```js
const item = {};
Object.defineProperty(item, 'score', {
  value: 7, enumerable: true
});
console.log(Object.keys(item).join(','));
try { item.score = 8; }
catch (err) { console.log(err.name); }
console.log(item.score);
```

:::: details Show the answer and follow ups

Output: score, TypeError, 7 on separate lines. The assignment does not change the stored value.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A data property has a value and descriptor flags controlling writing, enumeration and reconfiguration.** When I create a property with defineProperty, omitted flags default to false. Here, value is seven and enumerable is true, so Object.keys includes score. Writable is omitted and therefore false.

Because this example is an ES module and runs in strict mode, assigning eight throws a TypeError. The catch prints that error name, and the final value remains seven. Configurable is also false, which restricts later descriptor changes and deletion.

This differs from a property created through a normal object literal, where the usual data property flags are true. I would inspect the descriptor when behavior is surprising, and distinguish changing a property value from changing the descriptor or mutating an object stored as that value.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does configurable control?**</span>

::: details Show follow-up answer

Whether the property can be deleted or reconfigured, subject to the descriptor rules. A nonconfigurable data property can still change if writable remains true.

:::

<span class="notes-section-label">**Does enumerable control direct access?**</span>

::: details Show follow-up answer

No. It controls participation in operations such as Object.keys. A nonenumerable property can still be read directly.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming omitted descriptor flags default to true.

::::

---

### Question 03 {#question-03}

What does this code print, and how do you explain the two assignments?

Level 1 · Code reading

```js
const settings = Object.freeze({
  label: 'study', options: { retries: 1 }
});
settings.options.retries = 2;
try { settings.label = 'exam'; }
catch (err) { console.log(err.name); }
console.log(settings.options.retries, settings.label);
```

:::: details Show the answer and follow ups

Output: TypeError, then 2 study.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Object.freeze restricts the object passed to it rather than recursively freezing every object reachable from it.** Here, the outer settings object is frozen, so its label data property cannot be reassigned. The nested options object is a separate object and remains mutable.

Updating options.retries succeeds, while changing label throws a TypeError in this ES module. The output is TypeError followed by two and study. Seal also prevents adding or removing own properties, but existing writable data properties remain writable. preventExtensions only prevents adding new own properties.

These tools operate at different restriction levels, so I would choose one based on the desired contract. For independent nested updates, I can create new objects along the changed branch. Freezing the outer record alone does not guarantee that the entire application state is immutable.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How does seal differ?**</span>

::: details Show follow-up answer

It makes own properties nonconfigurable and prevents additions. Existing writable data property values can still change.

:::

<span class="notes-section-label">**How would you update retries without mutating it?**</span>

::: details Show follow-up answer

Create a new outer object and a new options object, copying the unchanged fields and replacing retries.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling freeze recursive without an explicit recursive implementation.

::::

---

### Question 04 {#question-04}

What types and values do these two copies contain?

Level 1 · Code reading

```js
const source = { when: new Date('2026-01-01'), optional: undefined };
const a = JSON.parse(JSON.stringify(source));
const b = structuredClone(source);
console.log(typeof a.when, Object.hasOwn(a, 'optional'));
console.log(b.when instanceof Date, Object.hasOwn(b, 'optional'));
```

:::: details Show the answer and follow ups

Output: string false, then true true.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A copying method must be chosen for the types and behavior the application needs to preserve.** JSON serialization creates a textual representation, so a Date becomes its serialized string and an undefined valued object property is omitted.

Parsing that JSON does not restore the Date instance. structuredClone supports more structured data, including Date values and cyclic references, so the second copy keeps a Date and an own optional property whose value is undefined. The output is string and false, then true and true.

Neither approach is a universal clone of arbitrary application objects. Functions are unsupported by structuredClone, and custom prototypes and descriptors are not generally preserved. JSON also cannot represent values such as BigInt without an explicit serialization strategy. I would describe the required data contract first, then select or implement the copying policy.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Can JSON serialize a cycle?**</span>

::: details Show follow-up answer

Not with ordinary JSON.stringify; it throws. Use a defined cycle handling representation or a suitable structured cloning mechanism.

:::

<span class="notes-section-label">**Can structuredClone copy a function?**</span>

::: details Show follow-up answer

No. A function value is not a supported structured clone value and causes a DataCloneError.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating JSON copying as equivalent to preserving the original object model.

::::

---

### Question 05 {#question-05}

What is logged here, and what property does the copy receive?

Level 1 · Code reading

```js
let calls = 0;
const source = { get score() { calls++; return 4; } };
const copy = { ...source };
console.log(calls, copy.score);
console.log(Boolean(Object.getOwnPropertyDescriptor(copy, 'score').get));
```

:::: details Show the answer and follow ups

Output: 1 4, then false.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Object spread reads the source object’s own enumerable property values and writes them into a new object.** Reading an enumerable getter invokes that getter during the copy. In this example, constructing copy calls the getter once and stores its returned number as an ordinary data property.

Reading copy.score does not invoke the original getter again. The first log is one and four, and the second is false because the new descriptor has no getter function. This means spread does not preserve accessor behavior or the source property’s descriptor flags.

It is also a shallow copy, so a getter returning an object would supply a shared object reference unless separately copied. If I need to preserve descriptors, I would inspect Object.getOwnPropertyDescriptors and defineProperties, while also considering the desired prototype and whether retaining accessor behavior is appropriate.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does destructuring also read a getter?**</span>

::: details Show follow-up answer

Yes. Obtaining the destructured property value performs a property read and invokes an accessible getter.

:::

<span class="notes-section-label">**How can descriptors be preserved?**</span>

::: details Show follow-up answer

Use descriptor APIs such as Object.getOwnPropertyDescriptors and Object.defineProperties, with an explicit prototype and copying policy.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming spread transfers a getter function as an accessor.

::::

---

### Question 06 {#question-06}

What do these property listing operations produce?

Level 1 · Code reading

```js
const token = Symbol('token');
const item = Object.create({ inherited: 2 });
item.own = 1;
item[token] = 3;
console.log(Object.keys(item).join(','));
for (const key in item) console.log(key);
console.log(Reflect.ownKeys(item).length);
```

:::: details Show the answer and follow ups

Output: own, own, inherited, 2 on separate lines.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Objects can have own properties and inherit properties through a prototype.** Object.keys lists own enumerable string keyed properties. A for in loop also includes enumerable string properties reached through the prototype chain, while Reflect.ownKeys lists all own string and symbol keys regardless of enumeration.

Here, the first log is own. The loop then visits own and inherited. The final length is two because the own keys are own and the symbol; the inherited property is not included. An ordinary object is not automatically iterable with for of, which requires an iterator protocol.

Object.entries can provide an iterable array of own enumerable string key value pairs. I would select an operation according to ownership, enumerability and key type, rather than treating every way of listing properties as interchangeable. Object.hasOwn can distinguish a present own property from an inherited one.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Can an ordinary object use for of directly?**</span>

::: details Show follow-up answer

Only if it implements Symbol.iterator. Otherwise iterate an appropriate representation such as Object.entries(item).

:::

<span class="notes-section-label">**Does the in operator check only own properties?**</span>

::: details Show follow-up answer

No. It checks the property chain. Use Object.hasOwn for an ownership check.

:::

<span class="notes-section-label">**Common mistake**</span>

Equating for in with iteration over own properties only.

::::

---

### Question 07 {#question-07}

What happens when the own property is assigned and then deleted?

Level 1 · Code reading

```js
const base = { rate: 2 };
const item = Object.create(base);
console.log(item.rate);
item.rate = 5;
console.log(base.rate, item.rate);
delete item.rate;
console.log(item.rate, Object.hasOwn(item, 'rate'));
```

:::: details Show the answer and follow ups

Output: 2, then 2 5, then 2 false.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Property lookup starts with the object’s own properties and continues through its prototype chain when a name is absent.** In this example, item initially reads rate from base and prints two.

Assigning item.rate creates an own property that shadows the inherited writable data property, so the next log shows two for base and five for item. Deleting the own property reveals the inherited value again, and the last log is two and false. Deleting the shadow does not delete the prototype’s property.

I would distinguish this normal data property case from inherited accessors, where assignment may invoke a setter, and from nonwritable inherited properties, which can prevent ordinary assignment. Prototypes provide shared behavior and fallback lookup; copying with spread does not normally transfer an object’s prototype relationship to the new object.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does spread copy inherited properties?**</span>

::: details Show follow-up answer

No. It copies own enumerable property values, not the inherited property chain.

:::

<span class="notes-section-label">**What happens if the prototype has a setter?**</span>

::: details Show follow-up answer

An assignment can invoke that setter instead of creating an own data property. Check the actual descriptor.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming deleting a shadowed property removes the inherited property too.

::::

---

### Question 08 {#question-08}

What values and property results does this destructuring produce?

Level 1 · Code reading

```js
const input = { label: undefined, limit: null, enabled: true };
const { label = 'study', limit = 10, ...rest } = input;
console.log(label, limit);
console.log(rest.enabled, Object.hasOwn(rest, 'label'));
```

:::: details Show the answer and follow ups

Output: study null, then true false.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Destructuring reads properties and binds the selected values to local variables.** A default is used only when the extracted value is undefined, including when a property is absent. It does not replace null, zero or false. Here, label uses its default because the supplied value is undefined, but limit remains null.

The object rest result contains the remaining own enumerable properties, so enabled survives while the two selected properties are excluded. The outputs are study and null, then true and false. Destructuring is not the same operation as making a recursive copy.

An extracted nested object remains the same referenced object, and an object rest result is shallow. For function parameters, destructuring can make the expected input shape clearer, but runtime validation is still necessary when the caller can supply untrusted or incorrectly typed input.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**When does a destructuring default run?**</span>

::: details Show follow-up answer

When the extracted value is undefined. The default expression is evaluated only when needed.

:::

<span class="notes-section-label">**Is a nested extracted object copied?**</span>

::: details Show follow-up answer

No. The local binding receives its reference. Mutating that object can affect other references to it.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating a default as a replacement for every falsy value.

::::

---

### Question 09 {#question-09}

What is logged after change returns?

Level 1 · Code reading

```js
function change(item) {
  item.score = 2;
  item = { score: 9 };
}
const original = { score: 1 };
change(original);
console.log(original.score);
```

:::: details Show the answer and follow ups

Output: 2.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**JavaScript passes argument values into parameter bindings.** When the value is an object reference, the caller and parameter initially refer to the same object. Mutating a property through the parameter is therefore visible to the caller. Reassigning the parameter itself only changes that local binding.

Here, setting item.score to two mutates the caller’s object. Assigning a new object to item afterwards does not replace the object referenced by original, so the output is two. This is often described informally as passing objects by reference, but that wording hides the important distinction between sharing an object and sharing the caller’s variable binding.

I would say the reference value is passed by value, then demonstrate mutation versus reassignment. If the operation should produce independent state, I would return a deliberately constructed replacement and have the caller choose whether to assign it.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Would reassigning a primitive parameter affect its caller?**</span>

::: details Show follow-up answer

No. It changes the parameter binding, not the caller’s binding. Primitive values themselves are immutable.

:::

<span class="notes-section-label">**How would change supply a replacement?**</span>

::: details Show follow-up answer

Return the new object, then let the caller assign the returned value if that is the intended contract.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying a callee can replace the caller’s variable merely by reassigning its parameter.

::::

<hr class="notes-topic-divider">

## JavaScript closures {#javascript-closures}

### Question 10 {#question-10}

What does this code print? Explain your reasoning.

Level 1 · Code reading

```js
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), b());
```

:::: details Show the answer and follow ups

Expected output: 1 2 1. Calling the factory again creates separate state.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A closure lets a function keep access to variables from the scope where it was created.** It captures access to the binding rather than taking a frozen snapshot of the value. Each call to makeCounter creates a new count variable, so counters a and b are independent.

The two calls to a both update the same binding, while the call to b updates a different one. The output is one, two and one. Closures are useful for private state, configured callbacks and small factories.

They also affect memory lifetime: a registered callback can keep captured data reachable after the outer function returns. I would remove a listener or release a callback when its work ends. The important distinction is between several functions sharing one outer invocation and functions created by separate invocations.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What if two returned functions use the same count?**</span>

::: details Show follow-up answer

They access the same binding from that factory call, so an update through one is visible to the other.

:::

<span class="notes-section-label">**Can a closure contribute to a memory leak?**</span>

::: details Show follow-up answer

Yes. A long lived callback can retain captured objects. Remove unnecessary subscriptions and references when their owner finishes.

:::

<span class="notes-section-label">**Common mistake**</span>

Describing closures as copies of the initial values.

[Practise the mock follow-up](#question-88).

::::

---

### Question 11 {#question-11}

What do these functions read after the outer calls have returned?

Level 1 · Code reading

```js
function pair() {
  let count = 0;
  return { read: () => count, set: value => { count = value; } };
}
const a = pair();
const b = pair();
const read = a.read;
a.set(8);
console.log(read(), b.read());
```

:::: details Show the answer and follow ups

Output: 8 0.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Functions created during one invocation of a factory can close over the same local binding.** A different factory invocation creates a separate binding. In this example, read and set from a share the first count, so setting it through a changes what a.read observes.

The alias is the same read function and observes the same updated binding. The functions belonging to b still use the second count, which remains zero. The result is eight and zero. Returning from pair does not make the captured binding disappear while the returned functions remain reachable.

This provides a useful private state mechanism without placing the variable on a public object property. It also means lifecycle matters: a callback retained by a listener can keep its captured state alive. A closure remembers access to a binding rather than freezing its initial value.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Do read and set copy count separately?**</span>

::: details Show follow-up answer

No. Both functions from the same call access the same lexical binding.

:::

<span class="notes-section-label">**What keeps the state alive?**</span>

::: details Show follow-up answer

Reachable functions retain access to their lexical environment. Release unnecessary functions or subscriptions when that state should no longer live.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming each returned function receives an independent copy of the variable.

::::

---

### Question 12 {#question-12}

What values are returned by the callbacks in these two arrays?

Level 1 · Code reading

```js
const first = [];
for (var i = 0; i < 3; i++) first.push(() => i);
const second = [];
for (let j = 0; j < 3; j++) second.push(() => j);
console.log(first.map(fn => fn()).join(','));
console.log(second.map(fn => fn()).join(','));
```

:::: details Show the answer and follow ups

Output: 3,3,3 then 0,1,2.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A closure reads the binding captured from its surrounding scope when it executes.** In a for loop using var, every stored callback shares the single function scoped i binding. The loop finishes with i equal to three, so each callback in first returns three.

A for loop using let creates a distinct per iteration binding for this pattern. Each callback in second therefore reads the value associated with its own iteration, producing zero, one and two. No timer is required to demonstrate this; the callbacks are simply invoked after the loop finishes.

The difference comes from binding lifetime and scope rather than asynchronous execution itself. An older alternative is to call a factory or IIFE that captures a separate argument for each iteration. I would explain which binding each function reaches before predicting the values.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Would adding timers create separate var bindings?**</span>

::: details Show follow-up answer

No. Delaying invocation changes timing, not the shared binding. All callbacks still reach the same var.

:::

<span class="notes-section-label">**How can an IIFE help?**</span>

::: details Show follow-up answer

Invoke it with the current value and capture its separate parameter binding in the returned callback.

:::

<span class="notes-section-label">**Common mistake**</span>

Explaining this solely as a timer ordering issue.

::::

---

### Question 13 {#question-13}

What does read return when it is eventually invoked?

Level 1 · Code reading

```js
let label = 'study';
const read = () => label;
Promise.resolve().then(() => console.log(read()));
label = 'exam';
```

:::: details Show the answer and follow ups

Output: exam.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A closure can observe changes to an outer variable after the function was created.** Creating read does not store a snapshot of label; it keeps access to the label binding. The synchronous assignment changes that binding to exam before the promise reaction executes, so the logged result is exam.

Promise scheduling determines when the read occurs, while lexical scope determines which variable is read. If I wanted a snapshot, I would deliberately capture a separate value, for example by calling a factory with label as an argument and closing over that parameter.

This distinction also helps when discussing callback state in UI code, but each framework may create new render scoped bindings rather than mutate one shared variable. I would reason from the actual variable lifetimes in the supplied example instead of applying a vague rule that callbacks always see either old or new values.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How would you capture the current value?**</span>

::: details Show follow-up answer

Call a factory with the current primitive value, or create a separate binding that will not be reassigned.

:::

<span class="notes-section-label">**Is the promise responsible for the closure?**</span>

::: details Show follow-up answer

No. The function closes over its lexical environment independently of how or when another API invokes it.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating function creation as automatic value snapshotting.

::::

---

### Question 14 {#question-14}

What output does this factory produce, and where does its configuration live?

Level 1 · Code reading

```js
function configure(prefix) {
  return value => `${prefix}:${value}`;
}
const first = configure('api');
const second = configure('job');
console.log(first('item'), second('item'));
```

:::: details Show the answer and follow ups

Output: api:item job:item.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A function can return another function configured through its lexical environment.** In this example, configure creates a prefix parameter binding for each call and returns a function that uses it. The two returned functions therefore use different prefixes.

Passing a value to the returned function supplies a new invocation argument, which is combined with the preserved prefix. The output is api:item and job:item. This is a practical use of closures for adapters, reusable validators and configured callbacks. It is also a simple higher order function because it returns a function.

A higher order function is not automatically a memoizer or a singleton; those behaviors need their own contracts. If a configuration object were captured instead of a primitive string, later mutation of that shared object could affect the callback. I would decide deliberately whether configuration should remain shared, copied or immutable.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What makes a function higher order?**</span>

::: details Show follow-up answer

It accepts functions as arguments or returns a function. Both are ordinary JavaScript values.

:::

<span class="notes-section-label">**What if prefix were a mutable object?**</span>

::: details Show follow-up answer

The closure would retain its reference. Mutating that object could change later results unless the factory copies or restricts it.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming a configured callback must use global variables.

::::

<hr class="notes-topic-divider">

## JavaScript context {#javascript-context}

### Question 15 {#question-15}

What happens when this code runs as an ES module?

Level 1 · Code reading

```js
const user = {
  name: 'Noemi',
  read() { return this.name; }
};
const read = user.read;
console.log(read());
```

:::: details Show the answer and follow ups

No name is printed: evaluating read() throws. Repair: const read = user.read.bind(user).

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**For an ordinary function, this depends on how the function is called.** Calling user.read() supplies user as the receiver, so this.name works. Assigning that method to read copies the function reference but does not bind it to user.

The plain call read() has undefined as this in an ES module, so accessing this.name throws a TypeError. I would preserve the receiver with user.read.bind(user), or pass a wrapper that calls user.read().

An arrow function works differently: it takes this from its surrounding lexical scope, and calling it as a property does not supply a new receiver. That means replacing every method with an arrow is not a general repair. I would explain the call site first, then choose a bound function or wrapper for the callback boundary.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Can call or apply select a receiver?**</span>

::: details Show follow-up answer

Yes. call invokes with individual arguments; apply invokes with an argument list. Both can select this for an ordinary unbound function.

:::

<span class="notes-section-label">**Does bind change an arrow function’s lexical this?**</span>

::: details Show follow-up answer

No. An arrow takes this from its surrounding scope; bind can still preset arguments.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying this always refers to the object where a function was written.

::::

---

### Question 16 {#question-16}

What do these three invocations return?

Level 1 · Code reading

```js
function total(extra) { return this.base + extra; }
const a = { base: 2 };
const b = { base: 4 };
const fixed = total.bind(a);
console.log(total.call(a, 3));
console.log(total.apply(b, [3]));
console.log(fixed.call(b, 3));
```

:::: details Show the answer and follow ups

Output: 5, 7, 5.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Ordinary functions choose this from the invocation form unless the function has been bound.** call invokes the function with an explicit receiver and separately supplied arguments. apply also invokes immediately but accepts the arguments through an array like list. bind returns a new bound function rather than invoking it immediately.

Here, the first call uses base two and argument three, producing five. apply uses base four and three, producing seven. fixed was already bound to the first object, so calling it with call and a different receiver does not replace that bound this; it still produces five.

Bind can also preset leading arguments. I would distinguish choosing a receiver from supplying arguments, since the two capabilities are related but separate. Arrow functions do not use call site receiver selection and therefore do not respond to receiver binding in the same way.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does bind call the original function immediately?**</span>

::: details Show follow-up answer

No. It returns a new bound function for later invocation.

:::

<span class="notes-section-label">**Can a second bind replace a bound receiver?**</span>

::: details Show follow-up answer

No. An already bound receiver remains fixed for ordinary invocation, though further arguments can be preset.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating call, apply and bind as three names for the same operation.

::::

---

### Question 17 {#question-17}

What value does fn use for this when it is called?

Level 1 · Code reading

```js
const owner = {
  value: 6,
  make() { return () => this.value; }
};
const fn = owner.make();
console.log(fn.call({ value: 20 }));
```

:::: details Show the answer and follow ups

Output: 6.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**An arrow function obtains this from its surrounding lexical environment.** It does not choose this from the object used to call it later. Here, make is an ordinary function called as owner.make, so this inside that invocation is owner. The returned arrow closes over that receiver, which has value six.

Calling fn with call and an object whose value is twenty does not replace the arrow’s captured this. The output remains six. This differs from an ordinary returned function, whose plain call in an ES module would have undefined as this unless bound.

An arrow written directly as a property in a top level object literal does not capture that object merely because it appears inside the literal. I would trace the enclosing function invocation to explain the arrow’s this rather than look only at the eventual call site.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Would an arrow directly in owner capture owner?**</span>

::: details Show follow-up answer

No. An object literal does not create its own this binding; that arrow would use its surrounding scope.

:::

<span class="notes-section-label">**When is this arrow pattern useful?**</span>

::: details Show follow-up answer

When a callback should keep the receiver of the enclosing method invocation without a separate bind.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming every function stored on an object receives that object as this.

::::

---

### Question 18 {#question-18}

What happens in each run call?

Level 1 · Code reading

```js
function run(fn) { return fn(); }
const item = { value: 5, read() { return this.value; } };
try { console.log(run(item.read)); }
catch (err) { console.log(err.name); }
console.log(run(item.read.bind(item)));
```

:::: details Show the answer and follow ups

Output: TypeError, then 5.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Passing a method as an argument passes the function value rather than preserving the property access that originally supplied it.** The helper run invokes fn as a plain function. In this ES module, an unbound ordinary function called that way has undefined as this, so reading this.value throws.

The catch prints TypeError. The second call passes a bound function whose receiver remains item, so it returns five. A wrapper such as an arrow that calls item.read would also preserve a method call, but it looks up the method when the wrapper executes rather than necessarily preserving the original function value.

I would choose based on the intended contract. Callback APIs can also explicitly supply a receiver, so their invocation behavior matters. The general rule is to inspect the actual call rather than assume a function remembers the object it was taken from.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How would a wrapper look?**</span>

::: details Show follow-up answer

Pass () => item.read(). That wrapper performs the method call when it runs.

:::

<span class="notes-section-label">**Are a bound function and wrapper identical?**</span>

::: details Show follow-up answer

Not always. A wrapper may read a later replacement method or receiver binding, while bind preserves the original function and receiver.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming a method retains its receiver when passed as a callback.

::::

---

### Question 19 {#question-19}

How do arguments behave in the two functions returned here?

Level 1 · Code reading

```js
function factory() {
  return [() => arguments[0], function () { return arguments[0]; }];
}
const [a, b] = factory(7);
console.log(a(9), b(9));
```

:::: details Show the answer and follow ups

Output: 7 9.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Ordinary functions have their own arguments object, while arrow functions do not create one.** An arrow can therefore read arguments from an enclosing ordinary function. Here, factory is called with seven, so its arguments object contains seven at index zero.

The returned arrow reads that outer arguments even when called with nine, and returns seven. The ordinary returned function has its own arguments for its call with nine, so it returns nine. The result is seven and nine. This distinction belongs alongside lexical this when comparing function forms.

Rest parameters are often clearer than relying on arguments because they explicitly name the collected arguments and provide an actual array. Arrow functions are also not constructors and cannot be called with new. I would select a function form for its required invocation semantics, rather than use arrows everywhere for brevity.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What do rest parameters provide?**</span>

::: details Show follow-up answer

They collect remaining supplied arguments into a real array associated with that function invocation.

:::

<span class="notes-section-label">**Can an arrow be used with new?**</span>

::: details Show follow-up answer

No. Arrow functions lack constructor behavior and their own prototype property for constructor instances.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming arrows create their own arguments and receiver bindings.

::::

<hr class="notes-topic-divider">

## Related JavaScript practice {#related-javascript-practice}

### Question 20 {#question-20}

What does each comparison or fallback expression produce?

Level 1 · Code reading · Related practice

```js
console.log(typeof null, '3' === 3);
console.log(0 || 10, 0 ?? 10);
console.log({ value: 1 } === { value: 1 });
```

:::: details Show the answer and follow ups

Output: object false, then 10 0, then false.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**JavaScript has seven primitive types and an object type.** Primitives are immutable values; objects have identity and can contain mutable properties. The typeof operator is useful but has historical exceptions: typeof null is object, so it is not a complete object validation test.

In this example, strict equality does not convert the string three to a number, so that comparison is false. Logical or uses a fallback for any falsy value, while nullish coalescing uses it only for null or undefined. Zero therefore becomes ten with or but remains zero with nullish coalescing.

The final comparison is false because separate object literals have different identities even if their properties match. I would choose explicit comparisons and validation based on the input contract, and avoid treating truthiness as a universal way to identify missing configuration or invalid user input.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Which primitive types exist?**</span>

::: details Show follow-up answer

Undefined, null, boolean, number, bigint, string and symbol. Functions are callable objects.

:::

<span class="notes-section-label">**Does typeof distinguish arrays?**</span>

::: details Show follow-up answer

No. Arrays normally report object. Use Array.isArray for an array check.

:::

<span class="notes-section-label">**Common mistake**</span>

Using truthiness when zero or an empty string is a valid supplied value.

::::

---

### Question 21 {#question-21}

What is logged before these declarations are reached?

Level 1 · Code reading · Related practice

```js
console.log(a);
var a = 1;
try { console.log(b); }
catch (err) { console.log(err.name); }
let b = 2;
```

:::: details Show the answer and follow ups

Output: undefined, then ReferenceError.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Declarations affect scope before every statement in that scope has executed, but their initialization rules differ.** A var binding is initialized to undefined before its assignment statement runs. A let or const binding exists in its scope but cannot be accessed before its initialization; that interval is the temporal dead zone.

Here, reading a before its var declaration prints undefined. Reading b before its let declaration throws a ReferenceError, which the catch prints. typeof does not bypass the temporal dead zone for a declared lexical binding.

After initialization, let permits reassignment and const does not, although a const object can still be mutated. Var is function scoped, while let and const are block scoped. I would explain hoisting through declaration and initialization behavior rather than say the engine literally moves source lines around.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does typeof b avoid the error here?**</span>

::: details Show follow-up answer

No. typeof also throws for a lexical binding in its temporal dead zone; it is safe for a genuinely undeclared name.

:::

<span class="notes-section-label">**What scope does var use?**</span>

::: details Show follow-up answer

A function scope, or the relevant top level environment. It does not create a new binding for an ordinary block.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying let and const do not participate in declaration processing before execution.

::::

---

### Question 22 {#question-22}

What are the array contents and the three returned values?

Level 1 · Code reading · Related practice

```js
const values = [1, 2];
const length = values.push(3);
const removed = values.splice(1, 1, 9);
const copy = values.slice(0, 2);
console.log(values.join(','), length, removed.join(','), copy.join(','));
```

:::: details Show the answer and follow ups

Output: 1,9,3 3 2 1,9.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Array methods differ both in whether they mutate their receiver and in what they return.** Push appends to the existing array and returns its new length. Splice mutates the receiver and returns an array of removed elements. Slice returns a shallow selected copy without changing the receiver.

Here, push makes the original array one, two, three and returns three. Splice removes the element at index one and inserts nine, leaving one, nine, three while returning an array containing two. Slice then copies the first two current elements, so copy contains one and nine.

The log therefore prints one comma nine comma three, then three, two and one comma nine. I would trace the original array after each statement and keep each method’s returned value separate from the mutated receiver. Nonmutating copying methods can still share nested objects.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Which other common methods mutate arrays?**</span>

::: details Show follow-up answer

sort, reverse, pop, shift, unshift, fill and copyWithin mutate the receiver. Check each method’s return contract too.

:::

<span class="notes-section-label">**Are map results deeply copied?**</span>

::: details Show follow-up answer

No. map creates a new array, but object elements can still be shared depending on what the callback returns.

:::

<span class="notes-section-label">**Common mistake**</span>

Confusing a method’s return value with the receiver after mutation.

::::

---

### Question 23 {#question-23}

What does this sorting example print?

Level 1 · Code reading · Related practice

```js
const first = [20, 3, 100];
const same = first.sort();
const second = [20, 3, 100].sort((a, b) => a - b);
console.log(first.join(','));
console.log(second.join(','));
console.log(first === same);
```

:::: details Show the answer and follow ups

Output: 100,20,3 then 3,20,100 then true.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Without a comparison function, array sort compares ordinary nonundefined elements by their string representations.** That means numeric values are not automatically placed in numeric order. Here, one hundred comes before twenty and three in the default string ordering, so first becomes one hundred, twenty, three.

Sort also mutates its receiver and returns that same array reference, making first equal to same. The numeric comparator for second returns a negative, zero or positive result according to the difference between the two numbers, so it produces three, twenty, one hundred.

The output shows those two sequences and then true. For a nonmutating numeric sort, I can use toSorted with a comparator or copy before calling sort. A comparator should be consistent and must handle the actual data domain, including any missing or exceptional values required by the contract.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How can sorting avoid mutating the input?**</span>

::: details Show follow-up answer

Use toSorted with the comparator, or make a shallow array copy and sort that copy.

:::

<span class="notes-section-label">**What does a comparator return?**</span>

::: details Show follow-up answer

A negative number for a before b, zero for equal ordering, and a positive number for a after b.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming default sort compares numbers numerically.

::::

---

### Question 24 {#question-24}

What do length, the membership check and Array.from report?

Level 1 · Code reading · Related practice

```js
const values = [];
values[3] = 7;
console.log(values.length, 0 in values);
console.log(Array.from(values, x => x ?? 0).join(','));
values.length = 1;
console.log(values.length, 3 in values);
```

:::: details Show the answer and follow ups

Output: 4 false, then 0,0,0,7, then 1 false.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**An array’s length is related to its highest array index rather than a count of present elements.** Assigning index three on an empty array makes its length four, but does not create properties at indexes zero, one and two.

Those positions are holes, so the in check for index zero is false. Array.from reads across the array’s iteration values and produces a dense result here; the holes are observed as undefined, which the mapping callback converts to zero. The first log is four and false, followed by zero, zero, zero, seven.

Reducing the original array’s length to one deletes its configurable higher indexed properties, so the final log is one and false. Different array methods handle holes differently, so I would distinguish an absent slot from an explicitly stored undefined value when that distinction matters.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does map visit every hole?**</span>

::: details Show follow-up answer

No. map skips absent indexes and preserves corresponding holes in its result.

:::

<span class="notes-section-label">**Can Array.from create a sequence from a length?**</span>

::: details Show follow-up answer

Yes. Array.from({ length: 3 }, (_, i) => i) produces the dense array [0, 1, 2].

:::

<span class="notes-section-label">**Common mistake**</span>

Treating array length as the number of present indexed properties.

::::

---

### Question 25 {#question-25}

What does this Map return for each key?

Level 1 · Code reading · Related practice

```js
const a = {};
const b = {};
const values = new Map([[a, 'first'], [b, 'second']]);
console.log(values.size, values.get(a), values.get({}));
```

:::: details Show the answer and follow ups

Output: 2 first undefined.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Map accepts keys as values without converting ordinary object keys into property name strings.** Distinct objects therefore remain distinct keys according to their identities. Here, a and b are two different empty objects, so the map stores both entries and its size is two.

Looking up a returns first, while looking up a newly created empty object returns undefined because that object is a third identity. An ordinary Object generally uses string or symbol keys and is often useful for fixed shape records. Map provides direct size and entry iteration, which is convenient for dynamic keyed collections.

WeakMap allows eligible weak keys without keeping them alive solely because of the mapping. It deliberately does not provide key enumeration or a size, because those would expose garbage collection dependent membership. I would choose the collection for its key semantics and lifetime requirements.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Can WeakMap keys be listed?**</span>

::: details Show follow-up answer

No. WeakMap exposes no enumeration or size API. Its weak key lifetime must not become an observable collection listing.

:::

<span class="notes-section-label">**How do you count an object’s own enumerable string keys?**</span>

::: details Show follow-up answer

Object.keys(item).length. That excludes symbol and nonenumerable properties, so confirm which count is required.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming objects with equal visible contents are equal Map keys.

::::

---

### Question 26 {#question-26}

What do these symbol comparisons and key listings produce?

Level 1 · Code reading · Related practice

```js
const a = Symbol('id');
const b = Symbol('id');
const record = { [a]: 7 };
console.log(a === b, Symbol.for('id') === Symbol.for('id'));
console.log(Object.keys(record).length, Reflect.ownKeys(record).length);
```

:::: details Show the answer and follow ups

Output: false true, then 0 1.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Calling Symbol creates a new unique primitive symbol each time, even when the description is the same.** Symbol.for instead looks up or creates a symbol under a registry key in the shared symbol registry. The first comparison is therefore false, while the two Symbol.for calls compare equal.

A symbol can be used as an object property key without colliding with an ordinary string key of the same visible text. Object.keys lists enumerable string keys and therefore does not include this symbol property; Reflect.ownKeys includes all own string and symbol keys and reports one key.

A description is a debugging label, not a uniqueness key. Symbol.keyFor retrieves a registry key for a registered symbol and returns undefined for an ordinary local symbol. I would use symbols for deliberate protocol or key identity needs rather than treat them as secret private fields.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Are symbol properties completely hidden?**</span>

::: details Show follow-up answer

No. Reflection APIs such as Reflect.ownKeys and Object.getOwnPropertySymbols can expose them. They are not a security boundary.

:::

<span class="notes-section-label">**How do description and registry key differ?**</span>

::: details Show follow-up answer

description is a label on any symbol. Symbol.keyFor returns a registry key only for symbols created through Symbol.for.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming equal descriptions make two newly created symbols equal.

::::

---

### Question 27 {#question-27}

What number does count return for this nested input?

Level 1 · Code reading · Related practice

```js
const items = [
  { id: 'a' },
  { id: 'b', children: [{ id: 'c' }] }
];
function count(nodes) {
  return nodes.reduce((sum, node) =>
    sum + 1 + count(node.children ?? []), 0);
}
console.log(count(items));
```

:::: details Show the answer and follow ups

Output: 3. Empty child arrays provide the base case through reduce’s initial zero.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Recursion solves a problem by applying the same operation to smaller parts until it reaches a base case.** Here, count treats an item without children as contributing one, and an item with children as one plus the count of its children.

The top level contains a and b, and b contains c. Each node is counted once, so the result is three. This is the same data traversal idea that can support a nested navigation menu, but this example needs no React component or UI.

I would state the input contract: children is either absent or an array of valid nodes, and the structure is finite and acyclic. A cyclic graph can cause unbounded recursion, and a very deep tree can exceed the call stack. For such cases, explicit iteration and a visited set may be appropriate depending on whether repeated references count separately.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why is the input contract important?**</span>

::: details Show follow-up answer

The function assumes valid arrays and an acyclic structure. Invalid shapes or cycles require validation or a different traversal policy.

:::

<span class="notes-section-label">**Would a deeply nested input always be safe?**</span>

::: details Show follow-up answer

No. JavaScript call stacks are finite. Use an explicit stack when input depth can exceed a safe bound.

:::

<span class="notes-section-label">**Common mistake**</span>

Writing a recursive step without identifying termination.

::::

---

### Question 28 {#question-28}

What does this combination of promise methods log?

Level 1 · Code reading · Related practice

```js
const values = [Promise.reject('no'), Promise.resolve('ready')];
const results = await Promise.allSettled(values);
console.log(results.map(x => x.status).join(','));
console.log(await Promise.any(values));
```

:::: details Show the answer and follow ups

Output: rejected,fulfilled then ready.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Promise combinators differ in which outcomes they wait for and how they report failure.** All waits for all fulfillment values but rejects if an input rejects. AllSettled waits for every outcome and returns records describing fulfillment or rejection. Any fulfills with the first fulfillment and rejects with AggregateError only when every input rejects.

Race adopts the first settlement, whether fulfilled or rejected. Here, allSettled reports one rejected input and one fulfilled input in input order. Any ignores the rejected input once another input fulfills, so the second log is ready. These methods do not automatically cancel unfinished operations.

They also do not start a function merely because its reference appears in the input; the caller must invoke operations when that is the intended behavior. For empty input, each method has its own specified outcome, so I would not infer that every combination behaves the same.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does race cancel the losing operations?**</span>

::: details Show follow-up answer

No. Use explicit supported cancellation and ownership if unfinished work must stop.

:::

<span class="notes-section-label">**What does Promise.any([]) do?**</span>

::: details Show follow-up answer

It returns a rejected promise with AggregateError because no input can fulfill. Promise.race([]), by contrast, remains pending.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming the first rejection always determines the result of every promise combinator.

::::

---

### Question 29 {#question-29}

What does the chain log after finally runs?

Level 1 · Code reading · Related practice

```js
Promise.resolve(4)
  .finally(() => 99)
  .then(value => console.log(value));
```

:::: details Show the answer and follow ups

Output: 4.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A promise finally callback runs after settlement and normally preserves the incoming outcome.** It receives no fulfillment value or rejection reason as an argument because it is intended for cleanup shared by both paths. Returning an ordinary value from finally does not replace the original fulfillment value.

Here, the callback returns ninety nine, but the next then still receives four and prints four. If finally throws or returns a promise that rejects, that failure replaces the outcome passed to the later chain. Returning a promise also makes the chain wait for that promise’s completion.

I would keep cleanup reliable and avoid hiding the original error with an accidental cleanup failure. This promise method is related to but distinct from a JavaScript try finally block, where an explicit return statement in finally can directly override an earlier return from the function.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What if finally throws?**</span>

::: details Show follow-up answer

The promise returned by finally rejects with that thrown error, replacing the earlier fulfillment or rejection.

:::

<span class="notes-section-label">**Can finally await cleanup?**</span>

::: details Show follow-up answer

Yes. Return the cleanup promise, or use an async callback. The chain waits for it, and cleanup rejection changes the outcome.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming a normal finally return value replaces the preceding fulfillment.

::::

<hr class="notes-topic-divider">

## Runtime and CLI {#runtime-and-cli}

### Question 30 {#question-30}

What is Node.js and how is it different from JavaScript in a browser?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
import { platform } from 'node:os';
console.log(typeof document);
console.log(typeof process);
console.log(platform());
```

The first two lines print undefined and object. The platform string depends on the operating system.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Node.js is a runtime that executes JavaScript outside the browser.** V8 executes the language, while Node provides host APIs for files, networking, processes and other operating system capabilities. The JavaScript language is largely the same, but the environment is different.

A normal Node process has no document or browser DOM, and it can access files only with the permissions of its operating system user. Node is useful for servers, command line tools and build tooling. It supports asynchronous I/O so one JavaScript thread can coordinate many pending operations without waiting synchronously for each one.

That does not make CPU intensive JavaScript automatically parallel or nonblocking. In the example, the missing browser global contrasts with a Node global and a built in module. A framework such as Express adds application structure on top of Node.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does V8 do?**</span>

::: details Show follow-up answer

V8 executes JavaScript and manages its JavaScript heap, including garbage collection. Node supplies additional host APIs.

:::

<span class="notes-section-label">**Is Express required to create an HTTP server?**</span>

::: details Show follow-up answer

No. The built in node:http module can create a server; Express adds routing, middleware and convenience APIs.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling Node a language or assuming all browser APIs exist in Node.

::::

---

### Question 31 {#question-31}

Review this CLI snippet. What does it print, and how would you assess its configuration handling?

Level 1 · Code reading

```js
// Run: ENABLED=false node example.mjs sample
console.log(Boolean(process.env.ENABLED));
console.log(process.argv.slice(2));
```

:::: details Show the answer and follow ups

Output: true, then an array containing sample. Explicitly compare the environment value with the allowed strings.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Environment variables enter Node through process.env, and values that exist there are strings.** The string false is nonempty, so converting it with Boolean gives true. I would parse an explicit accepted vocabulary, such as exactly true or false, and reject unexpected values at startup.

Numeric values also need full validation: parseInt can accept a numeric prefix and hide a malformed suffix. Command line arguments instead arrive in process.argv; the first two entries identify the Node executable and script, and application arguments normally start at index two.

I can run a script with node file.mjs, evaluate an expression with node -e, or check syntax with node --check. These checks serve different purposes. A syntax check does not execute the program or prove its configuration and imports will work at runtime.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How would you validate PORT?**</span>

::: details Show follow-up answer

Validate the entire string and the permitted integer range before conversion. Distinguish missing input from malformed input.

:::

<span class="notes-section-label">**What does node --env-file=.env do?**</span>

::: details Show follow-up answer

It loads environment variables from the specified file before the program runs. Existing environment values take precedence.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating environment strings as typed booleans or numbers.

::::

---

### Question 32 {#question-32}

How do the REPL, standard streams and process shutdown fit into small Node tools?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
process.stdout.write('result\n');
process.stderr.write('diagnostic\n');
process.exitCode = 1;
// Interactive exploration: run node with no script.
```

The two writes use different streams; their combined display order should not be used as a cross-stream guarantee.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The REPL is an interactive read evaluate print loop, useful for trying expressions and inspecting APIs without creating a full project.** A command line program usually reads input from standard input, writes useful results to standard output, and writes diagnostics to standard error.

Keeping these separate allows shell pipelines to consume results without mixing in error messages. An exit code of zero normally signals success and a nonzero code signals failure. Setting process.exitCode lets the process finish naturally after its active resources are closed. Calling process.exit immediately can interrupt buffered output or pending work.

For a service, a signal handler should stop new work and close owned resources, with a deadline if necessary. Installing a SIGTERM handler replaces the normal automatic termination behavior, so the handler must actually arrange for the process to finish.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What can keep a process alive?**</span>

::: details Show follow-up answer

Resources such as referenced timers, listening servers and open connections. An ordinary pending promise alone does not necessarily keep Node alive.

:::

<span class="notes-section-label">**Why must a SIGTERM handler close the server?**</span>

::: details Show follow-up answer

The handler replaces normal signal termination. It must stop work and close resources so the process can finish.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming setting exitCode closes sockets or cancels pending operations.

::::

<hr class="notes-topic-divider">

## Modules {#modules}

### Question 33 {#question-33}

How do CommonJS and ES modules export and import code?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
// math.cjs
module.exports = { double: n => n * 2 };
// Equivalent math.mjs
export const double = n => n * 2;
// Consumer in another .mjs file
import { double } from './math.mjs';
```

These are separate files and alternative module definitions, not one combined script.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**CommonJS and ES modules are two module systems supported by Node.** CommonJS uses require and module.exports, while ES modules use import and export. A .cjs file explicitly selects CommonJS and a .mjs file explicitly selects ESM; the package type setting also controls how ordinary .js files are interpreted.

I would make the intended format explicit rather than rely on ambiguous detection. ES modules support static imports, live bindings and top level await. CommonJS traditionally loads synchronously and exposes an exports value.

Interoperation exists, but it does not mean every ESM module can be synchronously required, especially when asynchronous initialization is involved. Relative ESM imports normally need the filename extension. Built in modules such as node:path come with Node, while a third party package such as Express must be installed as a dependency.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does package.json type control?**</span>

::: details Show follow-up answer

It selects whether package scope .js files use ESM or CommonJS. Explicit .mjs and .cjs extensions select their respective formats.

:::

<span class="notes-section-label">**Why use the node: prefix?**</span>

::: details Show follow-up answer

It clearly identifies a built in module and avoids confusion with a similarly named third party package.

:::

<span class="notes-section-label">**Common mistake**</span>

Mixing require and import in a file without checking its module context.

::::

---

### Question 34 {#question-34}

What does consumer.cjs print? Explain your reasoning.

Level 1 · Code reading

```js
// value.cjs
exports.value = 1;
exports = { value: 2 };
// consumer.cjs
console.log(require('./value.cjs').value);
```

:::: details Show the answer and follow ups

Expected output: 1. Repair the reassignment with module.exports = { value: 2 }.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**In CommonJS, exports initially refers to the same object as module.exports.** Adding a property through exports therefore changes the exported object. Reassigning the local exports variable breaks that connection; it does not replace module.exports.

In this example, consumers receive an object with a value of one, because that is the object still referenced by module.exports. To export the replacement object, I would assign it directly to module.exports. Each CommonJS file also has its own module scope, with wrapper parameters such as require, module and exports.

A top level variable does not automatically become a property of globalThis. In ES modules, these CommonJS wrapper names are not automatically available. I would separate the question of what is visible inside a module from what the module deliberately makes available to its consumers.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Is __dirname available automatically in ESM?**</span>

::: details Show follow-up answer

No. Use ESM facilities such as import.meta.dirname, or derive a path from import.meta.url when needed.

:::

<span class="notes-section-label">**Does top level const become global?**</span>

::: details Show follow-up answer

No. A top level const is a module binding, not an automatically created globalThis property.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating exports reassignment as equivalent to module.exports reassignment.

::::

---

### Question 35 {#question-35}

What does consumer.cjs print? Then explain how Node loads these files.

Level 1 · Code reading

```js
// state.cjs
module.exports = { count: 0 };
// consumer.cjs
const a = require('./state.cjs');
const b = require('./state.cjs');
a.count++;
console.log(b.count);
```

:::: details Show the answer and follow ups

Expected output: 1. ESM alternative for delayed loading: const mod = await import("./feature.mjs").

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Node normally caches modules by their resolved identity, so loading the same CommonJS file repeatedly does not rerun its top level code each time.** In this example, both variables reference the same exported object and the output is one.

That makes mutable module state shared within that module instance, which can create surprising test coupling. It is not a singleton shared across separate operating system processes. Dynamic import returns a promise for an ES module namespace and is useful for conditional or delayed loading.

Top level await allows ESM initialization to await work, but importing modules can then depend on that work completing. I would keep slow or resource acquiring initialization explicit where possible. When a module cannot load, I check the path, extension, package exports and module format before assuming the package is missing.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How do package main and exports differ?**</span>

::: details Show follow-up answer

main provides a traditional entry point. exports defines public package entry points and can provide conditional mappings; it takes precedence when applicable.

:::

<span class="notes-section-label">**What can create more than one module instance?**</span>

::: details Show follow-up answer

Different resolved identities, multiple installed copies or separate processes can produce separate instances. ESM URL variations can also affect identity.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming module caching shares memory across processes.

::::

<hr class="notes-topic-divider">

## Packages and scripts {#packages-and-scripts}

### Question 36 {#question-36}

What do package.json, package-lock.json and npm ci each do?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```jsonc
{
  "dependencies": { "express": "5.2.1" },
  "devDependencies": { "jest": "^30.0.0" }
}
// Shell: npm ci
// Shell: npm config get registry
```

The JSON excerpt describes dependency roles. Shell commands are shown separately in comments.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**package.json describes the project, including scripts, dependency ranges and package entry settings.** package-lock.json records the resolved dependency graph and integrity information so installations can reproduce the selected versions.

I normally commit both for an application. npm install adds dependencies or updates the lockfile as required, while npm ci performs a clean installation from an existing lockfile and fails when it disagrees with package.json. Runtime dependencies are needed by the running application; development dependencies support activities such as testing or compiling.

A version range is not the same as a lockfile resolution. For stable releases, a caret usually permits compatible minor and patch updates, while a tilde normally permits patch updates; zero major versions have narrower caret rules. npm configuration can select a registry or control install behavior, so authentication tokens must stay out of committed configuration.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why can npm ci fail?**</span>

::: details Show follow-up answer

A missing or inconsistent lockfile, unavailable packages or installation failures can stop it. It does not repair package and lockfile disagreement.

:::

<span class="notes-section-label">**What does ^0.2.3 allow?**</span>

::: details Show follow-up answer

Versions from 0.2.3 up to, but excluding, 0.3.0. Caret ranges below version 1 have narrower compatibility rules.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying the lockfile always upgrades dependencies to the newest version.

[Practise the mock follow-up](#question-89).

::::

---

### Question 37 {#question-37}

Review these scripts for a clean checkout. What sequence would you run, and what could fail?

Level 1 · Code reading

```jsonc
{
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "start": "node dist/server.js"
  }
}
```

:::: details Show the answer and follow ups

For this build based project: npm run build, then npm test, then npm start. Plain JavaScript may need no compilation.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Installing packages and producing the application build are different steps.** If start runs a file in dist, that file must already exist and reflect the intended source version. The build script normally invokes the compiler or another build tool; npm itself orchestrates that tool rather than compiling TypeScript.

Tests check behavior, and start launches the service. In this example, running npm start in a clean checkout before build can fail because dist/server.js does not exist. I would follow the project’s documented sequence and preserve its template scripts.

Script hooks such as prestart can run before start, but the hook must finish and propagate failures. Long running services should not accidentally be used as prerequisite checks. A successful build also does not prove a port can bind or that a request will receive the correct response.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How does pretest run?**</span>

::: details Show follow-up answer

npm runs pretest before test when the hook exists and scripts are enabled. A failing hook must stop the sequence with failure.

:::

<span class="notes-section-label">**How do local executable packages become available in npm scripts?**</span>

::: details Show follow-up answer

npm adds the project node_modules/.bin directory to the script environment PATH, so locally installed command line tools can be invoked.

:::

<span class="notes-section-label">**Common mistake**</span>

Equating package installation, compilation, tests and service readiness.

::::

<hr class="notes-topic-divider">

## Asynchronous programming {#asynchronous-programming}

### Question 38 {#question-38}

Assume missing.txt does not exist. What happens when this code runs?

Level 1 · Code reading

```js
import { readFile } from 'node:fs';
try {
  readFile('missing.txt', (err, data) => {
    if (err) throw err;
    console.log(data.length);
  });
} catch { console.log('caught'); }
```

:::: details Show the answer and follow ups

Assume missing.txt does not exist. The outer catch does not log caught; the callback throws later.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A synchronous try catch handles exceptions thrown while its protected code is executing on the current stack.** It does not remain active until a later asynchronous callback runs. Here, readFile returns first, the try block finishes, and the callback later receives an error if reading fails.

Throwing that error from the callback is not caught by the outer catch. With an error first callback, I check err inside the callback, handle or forward it, and return before using the result. Alternatively, I can use the promise file API and await it inside try catch.

Error first callbacks conventionally pass the error as the first argument and the successful result afterwards. I also need a clear completion contract: call a callback once, avoid success after failure, and do not assume every API that accepts a callback invokes it asynchronously.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How would fs/promises change the boundary?**</span>

::: details Show follow-up answer

Awaiting the read inside try catch brings promise rejection to that catch boundary. The caller must still observe the surrounding async function.

:::

<span class="notes-section-label">**Why return after handling err?**</span>

::: details Show follow-up answer

It prevents continuing into the success branch after handling a failure. Calling a callback or logging does not itself return.

:::

<span class="notes-section-label">**Common mistake**</span>

Using an outer synchronous catch as a universal asynchronous error handler.

::::

---

### Question 39 {#question-39}

What is the output order? Explain your reasoning.

Level 1 · Code reading

```js
console.log('A');
const p = new Promise(resolve => {
  console.log('B');
  resolve();
});
p.then(() => console.log('C'));
console.log('D');
```

:::: details Show the answer and follow ups

Expected output: A B D C, one label per line.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The promise constructor calls its executor synchronously.** Resolving the promise makes it fulfilled, but registered then callbacks run later as microtasks, after the current synchronous work finishes. Therefore the output is A, B, D and C. A promise has a pending state and then settles once, either fulfilled or rejected.

A then call creates another promise, which lets the returned result or thrown error flow through a chain. Returning a value fulfills the next promise with that value, while throwing rejects it. Returning a promise makes the chain adopt its eventual outcome.

Creating a promise does not automatically move CPU work to another thread. I would use promises to represent completion and error propagation, and check carefully that every asynchronous branch is returned or awaited so the owner can observe its result.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does returning nothing from then do?**</span>

::: details Show follow-up answer

The next promise normally fulfills with undefined. Return the value or promise that the rest of the chain should observe.

:::

<span class="notes-section-label">**Can a promise settle twice?**</span>

::: details Show follow-up answer

No. The first effective settlement wins. Resolving to another promise can leave the outcome pending until that promise settles.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying all code inside a promise runs asynchronously.

::::

---

### Question 40 {#question-40}

What is the output order, and what value does result hold?

Level 1 · Code reading

```js
async function work() {
  console.log('inside');
  await 0;
  console.log('after');
  return 7;
}
const result = work();
console.log('outside');
```

:::: details Show the answer and follow ups

Expected output: inside, outside, after. result is a promise, not the number 7.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**An async function always returns a promise.** It begins executing synchronously until it reaches an await, then its continuation runs later after the awaited value is resolved. Even awaiting an ordinary value introduces that asynchronous continuation.

In this example, work prints inside before it pauses, the caller prints outside, and the continuation prints after. The return value eventually fulfills the promise with seven. Await pauses this function’s execution, not the entire Node process or all other requests. Other ready work can continue, provided no synchronous JavaScript is blocking the thread.

A thrown error inside an async function becomes a rejection of its returned promise. To catch that error at a caller boundary, I await the call within try catch or attach a rejection handler. Simply calling the async function inside a synchronous try block does not observe a later rejection.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does await make CPU loops nonblocking?**</span>

::: details Show follow-up answer

No. Synchronous CPU work still blocks its JavaScript thread. await yields only when execution reaches it.

:::

<span class="notes-section-label">**How would you print the resolved return value?**</span>

::: details Show follow-up answer

Use console.log(await work()), or work().then(console.log), with an appropriate rejection handler.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying await stops the event loop.

::::

---

### Question 41 {#question-41}

What is logged, and when has the work completed?

Level 1 · Code reading

```js
const save = async n => {
  await Promise.resolve();
  console.log('saved', n);
};
[1, 2].forEach(async n => { await save(n); });
console.log('done');
```

:::: details Show the answer and follow ups

Expected output: done, saved 1, saved 2. forEach itself returns undefined.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Array forEach does not collect or await promises returned by its callback.** An async callback therefore starts work that the surrounding function does not wait for, and done can be printed before the saved messages. A failure from one callback also does not automatically reject a promise representing the whole forEach operation.

For sequential processing, I would use a for of loop and await each operation. For independent operations on a small bounded list, I could map to promises and await Promise.all. That runs the operations concurrently rather than one after another.

Promise.all rejects when an input rejects, but it does not cancel the remaining work. For large inputs, I would bound concurrency rather than launch unlimited requests. The correct choice depends on ordering requirements, resource limits and the intended failure policy.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**When would you use allSettled?**</span>

::: details Show follow-up answer

When every input outcome is needed, including failures. It returns fulfillment or rejection records after all inputs settle.

:::

<span class="notes-section-label">**Does Promise.all start the operations itself?**</span>

::: details Show follow-up answer

No. Calling the async functions usually starts their work. Promise.all observes and combines the supplied values or promises.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating forEach as an awaitable asynchronous loop.

::::

---

### Question 42 {#question-42}

What do the two next calls return?

Level 1 · Code reading

```js
function* numbers() {
  yield 2;
  return 4;
}
const it = numbers();
console.log(it.next());
console.log(it.next());
```

:::: details Show the answer and follow ups

Values returned: { value: 2, done: false }, then { value: 4, done: true }.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A generator function returns an iterator instead of running its entire body immediately.** Each next call resumes it until the next yield or until it returns. Yield produces a value with done false; return finishes it with done true.

In this example, creating the iterator prints nothing, the first next produces two, and the second completes with four. A for of loop normally consumes yielded values and does not include the final return value. An async generator combines this resumable structure with asynchronous steps.

Its next method returns a promise, and for await of can consume the values while awaiting them. This is useful for paginated data or streamed results without materializing everything first. It still needs an error and cleanup policy; asynchronous iteration does not by itself guarantee parallel processing or a bounded external producer.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What changes with `async function*`?**</span>

::: details Show follow-up answer

Its iterator next calls return promises. for await of awaits yielded results, allowing asynchronous production between values.

:::

<span class="notes-section-label">**What happens when a consumer breaks out of a loop?**</span>

::: details Show follow-up answer

The loop normally calls the iterator return method when present, allowing generator finally cleanup. External resources still need correct ownership.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming calling a generator immediately executes all its statements.

[Practise the mock follow-up](#question-92).

::::

---

### Question 43 {#question-43}

What does this promise chain log?

Level 1 · Code reading

```js
Promise.resolve(3)
  .then(value => { value * 2; })
  .then(value => console.log(value));
```

:::: details Show the answer and follow ups

Expected output: undefined. Repair the first callback with return value * 2.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Each then creates a new promise whose outcome depends on what its callback returns or throws.** In this example, the first callback computes a value but does not return it, so it implicitly returns undefined. The second callback therefore prints undefined rather than six.

Adding return before the multiplication, or using a concise arrow expression without braces, forwards the result. The same issue is more serious when the missing return belongs to an asynchronous operation: the outer chain can finish before that operation, and its rejection may be detached.

A catch handler can also convert failure into fulfillment when it returns normally. That may be intentional recovery, but returning nothing while merely logging an error can hide failure from the caller. I would trace the value or promise returned by every callback, not just the operations written inside it.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does throwing inside then do?**</span>

::: details Show follow-up answer

It rejects the promise returned by that then. A later rejection handler can observe the error.

:::

<span class="notes-section-label">**What happens after a catch returns a fallback?**</span>

::: details Show follow-up answer

The resulting promise fulfills with the fallback, so later fulfillment handlers continue. Rethrow when the failure should remain a rejection.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming a calculation is automatically returned from a braced arrow body.

::::

<hr class="notes-topic-divider">

## Events and event loop {#events-and-event-loop}

### Question 44 {#question-44}

What is the output order for this event example?

Level 1 · Code reading

```js
import { EventEmitter } from 'node:events';
const bus = new EventEmitter();
bus.on('ready', () => console.log('listener'));
console.log('before');
bus.emit('ready');
console.log('after');
```

:::: details Show the answer and follow ups

Expected output: before, listener, after.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**EventEmitter invokes ordinary registered listeners synchronously when emit is called, in their registration order.** That means this example prints before, listener and after. The event driven design separates an event producer from code interested in the event, but it does not automatically queue listener execution for a future event loop turn.

A listener can start asynchronous work, yet emit does not generally await the listener’s returned promise. I would handle that promise explicitly or choose an appropriate supported rejection policy. The on method registers a continuing listener, once registers one for the next occurrence, and off removes a specific function.

Subscription cleanup matters because listeners can keep objects reachable. Error is a special event: emitting it without an appropriate listener normally throws. EventEmitter is an in process notification mechanism, not durable messaging or automatic delivery between service instances.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How would you remove this listener?**</span>

::: details Show follow-up answer

Keep a reference to the callback, then call bus.off with the event name and that same function.

:::

<span class="notes-section-label">**What happens if a listener throws?**</span>

::: details Show follow-up answer

A synchronous throw normally escapes emit and interrupts remaining synchronous listener execution unless handled. Promise rejections need separate ownership.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling every event callback asynchronous.

::::

---

### Question 45 {#question-45}

What is the output order? Explain your reasoning.

Level 2 · Code reading

```js
console.log('start');
setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
queueMicrotask(() => console.log('micro'));
console.log('end');
```

:::: details Show the answer and follow ups

Expected output: start, end, promise, micro, timer. This ordering works for the stated ESM example.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The synchronous logs execute first, so start is followed by end.** Once that synchronous work finishes, the queued promise reaction and queueMicrotask callback run in the order they were queued, so promise comes before micro.

The timer callback runs later, giving timer last in this example. Microtasks are processed at checkpoints; they are not a separate ordinary libuv phase. Node also has a process.nextTick queue, whose relationship to promise microtasks needs the execution context stated, especially for top level ES modules.

I would avoid applying a memorized CommonJS ordering rule to every ESM example. Recursive microtask scheduling can delay timers and I/O by keeping that queue busy. A zero delay timer is a scheduling threshold rather than a promise to execute immediately or at an exact elapsed time.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How can microtasks starve I/O?**</span>

::: details Show follow-up answer

A continuously refilled microtask queue can prevent the loop from reaching ready I/O callbacks and timers.

:::

<span class="notes-section-label">**Why state the module format before a nextTick trace?**</span>

::: details Show follow-up answer

CommonJS top level execution and ESM evaluation have different scheduling context, which can change nextTick versus promise ordering.

:::

<span class="notes-section-label">**Common mistake**</span>

Putting microtasks into an ordinary event loop phase.

::::

---

### Question 46 {#question-46}

What do libuv and the event loop phases do?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
import { readFile } from 'node:fs';
readFile(new URL(import.meta.url), () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
```

For these callbacks scheduled inside the file I/O callback, immediate precedes timeout.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**libuv provides Node with event loop and asynchronous platform facilities.** At a high level, the loop coordinates ready callbacks through phases including timers, pending callbacks, poll, check and close callbacks. Poll is important for I/O, and check is where setImmediate callbacks run. Some idle and prepare phases serve internal work.

JavaScript callbacks still run on the JavaScript thread, so a long synchronous callback delays everything else on that thread. Some operations, including many file system operations, use libuv’s worker pool; networking commonly relies on operating system readiness rather than one worker per connection.

In modern Node, timers run after poll rather than using the older before and after arrangement. I would describe scheduling guarantees in context: top level setTimeout zero and setImmediate do not have a universal relative order, while an I/O callback provides a useful defined comparison.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does every async operation use the thread pool?**</span>

::: details Show follow-up answer

No. Many file system operations use it; network I/O commonly uses operating system readiness facilities.

:::

<span class="notes-section-label">**What is the close callbacks phase for?**</span>

::: details Show follow-up answer

It runs certain resource close callbacks, such as a socket close event, during resource lifecycle completion.

:::

<span class="notes-section-label">**Common mistake**</span>

Memorizing timeout before immediate as an unconditional rule.

[Practise the mock follow-up](#question-93).

::::

---

### Question 47 {#question-47}

What is the output order in this CommonJS file?

Level 2 · Code reading

```js
// Save as example.cjs
console.log('A');
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('tick'));
console.log('B');
```

:::: details Show the answer and follow ups

Expected output in the stated .cjs context: A, B, tick, promise.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**process.nextTick schedules a callback for Node’s next tick queue, which is processed after the current operation finishes and before the event loop continues.** In this explicitly CommonJS top level example, the synchronous logs run first, then the next tick callback, then the promise reaction.

The output is A, B, tick and promise. This should not be treated as a universal ordering rule for top level ES module execution, which already happens through asynchronous module evaluation. Next tick is also not a normal event loop phase.

Scheduling more next ticks recursively can prevent the loop from reaching I/O, so it is not a safe way to perform unlimited background work. When explaining an output question, I first identify the synchronous statements, then the relevant queues, then state any runtime or module assumptions that affect the answer.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Would the top level ESM order necessarily match?**</span>

::: details Show follow-up answer

No. At top level in ESM, promise microtasks may run before nextTick because module evaluation already uses asynchronous machinery.

:::

<span class="notes-section-label">**How does setImmediate differ?**</span>

::: details Show follow-up answer

setImmediate schedules a check phase callback. nextTick uses a special queue processed before the loop proceeds in the usual callback context.

:::

<span class="notes-section-label">**Common mistake**</span>

Applying the CommonJS nextTick trace unchanged to ESM.

::::

<hr class="notes-topic-divider">

## Core APIs {#core-apis}

### Question 48 {#question-48}

How would you read a file asynchronously and report failure?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
import { readFile } from 'node:fs/promises';
try {
  const text = await readFile('notes.txt', 'utf8');
  console.log(text.length);
} catch (err) {
  console.error(err.code === 'ENOENT' ? 'Missing file' : 'Read failed');
  process.exitCode = 1;
}
```

The result depends on the file. The failure path prints a diagnostic and records failure without forcing immediate termination.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The promise based file API returns a promise for the completed read.** Awaiting it gives me the data, or throws at that await point if the operation rejects. Passing utf8 decodes the bytes into a string; without an encoding I receive a Buffer.

In this example, I catch a missing file separately using its error code and set a nonzero process exit code. For a callback API, the equivalent failure arrives in the first callback argument. A synchronous read blocks the JavaScript thread until it finishes, while an asynchronous read lets other work continue while the read is pending.

However, readFile still loads the whole file into memory. For large files I would consider a stream, and for writes I would await completion before claiming success. Console output is useful for diagnostics, but I avoid logging secrets or treating console timing as a full performance investigation.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**When would readFileSync be reasonable?**</span>

::: details Show follow-up answer

For small startup tasks or simple one shot tools where blocking is acceptable. Avoid blocking a busy request handling thread.

:::

<span class="notes-section-label">**Why can concurrent writes require coordination?**</span>

::: details Show follow-up answer

Asynchronous completion order is not automatic write ordering. Coordinate writers or use suitable atomic storage operations and explicit ownership.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming asynchronous readFile uses bounded memory regardless of file size.

::::

---

### Question 49 {#question-49}

What do the first two logs print? Which result depends on the environment?

Level 1 · Code reading

```js
import path from 'node:path';
import os from 'node:os';
console.log(path.posix.join('/study', 'draft', '..', 'notes.txt'));
console.log(path.extname('notes.txt'));
console.log(os.platform());
```

:::: details Show the answer and follow ups

The first two values are /study/notes.txt and .txt. The final value depends on the operating system.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The path module works with path strings, while the OS module exposes selected operating system information.** Joining path segments normalizes separators and dot segments, but it does not access the file system, prove that a file exists or authorize access to it.

This example uses path.posix so its result is independent of the host platform. It produces /study/notes.txt and then .txt. By contrast, the default path implementation follows the host system’s conventions. resolve produces an absolute path using a working directory when necessary, while basename and extname extract parts.

OS information such as platform or availableParallelism can inform decisions, but I would not automatically create large worker pools from the reported CPU count. In a server, path normalization alone is also not a security boundary: untrusted paths can still escape a permitted location or reach unexpected files.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How does resolve differ from join?**</span>

::: details Show follow-up answer

resolve constructs an absolute path, using the current working directory if needed. join combines and normalizes supplied segments.

:::

<span class="notes-section-label">**Why is normalization insufficient for upload security?**</span>

::: details Show follow-up answer

Normalization does not enforce allowed roots, resolve symlinks safely or authorize access. Validate against the actual file access policy.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming path.join checks existence or prevents directory traversal.

::::

---

### Question 50 {#question-50}

What does this code print? Explain your reasoning.

Level 1 · Code reading

```js
const bytes = Buffer.from('AB', 'utf8');
const view = bytes.subarray(0, 1);
view[0] = 67;
console.log(bytes.toString('utf8'));
```

:::: details Show the answer and follow ups

Expected output: CB. The view and original share storage.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A Buffer represents bytes rather than JavaScript text.** Buffer.from can encode a string or copy supplied byte values, while subarray creates a view onto existing memory. In this example, the view refers to the first byte of bytes, so writing through it changes bytes too.

The byte becomes sixty seven, which is the character C in this UTF eight example, and the output is CB. Buffer.from(bytes) would instead create a separate copy of the bytes. A Buffer’s length counts bytes, so it can differ from a string’s length or its number of visible characters.

This matters when splitting text or calculating protocol sizes. I normally use Buffer.alloc when I need initialized memory. Unsafe allocation can contain old memory until overwritten, so accidentally exposing unwritten bytes is a serious mistake.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How do Buffer.alloc and allocUnsafe differ?**</span>

::: details Show follow-up answer

alloc initializes the bytes. allocUnsafe may expose old memory until every relevant byte is overwritten.

:::

<span class="notes-section-label">**Is Buffer.slice a copying operation?**</span>

::: details Show follow-up answer

For Buffer, slice creates a shared memory view. Use Buffer.from(buffer) when an independent byte copy is intended.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating a Buffer view as an independent copy.

::::

---

### Question 51 {#question-51}

What do the two write calls return?

Level 1 · Code reading

```js
import { StringDecoder } from 'node:string_decoder';
const decoder = new StringDecoder('utf8');
console.log(JSON.stringify(decoder.write(Buffer.from([0xE2, 0x82]))));
console.log(decoder.write(Buffer.from([0xAC])));
decoder.end();
```

:::: details Show the answer and follow ups

The first log is "" and the second is the euro sign.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A text character can occupy several bytes in an encoding such as UTF eight.** Network and file chunks can split at any byte boundary, so decoding each chunk independently can corrupt characters that cross that boundary.

StringDecoder keeps incomplete trailing bytes and combines them with the next chunk before producing text. Here, the first two bytes of the euro sign are incomplete, so the first write returns an empty string. Supplying the third byte completes the character and the second write returns the euro sign.

The end method flushes any remaining decoder state; truncated final input needs an explicit policy if replacement characters are unacceptable. This solves character decoding across chunk boundaries, not application message framing. I still need to decide where records, lines or protocol messages begin and end, and bound any buffered data.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does a decoder identify complete JSON messages?**</span>

::: details Show follow-up answer

No. It handles byte to character decoding. JSON message boundaries require a separate framing or parsing policy.

:::

<span class="notes-section-label">**What if the final bytes are incomplete?**</span>

::: details Show follow-up answer

end flushes remaining state and may produce replacement text. Reject truncated input explicitly when the application requires strict validity.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming chunk boundaries always coincide with character boundaries.

::::

---

### Question 52 {#question-52}

Describe what can happen as this timer example runs. Is an exact log count guaranteed?

Level 1 · Code reading

```js
import { setTimeout as delay } from 'node:timers/promises';
const timer = setInterval(async () => {
  await delay(30);
  console.log('finished');
}, 10);
setTimeout(() => clearInterval(timer), 45);
```

:::: details Show the answer and follow ups

Exact timing and count are not guaranteed. Clearing the interval does not cancel tasks that have already started.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**setInterval schedules repeated callback invocations without waiting for a promise returned by an async callback.** If one invocation takes longer than the interval, several operations can be pending at once even though their JavaScript callbacks do not execute simultaneously on one thread.

In this example, each task waits roughly thirty milliseconds but another invocation is scheduled roughly every ten milliseconds, so work overlaps. I would use a loop or recursive timeout scheduled after completion when the requirement is one operation at a time.

Timer delays are minimum scheduling thresholds, so a busy event loop can delay execution. Timers also affect process lifetime: clear them when their purpose ends, or use unref when appropriate so the timer alone does not keep the process alive. unref does not cancel the timer or guarantee it will run before the process exits.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How would you prevent overlap?**</span>

::: details Show follow-up answer

Schedule the next timeout after the awaited operation finishes, or use a controlled sequential loop with cancellation.

:::

<span class="notes-section-label">**What does unref change?**</span>

::: details Show follow-up answer

The timer alone no longer keeps the process alive. It remains scheduled and may never run if the process exits first.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming async setInterval callbacks run serially.

::::

---

### Question 53 {#question-53}

What values are logged? Explain your reasoning.

Level 1 · Code reading

```js
const url = new URL('https://example.test/search?q=a%2Bb+c');
console.log(url.searchParams.get('q'));
url.searchParams.set('tag', 'node & express');
console.log(url.searchParams.get('tag'));
```

:::: details Show the answer and follow ups

Expected values: a+b c, then node & express.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The URL API parses a structured address, and URLSearchParams handles query parameters without manual string concatenation.** A literal plus sign in a query uses form style decoding, so it commonly represents a space; an encoded plus sign remains a plus.

In this example, the q value becomes a+b c because percent two B decodes to plus and the unescaped plus decodes to space. I would use searchParams.set when building a URL so reserved characters in values are encoded correctly. Encoding a whole URL and encoding one component are different operations.

Double encoding can also change the intended value. Parsing succeeds for many addresses that an application should still reject, so URL construction is not an authorization or outbound request safety policy. I would separately validate the expected protocol, host and other application constraints.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How do encodeURI and encodeURIComponent differ?**</span>

::: details Show follow-up answer

encodeURI preserves URI syntax characters; encodeURIComponent encodes a component value more aggressively. Use URLSearchParams for query values.

:::

<span class="notes-section-label">**Does parsing a URL make fetching it safe?**</span>

::: details Show follow-up answer

No. Apply a separate policy for allowed protocols, hosts and resolved destinations before making an outbound request.

:::

<span class="notes-section-label">**Common mistake**</span>

Concatenating unescaped user input into query strings.

::::

---

### Question 54 {#question-54}

What are streams and why does backpressure matter?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
await pipeline(
  createReadStream('input.txt'),
  createWriteStream('copy.txt')
);
console.log('copied');
```

Assume input.txt exists and copy.txt is disposable. copied is logged only after successful pipeline completion.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A stream processes data incrementally instead of requiring the entire input in memory.** Readable streams produce data, writable streams consume it, duplex streams do both, and transform streams modify data as it passes through. Backpressure lets a slower consumer signal that the producer should slow down.

With manual writes, a false return from write means I should wait for drain before continuing to push more data. The pipeline helper connects streams, coordinates error propagation and handles normal backpressure between them. In this example it copies a file through a streaming connection and resolves when the pipeline completes.

It does not mean every application buffer is bounded automatically: object sizes, custom transforms and concurrent pipelines still need limits. I would also consider cancellation and partial output cleanup when a pipeline fails, rather than announcing success as soon as the streams are created.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does write returning false mean?**</span>

::: details Show follow-up answer

The chunk was accepted into buffering, but the producer should wait for drain before sending more.

:::

<span class="notes-section-label">**How does readFile differ?**</span>

::: details Show follow-up answer

readFile materializes the entire file. A stream can process chunks incrementally and cooperate with a slower consumer.

:::

<span class="notes-section-label">**Common mistake**</span>

Claiming streams make all memory use automatically bounded.

[Practise the mock follow-up](#question-94).

::::

---

### Question 55 {#question-55}

How would you process lines or compress a file without reading everything at once?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
await pipeline(createReadStream('notes.txt'),
  createGzip(), createWriteStream('notes.txt.gz'));
```

Assume the input exists and output is disposable. A readline interface can similarly consume createReadStream through for await.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**For line oriented input, readline provides an interface over a readable stream and can be consumed with asynchronous iteration.** This is useful for command line input or a text file processed one line at a time. I still need to own the input stream, handle errors and close interactive interfaces when their purpose is finished.

For compression, zlib supplies transformations such as gzip and gunzip that can be placed inside a stream pipeline. The example compresses a file incrementally and waits for completion. Compression is not encryption, so it does not hide sensitive content.

Decompression also needs special care because a small compressed input can expand into a very large output. I would bound accepted input, decompressed output and execution time according to the use case. These APIs solve different boundaries: readline identifies lines, while zlib transforms bytes.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What is a decompression bomb?**</span>

::: details Show follow-up answer

A compressed input that expands to excessive output. Bound decompressed size and resource use, not only archive size.

:::

<span class="notes-section-label">**How do you close a readline prompt?**</span>

::: details Show follow-up answer

Call the interface close method when prompting is done. Also manage the lifetime and errors of any owned input stream.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating gzip as encryption or assuming a small archive implies small output.

::::

---

### Question 56 {#question-56}

What is logged here? Explain what that return value means for a producer.

Level 1 · Code reading

```js
import { Writable } from 'node:stream';
const sink = new Writable({
  highWaterMark: 1,
  write(_chunk, _encoding, done) { setTimeout(done, 10); }
});
console.log(sink.write('abc'));
sink.end();
```

:::: details Show the answer and follow ups

Expected output: false. The chunk was accepted into buffering; it should not be resent.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Writable write accepts a chunk into its buffering machinery and returns a boolean that tells the producer whether to continue immediately.** A false result means the producer should stop pushing and wait for drain; it does not mean the chunk was rejected or should be written again.

Ignoring that signal can let memory grow when the producer outruns the destination. In the example, a small high water mark makes the buffering signal easy to observe even for a short write. The exact threshold is a flow control threshold rather than a strict maximum memory limit.

For composed stream transformations, I would normally use pipeline to coordinate backpressure, errors and completion. A custom producer must also handle writable failure and closure so it does not wait forever for a drain event that will never arrive. Finishing writes requires end and an observed completion boundary.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What event allows writing to resume?**</span>

::: details Show follow-up answer

drain indicates that buffered data has reduced enough to resume. Also observe error and closure while waiting.

:::

<span class="notes-section-label">**Is highWaterMark an absolute memory cap?**</span>

::: details Show follow-up answer

No. It is a buffering threshold used for flow control, not a universal maximum for all memory use.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating false as a failed write or continuing to produce unlimited chunks.

::::

<hr class="notes-topic-divider">

## Errors {#errors}

### Question 57 {#question-57}

What happens when this code runs? Explain the error path.

Level 2 · Code reading

```js
async function load() { throw new Error('unavailable'); }
try {
  load();
} catch {
  console.log('caught');
}
```

:::: details Show the answer and follow ups

The catch does not log caught. Repair: await load() in the try block. Do not execute this unchecked rejection in a shared service.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**An async function returns a promise, even when it throws before its first await.** The thrown error rejects that promise rather than escaping as a synchronous throw from the function call. In this example, the try block calls load but does not await or return its promise, so the catch does not observe the rejection.

I would await load inside try catch, or attach a catch handler to the returned promise. Every asynchronous operation needs an owner responsible for its success and failure. Logging an error without deciding whether to rethrow, recover or terminate can leave the caller believing the operation succeeded.

Promise.all also needs an awaited or returned aggregate promise. For callback and event based APIs, I follow their own error channels instead of assuming try catch catches every failure. An unhandled rejection is a defect to repair, not a normal recovery strategy.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What changes with return load()?**</span>

::: details Show follow-up answer

Returning the promise lets a caller await it, but a synchronous catch around return load() still does not catch its later rejection.

:::

<span class="notes-section-label">**Can finally accidentally override a result?**</span>

::: details Show follow-up answer

Yes. A return or throw in a JavaScript finally block can replace an earlier result or error; cleanup should avoid doing that accidentally.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling an async function without observing the returned promise.

::::

---

### Question 58 {#question-58}

Why create a custom Error class instead of throwing a string?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
class MissingItemError extends Error {
  constructor(id, options) {
    super(`Missing item ${id}`, options);
    this.name = 'MissingItemError';
    this.code = 'ITEM_MISSING';
  }
}
const err = new MissingItemError('p7');
console.log(err instanceof Error, err.code);
```

Expected output: true ITEM_MISSING. The message and stack stay internal unless deliberately exposed.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**An Error object carries structured information such as a message, stack and optionally a cause.** A custom subclass can represent a meaningful application failure while preserving ordinary error behavior. In this example, MissingItemError gives the boundary a recognizable type and a stable application code.

The HTTP boundary can map that failure to a not found response without inspecting fragile message text. I keep transport decisions out of reusable business logic where practical, because the same operation might later be called from a command line tool or scheduled job.

The original cause can help internal diagnosis, but it should not automatically be returned to a client. Throwing arbitrary strings loses the standard Error structure and makes handling less consistent. I also avoid using exceptions for every ordinary branch; expected absence can sometimes be represented by an explicit result, depending on the operation’s contract.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does Error cause preserve?**</span>

::: details Show follow-up answer

The underlying failure, so an outer error can add context without losing the original diagnostic relationship.

:::

<span class="notes-section-label">**Where should a domain error become an HTTP status?**</span>

::: details Show follow-up answer

At the transport boundary, such as a controller or error middleware. Reusable business logic should not need Express response objects.

:::

<span class="notes-section-label">**Common mistake**</span>

Matching every failure by its human readable message.

::::

---

### Question 59 {#question-59}

How would you decide whether to recover, retry or stop after an error?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
const policy = {
  INVALID_INPUT: { action: 'reject', retry: false },
  DEPENDENCY_TIMEOUT: { action: 'fail', retry: 'if safe' },
  CORRUPT_STATE: { action: 'stop', retry: false }
};
console.log(policy.INVALID_INPUT.action);
```

The object illustrates a policy decision. It does not implement retries or prove that a timed out operation had no effect.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**I classify an error by its expectedness, impact and whether safe recovery is possible.** Invalid client input should usually fail that request clearly; a temporary dependency failure might justify a bounded retry; corrupted process state may require stopping and restarting the instance.

The criticality matrix in the material is an application policy, not a built in Node API. Before retrying, I check whether the operation is idempotent and whether an earlier attempt may already have produced its effect. I use an overall deadline and limited attempts rather than an infinite loop.

At a process level, an uncaught exception can leave invariants broken, so simply logging and continuing is not a safe default. I would record useful internal context, stop accepting new work and perform bounded cleanup. Public responses should contain stable safe information rather than raw stacks, secrets or database messages.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Can a timed out payment have succeeded?**</span>

::: details Show follow-up answer

Yes. The operation may have committed before its response was lost. Use an idempotency or reconciliation policy before retrying.

:::

<span class="notes-section-label">**Why bound shutdown time?**</span>

::: details Show follow-up answer

A stuck dependency or connection must not keep shutdown waiting indefinitely. Enforce a deadline and a deliberate fallback.

:::

<span class="notes-section-label">**Common mistake**</span>

Retrying every failure or continuing blindly after an uncaught exception.

::::

<hr class="notes-topic-divider">

## HTTP and networking {#http-and-networking}

### Question 60 {#question-60}

Describe an HTTP request and response and show a small Node handler.

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
import { createServer } from 'node:http';
const server = createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end('{"ok":true}');
  }
  res.writeHead(404);
  res.end();
}); // Deliberately not listening here.
```

Creating the server does not bind a port. A separate owner must call listen and later close it.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**HTTP is an application protocol with requests containing a method, target, headers and sometimes a body.** A response contains a status, headers and usually a body. The method expresses the intended operation, while the status reports the result at the HTTP layer.

Content Type tells the receiver how to interpret the representation; JSON parsing is a separate step from receiving bytes. Node’s http module can create a server without Express, and its request and response objects are streams. In the example, the handler accepts one method and path, sends a JSON body and ends the response.

It returns a not found response for other targets. I would also consider body size limits, timeouts and error handling in a real service. HTTP is stateless at the protocol level, but applications can add state through cookies, sessions or other mechanisms.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why must a response end?**</span>

::: details Show follow-up answer

An ordinary response needs a completion boundary. Without ending or delegating correctly, the client can keep waiting.

:::

<span class="notes-section-label">**How are headers different from the body?**</span>

::: details Show follow-up answer

Headers carry metadata such as media type; the body carries the representation bytes. They must agree but are separate parts.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying Express is required for HTTP or that JSON is the protocol itself.

::::

---

### Question 61 {#question-61}

What does this code log? How would you assess the response?

Level 2 · Code reading

```js
// Model a received HTTP 404 without a network request.
const response = new Response('{"error":"missing"}', {
  status: 404, headers: { 'content-type': 'application/json' }
});
console.log(response.ok);
console.log(await response.json());
```

:::: details Show the answer and follow ups

Output: false, then an object with error missing. A real fetch can fulfill with this status.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Fetch distinguishes many transport failures from HTTP status failures.** A response with status four hundred and four still arrived successfully at the HTTP transport level, so fetch normally fulfills with a Response object. It does not automatically throw just because the status is outside the successful range.

In this example, the code should check response.ok or the explicit accepted status before treating the operation as successful. Parsing response.json can fail independently if the body is not valid JSON, and a response body can normally be consumed only once.

I would also define a timeout or cancellation policy and avoid assuming every error response uses JSON. For methods, GET is intended to be safe and PUT and DELETE are idempotent in their intended effects. POST is not generally idempotent, while PATCH depends on the specific operation and contract.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What is the difference between 401 and 403?**</span>

::: details Show follow-up answer

401 means authentication is required or invalid; 403 means the request is understood but permission is denied.

:::

<span class="notes-section-label">**Should a 204 response contain JSON?**</span>

::: details Show follow-up answer

No. A 204 response has no content. Do not expect response.json() to parse an empty body successfully.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming fetch rejects for every 4xx or 5xx status.

::::

---

### Question 62 {#question-62}

How do TCP, HTTP, HTTPS and DNS relate?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
import { lookup, resolve4 } from 'node:dns/promises';
// Network dependent examples, not fixed output exercises.
// await lookup('example.com');
// await resolve4('example.com');
const url = new URL('https://example.com/items');
console.log(url.protocol);
```

The runnable line prints https:. The commented DNS calls differ in resolution path and depend on the environment.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**DNS resolves names to records or addresses, TCP provides an ordered byte stream, and HTTP defines request and response semantics above a transport.** HTTPS protects HTTP using TLS, which provides encryption in transit and verifies the server identity when certificates are validated correctly.

A successful DNS answer does not prove that the destination is reachable or trusted. In Node, dns.lookup follows the operating system name resolution facilities and may use hosts configuration, while dns.resolve queries DNS records through the resolver. TCP does not preserve application message boundaries, so one data event is not necessarily one complete message.

I would keep certificate verification enabled and apply deadlines to clients. TLS does not validate application input or replace authorization. HTTP connection reuse can avoid repeated connection setup, but pools still need limits, queue policies and cleanup when their owner stops.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why not disable certificate checks?**</span>

::: details Show follow-up answer

It removes server identity verification and enables interception risks. Fix the trust configuration instead of bypassing verification.

:::

<span class="notes-section-label">**Does TCP preserve JSON record boundaries?**</span>

::: details Show follow-up answer

No. TCP is a byte stream. One data event may contain part of a message or several messages.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating DNS, TLS and application authorization as the same protection.

::::

---

### Question 63 {#question-63}

For GET /missing, what status and body does this route send?

Level 2 · Code reading

```js
import express from 'express';
const app = express();
app.get('/missing', (_req, res) => {
  res.json({ error: 'NOT_FOUND' });
});
```

:::: details Show the answer and follow ups

GET /missing returns 200 with {"error":"NOT_FOUND"}. Repair with res.status(404).json(...).

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The response status is separate from the JSON body.** Express starts with a successful status unless the handler changes it, so returning an object whose property is named error does not turn the HTTP response into a failure.

In this example, a request to missing receives status two hundred with an error shaped body. A client checking only response.ok can therefore treat the operation as successful. I would set the correct status before sending the body, such as res.status(404).json for a missing resource.

A central error boundary should consistently map known application errors and hide unexpected details. Monitoring and tests should check both status and representation, since either can be wrong independently. I would also distinguish missing routes from exceptions: an unmatched route needs a deliberate not found response, while an actual failure follows the error middleware path.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does response.ok check?**</span>

::: details Show follow-up answer

It is true for statuses from 200 through 299. It does not inspect the body for an error property.

:::

<span class="notes-section-label">**Why test Content-Type too?**</span>

::: details Show follow-up answer

Clients need the representation contract as well as the status. A correct status with the wrong media type can still be a defect.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming an error property determines the HTTP status.

::::

<hr class="notes-topic-divider">

## Express foundations {#express-foundations}

### Question 64 {#question-64}

What does Express add to Node and why separate app creation from listening?

Level 1 · Explain with code

:::: details Show the answer and follow ups

```js
import express from 'express';
export function createApp() {
  const app = express();
  app.get('/health', (_req, res) => res.json({ ok: true }));
  return app;
}
// Separate entry: const server = createApp().listen(3000);
```

Express 5.2.1. Importing this module defines the factory and opens no port.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Express is a web framework that adds routing, middleware composition and response helpers on top of Node’s HTTP capabilities.** Node provides the runtime and networking primitives; application code still provides business rules, validation and storage behavior. Creating an Express app builds a request handler stack, while listen creates or starts the server that owns a port and connections.

Keeping these separate lets a test import and configure an app without unexpectedly opening a network listener. In the example, createApp returns a fresh app instance with one route. A separate server entry would call listen and handle startup and shutdown.

A framework can support a JSON API or server rendered pages; MVC describes separation of model, view and controller responsibilities rather than simply returning JSON. I would choose a framework based on application needs and conventions rather than assuming a benchmark alone determines the right choice.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How does Nest differ in structure?**</span>

::: details Show follow-up answer

Nest supplies modules, controllers, providers and dependency injection conventions. Express exposes a smaller routing and middleware surface.

:::

<span class="notes-section-label">**When should startup print its ready message?**</span>

::: details Show follow-up answer

After the listening callback or event confirms the bind succeeded, and after any required application readiness checks.

:::

<span class="notes-section-label">**Common mistake**</span>

Confusing an Express application with its listening HTTP server.

::::

<hr class="notes-topic-divider">

## Express routing and middleware {#express-routing-and-middleware}

### Question 65 {#question-65}

For GET /items/p7?limit=3, what response does this route send?

Level 2 · Code reading

```js
import express from 'express';
const app = express();
app.get('/items/:id', (req, res) => {
  res.json({ id: req.params.id, limit: req.query.limit });
});
// Request: GET /items/p7?limit=3
```

:::: details Show the answer and follow ups

Response: status 200, JSON {"id":"p7","limit":"3"} with the default query parser.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Route parameters come from matched path segments, query parameters come from the query string, and the body comes from the request payload after suitable parsing middleware.** They are separate sources of untrusted input.

In this example, id is p7 from the path, limit is the query value three, and req.body would depend on the request body and parser rather than either of those values. Express does not automatically convert route parameters to numbers or validate their business meaning.

I would validate the exact accepted shape and values before calling a service. Query data can have unexpected structures, so I would not assume every property is a safe string. Routers let related endpoints share a mount point and middleware. Route registration order matters, and nested routers need mergeParams when they must inherit parent route parameters.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What if limit is repeated?**</span>

::: details Show follow-up answer

With the default simple parser, repeated keys can produce an array. Validate the accepted query shape before using it.

:::

<span class="notes-section-label">**How do named wildcards differ in Express 5?**</span>

::: details Show follow-up answer

Express 5 wildcards are named, such as /*rest. Use /{*rest} when the wildcard must also match the root path.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming query and path values are already validated numbers.

::::

---

### Question 66 {#question-66}

For a JSON POST to /items, what happens in this application?

Level 2 · Code reading

```js
import express from 'express';
const app = express();
app.post('/items', (req, res) => {
  res.json({ name: req.body.name });
});
app.use(express.json({ limit: '16kb' }));
```

:::: details Show the answer and follow ups

Move the parser above the route, then validate body shape before reading its fields.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Express executes matching middleware and handlers in registration order.** The JSON parser must run before the route that needs the parsed body, and the request needs a matching Content Type. In this example, the route is registered before express.json, so the parser has not populated req.body when the handler runs.

Accessing req.body.name can throw, which Express catches as a synchronous handler error. I would register a size limited JSON parser before the routes, then validate the resulting body. Parsing only establishes that JSON syntax was acceptable; it does not prove the shape, allowed fields or business rules are valid.

Every middleware must either finish the response, delegate with next, or deliberately retain ownership until its asynchronous work finishes. If it does none of these, the request hangs. Sending a response and then falling through can also cause later code to send twice.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does parsing establish trust?**</span>

::: details Show follow-up answer

No. Parsing establishes JSON syntax, not allowed fields, types, ownership or permission. Validate the parsed value separately.

:::

<span class="notes-section-label">**What happens when a middleware neither responds nor calls next?**</span>

::: details Show follow-up answer

The request usually hangs unless the middleware deliberately retains ownership and completes it later through a defined asynchronous path.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating middleware order as irrelevant.

[Practise the mock follow-up](#question-95).

::::

---

### Question 67 {#question-67}

For GET /, what is logged and what response is sent?

Level 2 · Code reading

```js
import express from 'express';
const app = express();
app.use((_req, _res, next) => {
  console.log('A'); next(); console.log('C');
});
app.get('/', (_req, res) => {
  console.log('B'); res.send('ok');
});
```

:::: details Show the answer and follow ups

For GET /, logs are A B C and the body is ok.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Calling next delegates to the next matching middleware or handler, but it does not return from the current JavaScript function.** In this example, the first middleware logs A and calls next. The route then logs B and sends its response. Control returns to the first middleware, which continues and logs C.

The order is A, B, C. If the code after next tried to send another response, it could fail because the route already ended the response. I often use return next when delegation should be the last action in that branch.

Similarly, returning after res.send prevents ordinary JavaScript fallthrough within a handler. The response helper itself does not magically stop function execution. This example is synchronous; asynchronous downstream work can change when later actions occur, so I would not generalize its exact stack behavior to every middleware chain.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does next(err) do?**</span>

::: details Show follow-up answer

It enters the error handling path and skips ordinary matching middleware, apart from Express special control strings.

:::

<span class="notes-section-label">**Does res.send stop the current function?**</span>

::: details Show follow-up answer

No. JavaScript continues after it unless you return, throw or otherwise end the control path.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying next is equivalent to return.

::::

<hr class="notes-topic-divider">

## Express errors {#express-errors}

### Question 68 {#question-68}

What does Express error middleware look like and where does it go?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
import express from 'express';
const app = express();
app.get('/broken', () => { throw new Error('private detail'); });
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'INTERNAL_ERROR' });
});
```

GET /broken returns status 500 with a generic JSON error. Keep all four parameters.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Express error middleware has four parameters in the order error, request, response and next.** The four parameter signature distinguishes it from ordinary middleware, even when a parameter is unused. I register it after the routes and other middleware whose errors it should handle.

In Express five, synchronous handler throws and rejections from returned handler promises are forwarded to error handling. The boundary maps known application failures to appropriate responses and hides unexpected internal details. In this minimal example, every failure becomes a generic five hundred response.

If headers have already been sent, I delegate with next(err) so the remaining error handling can deal with the incomplete response. I should not attempt to send a second JSON body. A missing route is not automatically an exception, so a not found handler is normally a separate final ordinary middleware before the error handler.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Where does a JSON 404 handler go?**</span>

::: details Show follow-up answer

After all routes, as terminal ordinary middleware, before the final error middleware. Unmatched routes are not automatically thrown errors.

:::

<span class="notes-section-label">**Should err.stack be sent to a client?**</span>

::: details Show follow-up answer

No. Return stable safe error information; keep stacks and sensitive diagnostic details in controlled internal reporting.

:::

<span class="notes-section-label">**Common mistake**</span>

Using only three parameters or registering error middleware before the failing route.

::::

---

### Question 69 {#question-69}

For GET /task, describe the response and any later behavior.

Level 2 · Code reading

```js
import express from 'express';
const app = express();
app.get('/task', (_req, res) => {
  setTimeout(() => { throw new Error('late failure'); }, 0);
  res.send('ok');
});
```

:::: details Show the answer and follow ups

The client can receive ok before an uncaught timer error. Contrast: an async route that awaits a rejecting promise reaches error middleware.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Express five observes a promise returned by a route or middleware.** An async handler returns such a promise automatically, so an awaited operation that rejects is forwarded to the error middleware. A timer callback started inside a handler is different: its later throw is outside the returned promise chain.

In this example, returning ok ends the request, and the timer can still throw afterwards without being caught by Express’s request error handling. I would avoid detached request work, or explicitly catch and forward callback errors with next while the request is still owned and a response can still be handled.

For a promise operation, I would return or await it. Work intentionally continuing after the response needs its own lifecycle and failure owner. Express’s automatic promise forwarding does not provide cancellation, safe retries or durable background jobs.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Would returning a promise chain fix ownership?**</span>

::: details Show follow-up answer

Yes, if the relevant work belongs to the returned chain. It does not capture an unrelated timer callback automatically.

:::

<span class="notes-section-label">**What if the client disconnects while work continues?**</span>

::: details Show follow-up answer

Business work may continue. Wire supported cancellation explicitly and do not assume closing the connection reverses completed effects.

:::

<span class="notes-section-label">**Common mistake**</span>

Claiming Express 5 catches every asynchronous error created anywhere in a handler.

::::

<hr class="notes-topic-divider">

## Express application design {#express-application-design}

### Question 70 {#question-70}

What belongs in a controller, service and repository?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
// Fragment: app and service are supplied during composition.
app.get('/items/:id', async (req, res) => {
  const item = await service.getById(req.params.id);
  if (!item) return res.status(404).json({ error: 'MISSING' });
  res.json(item);
});
```

Contract: getById resolves to an item or null and rejects on dependency failure. Express 5 observes the handler promise.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A controller translates the transport request into an application call and translates the result into an HTTP response.** A service owns application rules and coordinates the use case. A repository provides the persistence operations the service needs.

In this example, the handler extracts a route identifier and calls an injected service instead of constructing a database connection. The service can then be called by another transport and tested with a small fake repository. That separation only helps when the contracts are clear; moving the same business rule into several layers creates duplication rather than protection.

Configuration and shared dependencies should usually be assembled at startup and passed explicitly. I would not store the current user in a shared service property because concurrent requests could overwrite it. Request specific trusted context should be passed as an argument to the operation.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why inject a repository?**</span>

::: details Show follow-up answer

It makes the required capability explicit and allows tests to supply a contract respecting fake. Real adapter integration still needs checking.

:::

<span class="notes-section-label">**Where should owner checks live?**</span>

::: details Show follow-up answer

The service and persistence contract should enforce the use case access rules using trusted actor context; controllers translate the request.

:::

<span class="notes-section-label">**Common mistake**</span>

Putting every rule in routes or storing request state on a shared singleton.

::::

---

### Question 71 {#question-71}

> ↑ Mixed scope · L1–L2 request validation and middleware; broader security and database concurrency go further.

What does this code print? Would you use this data handling at a request boundary?

Level 2 · Code reading

```js
const body = { name: 'Book', ownerId: 'another-user' };
const record = { ...body, id: 'p7' };
console.log(record.ownerId);
```

:::: details Show the answer and follow ups

Expected output: another-user. A client supplied owner survived the assignment.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A parsed request body is still untrusted data.** Spreading all of its properties into a stored record lets the client choose fields the application may intend to control, such as owner identifiers, roles or internal state. In this example, the attacker supplied ownerId and the code preserves it.

I would define an allowlist of accepted writable fields, validate their types and ranges, and take ownership from trusted authenticated context. Authentication establishes an identity; authorization decides what that identity may do; validation checks the input contract. These are separate checks. TypeScript annotations do not validate incoming JSON at runtime.

I would also map known input errors to safe client responses while keeping unexpected failures internal. If the application supports concurrent edits, the persistence operation may need an atomic version or other concurrency check rather than a read followed by an unprotected write.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why is changing the merge order insufficient?**</span>

::: details Show follow-up answer

It protects only fields explicitly overwritten. Other unexpected or forbidden fields may still pass through; use an allowlist and validation.

:::

<span class="notes-section-label">**How do validation and authorization differ?**</span>

::: details Show follow-up answer

Validation checks the input contract. Authorization checks whether the trusted actor may perform this operation on the target resource.

:::

<span class="notes-section-label">**Common mistake**</span>

Trusting fields simply because JSON parsing or a TypeScript build succeeded.

::::

---

### Question 72 {#question-72}

What does this code print? Is the configuration policy reliable?

Level 1 · Code reading

```js
const raw = '3000junk';
const port = parseInt(raw, 10) || 3000;
console.log(port);
console.log(parseInt('0', 10) || 3000);
```

:::: details Show the answer and follow ups

Both logs are 3000. Validate full syntax and range instead of using this fallback as validation.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Configuration should be read and validated at a clear startup boundary before resources are opened.** parseInt accepts a numeric prefix, so the string three thousand followed by junk still becomes three thousand. The or fallback also replaces any falsy result, including zero, without distinguishing missing input from invalid input.

I would validate the entire string and the permitted range, then convert it to a number. The application may deliberately reject port zero for a configured public service while allowing it for a test owned server; that is an explicit policy rather than an accidental parser outcome.

Missing values can use documented defaults, but present invalid values should normally fail clearly. Passing a validated configuration object to application construction makes behavior easier to test and avoids repeated ambient environment reads. Secret configuration should not be printed as part of startup diagnostics.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why is port 0 useful in tests?**</span>

::: details Show follow-up answer

The operating system assigns an available ephemeral port, reducing fixed port collisions. Read the actual address after listening.

:::

<span class="notes-section-label">**Should an invalid PORT trigger endless retries?**</span>

::: details Show follow-up answer

No. Configuration errors need correction. Fail clearly before accepting traffic instead of retrying an unchanged invalid value.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating a permissive parser plus fallback as complete validation.

::::

---

### Question 73 {#question-73}

Which HTTP methods and statuses would you use for basic CRUD?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
// Fragment: app and service are supplied.
app.post('/items', async (req, res) => {
  const item = await service.create(req.body);
  res.location(`/items/${encodeURIComponent(item.id)}`)
    .status(201).json(item);
});
```

Contract: create validates the allowed input and returns an item with a stable id. A JSON parser runs earlier.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A typical resource API uses POST on a collection to create an item, GET to read, PUT for a complete replacement and PATCH for a defined partial change.** DELETE requests removal. These conventions need an explicit application contract rather than relying on method names alone.

A successful create commonly returns two hundred and one with a Location header identifying the new resource. A successful read normally returns two hundred. A successful delete can return two hundred and four with no response body. Missing resources commonly produce four hundred and four, malformed input four hundred, and conflicting state four hundred and nine.

In the example, the route returns a created item and its location. The service must still validate input and enforce access rules. I would not claim that repeating POST is safe without an idempotency design, or that every PATCH operation is automatically idempotent.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How do PUT and PATCH differ?**</span>

::: details Show follow-up answer

PUT supplies a replacement representation under the resource contract. PATCH describes a partial modification whose repeatability depends on its operations.

:::

<span class="notes-section-label">**Why must a 204 response have no JSON body?**</span>

::: details Show follow-up answer

The status means no content. Send an empty completed response rather than serializing a JSON value.

:::

<span class="notes-section-label">**Common mistake**</span>

Returning 200 for every outcome or sending an error body while leaving a successful status.

::::

---

### Question 74 {#question-74}

How should a small HTTP service start and stop?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
// Fragment: app is an Express application.
const server = app.listen(3000, '127.0.0.1', () => {
  console.log('listening');
});
server.on('error', () => { process.exitCode = 1; });
process.once('SIGTERM', () => { server.close(); });
```

This illustrates lifecycle boundaries, not complete production shutdown. A bounded deadline and other resource owners are omitted explicitly.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Startup should validate configuration, create owned dependencies and report readiness only after the server is listening.** Constructing an app does not prove that its port is available; binding can fail with errors such as address already in use.

Shutdown should stop accepting new requests, allow bounded completion of existing work and close dependencies such as pools, timers and workers. A signal handler needs an owner and a deadline so cleanup cannot hang forever. In this small example, server.close begins normal HTTP shutdown when SIGTERM arrives.

A production owner would also handle close errors, enforce a deadline and close additional resources. Closing the HTTP server does not automatically cancel every business operation or close upgraded connections. I would distinguish liveness from readiness: an endpoint that says the process can respond does not prove every required dependency is ready to serve business traffic.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why avoid immediate process.exit?**</span>

::: details Show follow-up answer

It can interrupt in flight work and buffered output. Stop new work, close resources and let the process finish under a bounded policy.

:::

<span class="notes-section-label">**What if startup fails after opening a database pool?**</span>

::: details Show follow-up answer

Close the acquired pool and any other resources, report startup failure and finish with an unsuccessful exit status.

:::

<span class="notes-section-label">**Common mistake**</span>

Declaring readiness before listen succeeds or assuming server.close owns every resource.

::::

<hr class="notes-topic-divider">

## Framework comparison {#framework-comparison}

### Question 75 {#question-75}

How does NestJS organize requests compared with Express?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```ts
// TypeScript fragment for the Nest 11 companion material.
import { Controller, Get } from '@nestjs/common';
@Controller('health')
export class HealthController {
  @Get()
  read() { return { ok: true }; }
}
```

The mapped route is GET /health once the controller is registered in a bootstrapped module.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Express provides a small middleware and routing surface, while Nest adds an opinionated application structure with modules, controllers, providers and dependency injection.** In Nest, decorators describe metadata such as route mappings, and the dependency injection container supplies configured providers. A controller still handles the transport boundary while a provider can hold reusable application logic.

Middleware can run early in request handling, guards decide whether access is permitted, pipes can validate or transform arguments, interceptors wrap execution, and exception filters map exceptions to responses. These extension points have different jobs, so I would not put every concern in one place.

The small example shows route metadata and a controller method, not a complete running application. A real Nest project needs its module and bootstrap configuration, and TypeScript build settings. I would choose Nest when its conventions help the team manage structure rather than assuming it replaces the need to understand HTTP.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How do guards and middleware differ?**</span>

::: details Show follow-up answer

Middleware handles early request processing. Guards make access decisions with framework execution context before the controller handler.

:::

<span class="notes-section-label">**Why does dependency injection help testing?**</span>

::: details Show follow-up answer

Tests can supply alternative providers with the required contracts without constructing all production infrastructure.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating decorators as runtime input validation or presenting this fragment as a complete app.

::::

<hr class="notes-topic-divider">

## Testing {#testing}

### Question 76 {#question-76}

Review this test. Does it reliably check the promised result?

Level 2 · Code reading

```js
// Jest example
const load = () => Promise.resolve(7);
test('loads a value', () => {
  load().then(value => {
    expect(value).toBe(9);
  });
});
```

:::: details Show the answer and follow ups

Repair with return load().then(...), or an async test and await. The corrected test fails because 7 is not 9.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A test runner must know when the asynchronous behavior under test has finished.** In this example, the test callback returns immediately without returning or awaiting the promise, so the test can complete before the assertion executes. The assertion is deliberately wrong, which makes the ownership defect visible.

I would return the promise chain or make the test async and await the result. In Jest, I can also await an expect resolves or rejects assertion. A useful unit test checks observable behavior at a small boundary, including representative normal, edge and failure cases.

It should not simply reproduce the implementation line by line. Fakes can isolate dependencies, but they must honor the real contract. I also restore mocks and timers and avoid sharing mutable state between tests. A passing test that never observed completion is not evidence that the asynchronous operation behaved correctly.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How do you assert a rejected promise?**</span>

::: details Show follow-up answer

Await expect(operation()).rejects with an appropriate matcher, or return that assertion promise to the test runner.

:::

<span class="notes-section-label">**When is expect.assertions useful?**</span>

::: details Show follow-up answer

It checks that the expected number of assertions actually ran, especially for conditional asynchronous paths. It does not replace awaiting completion.

:::

<span class="notes-section-label">**Common mistake**</span>

Forgetting to return or await asynchronous assertions.

::::

---

### Question 77 {#question-77}

How do unit, integration, contract and end to end tests differ?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
// Jest fragment: baseUrl is supplied by a test-owned server.
const response = await fetch(`${baseUrl}/health`);
expect(response.status).toBe(200);
expect(response.headers.get('content-type')).toMatch(/json/);
expect(await response.json()).toEqual({ ok: true });
```

The fixture must start the app, obtain its actual address and close its server afterwards.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A unit test checks a small behavior in isolation from selected dependencies.** An integration test checks cooperating real components, such as the Express routing stack and application service. A contract test checks the agreed interface between producer and consumer, including data shapes and failure behavior.

An end to end test exercises a representative flow across the deployed or realistically started system. The boundary matters more than the test filename, and teams should state what real components each test includes. In this example, the HTTP assertion checks status, media type and body rather than only testing a controller function directly.

It would be integration coverage when run against a real app stack. A fake database does not prove the real database adapter works. Tests also need isolated state and cleanup of servers, connections and timers so they terminate reliably and do not affect later runs.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does a fake repository fail to prove?**</span>

::: details Show follow-up answer

It cannot prove real queries, constraints, transactions, connection behavior or compatibility with the actual database implementation.

:::

<span class="notes-section-label">**Why test error responses as part of a contract?**</span>

::: details Show follow-up answer

Consumers depend on failure statuses and shapes too. A successful response test cannot establish the error contract.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling a controller-only mock test full HTTP integration coverage.

::::

---

### Question 78 {#question-78}

How do TDD, BDD and performance testing address different concerns?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
// Jest example of a behavior specification.
const total = (price, discount) => price * (1 - discount);
test('applies a ten percent discount', () => {
  expect(total(100, 0.1)).toBe(90);
});
```

This checks one functional behavior. It measures neither HTTP capacity nor production latency.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**TDD is a development cycle: write a failing test for a small behavior, make it pass with a focused change, then improve the design while keeping it green.** BDD emphasizes describing behavior and examples in domain language, often using given when then.

They can support each other, but neither label guarantees useful tests. Performance tests ask how a system behaves under measured conditions. A load test uses expected or planned traffic, while a stress test pushes beyond normal capacity to understand limits and recovery.

I would measure throughput, latency distributions, errors and resource use rather than checking one elapsed time on a developer laptop. Functional tests should avoid fragile timing assertions. In the example, the behavior is a predictable discount calculation, so a deterministic assertion is appropriate; a claim about service scalability would need a separate workload, environment and measurement plan.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why use latency percentiles?**</span>

::: details Show follow-up answer

Averages hide slow requests. Percentiles expose the latency experienced by slower parts of the measured workload.

:::

<span class="notes-section-label">**What does the refactor step protect?**</span>

::: details Show follow-up answer

Existing behavior should remain while implementation structure improves. Passing relevant tests provide feedback during that change.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating code coverage or one fast request as proof of performance.

::::

---

### Question 79 {#question-79}

Review this test setup. Do the assertions and resource lifecycle meet the test contract?

Level 2 · Code reading

```js
// Jest test file.
let timer;
beforeAll(() => { timer = setInterval(() => {}, 1000); });
test('adds', () => { expect(1 + 1).toBe(2); });
```

:::: details Show the answer and follow ups

The assertion passes, but the interval remains active. Add afterAll(() => clearInterval(timer)) so the test releases its resource.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A passing assertion does not close resources created by the test.** A listening server, database pool, interval or background worker can keep the Node process alive after the tests finish. Here, the interval remains active even though the only assertion passes.

I would identify the resource owner and close it in the appropriate cleanup hook, including when setup or assertions fail. For a test server, using port zero avoids fixed port conflicts, and teardown must await server closure. Fake timers and mocks should also be restored so later tests do not inherit altered behavior.

Open handle diagnostics can help find a leak, but forcing the runner to exit hides the underlying lifecycle defect. This matters for isolated validation environments because a process that never finishes can fail a stage even when all visible assertions are green. Cleanup is part of test correctness.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why await server.close completion?**</span>

::: details Show follow-up answer

Cleanup must complete before the test releases its resources. Otherwise connections can remain active or collide with later tests.

:::

<span class="notes-section-label">**What can Jest open handle detection reveal?**</span>

::: details Show follow-up answer

It can point to resources such as servers and timers that remain active. Repair the owner rather than force the process to exit.

:::

<span class="notes-section-label">**Common mistake**</span>

Using forceExit as the normal repair for leaked resources.

::::

<hr class="notes-topic-divider">

## Tools and documentation {#tools-and-documentation}

### Question 80 {#question-80}

How would you debug an async failure or a memory leak?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
// Shell commands, not JavaScript:
// node --inspect-brk=127.0.0.1:9229 server.mjs
// Then attach an inspector and set a breakpoint.
const snapshot = process.memoryUsage();
console.log(snapshot.heapUsed);
```

The heap value depends on execution. Memory snapshots and inspector access are diagnostic capabilities, not public endpoints.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**I start with a reproducible symptom and a hypothesis, then gather evidence at the relevant boundary.** Node’s inspector lets me attach developer tools, set breakpoints and inspect the call stack and local variables. The inspect brk option pauses before application execution, which helps diagnose startup failures.

For async code, I check that promises are awaited or returned and trace the request through the dependency boundary rather than relying only on log order. For a suspected leak, I compare memory behavior across repeated work and inspect retained objects, listeners, timers and caches.

A growing heap alone is not proof of a leak until collection and workload are considered. Remote debugging needs restricted access because an inspector can control the process. I would use a secured tunnel or controlled network path rather than expose the debug port publicly. Diagnosis should preserve secrets and minimize disruption to the running service.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why can a listener retain a large object?**</span>

::: details Show follow-up answer

The registered function remains reachable and its closure may retain the object. Remove the listener and unnecessary references when finished.

:::

<span class="notes-section-label">**Why avoid public inspector binding?**</span>

::: details Show follow-up answer

An inspector can control and inspect the process. Restrict access through a controlled local binding or secure tunnel.

:::

<span class="notes-section-label">**Common mistake**</span>

Equating every memory increase with a leak or relying on logs alone.

::::

---

### Question 81 {#question-81}

What do ESLint, a style guide and JSDoc each contribute?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
import { readFile } from 'node:fs/promises';
/**
 * Read a UTF-8 note. Rejects if the file cannot be read.
 * @param {string} file
 * @returns {Promise<string>}
 */
export function readNote(file) {
  return readFile(file, 'utf8');
}
```

This comment documents the boundary; it does not validate file at runtime or guarantee the path is permitted.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A style guide establishes shared conventions for readable and consistent code.** ESLint applies configured static rules, which can catch selected mistakes and enforce conventions without executing the program. A formatter focuses on layout, a type checker checks declared type relationships, and tests check observed behavior.

These tools complement each other rather than replacing one another. JSDoc describes a JavaScript API close to its implementation, including parameter types, return values and important behavior such as rejection. In this example, the documentation says the function returns a promise for text and can reject when the read fails.

Documentation generators can turn comments into browsable reference pages, but generated output can still be incomplete or wrong when comments drift. I would keep examples and public contracts aligned with actual behavior, and review lint configuration changes rather than disabling a rule globally just to hide a failure.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Can lint prove runtime correctness?**</span>

::: details Show follow-up answer

No. Static rules catch selected patterns; behavior, integration and runtime conditions still require appropriate checks.

:::

<span class="notes-section-label">**What does a documentation generator need from comments?**</span>

::: details Show follow-up answer

Accurate comments and supported tags, plus configuration describing which source files and public APIs to include.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating JSDoc types as runtime validation.

::::

<hr class="notes-topic-divider">

## Design patterns {#design-patterns}

### Question 82 {#question-82}

What are creational patterns and is every factory a Factory Method?

Level 2 · Explain with code

:::: details Show the answer and follow ups

```js
function createReader(repository) {
  return { read: id => repository.find(id) };
}
const reader = createReader({ find: id => ({ id }) });
console.log(reader.read('p7').id);
```

Expected output: p7. This is a simple factory with an injected dependency.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Creational patterns organize how objects are created so callers do not depend unnecessarily on construction details.** A simple factory function can build a configured service and receive its dependencies, as this example does. That is useful, but it is not automatically the classic Factory Method pattern.

Factory Method delegates a construction step through an overridable creator, commonly using subclasses. Abstract Factory creates related families of objects, Builder assembles a complex result through meaningful steps, Prototype creates from an existing example, and Singleton controls a shared instance within a defined scope.

I would choose the simplest construction approach that solves the actual variation. Module caching may produce a shared module instance in one process, but it does not give a single instance across a distributed service. A pattern name should explain a design choice rather than justify extra classes without a concrete need.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**When is Builder useful?**</span>

::: details Show follow-up answer

When creating a complex object through meaningful optional steps improves clarity. A simple options object may be enough for simpler cases.

:::

<span class="notes-section-label">**What scope does a module singleton actually have?**</span>

::: details Show follow-up answer

Usually one cached resolved module instance within one process or loader context. It is not shared memory across service instances.

:::

<span class="notes-section-label">**Common mistake**</span>

Labelling every function that creates an object Factory Method.

::::

---

### Question 83 {#question-83}

What does this code print? Describe the responsibilities of the wrappers.

Level 2 · Code reading

```js
const legacy = { get: () => ({ title: 'Book' }) };
const adapter = { read: () => ({ name: legacy.get().title }) };
let calls = 0;
const traced = { read() { calls++; return adapter.read(); } };
console.log(traced.read().name, calls);
```

:::: details Show the answer and follow ups

Expected output: Book 1. Shape translation belongs to the adapter; counting is added by the decorator.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Adapter changes an existing interface into the interface the caller expects.** Here, the old system returns title, while the caller expects name, so the adapter translates the shape. Decorator adds behavior while preserving the promised interface.

The traced wrapper still offers read and returns the same result, but increments a counter before delegation. The output is Book and one. A facade instead presents a simpler entry point to several components, while a proxy mediates access to another object, for example to control permissions or delay loading.

Bridge separates independently changing dimensions, Composite treats individual items and groups uniformly, and Flyweight shares common data. These are related structural patterns, but their purpose differs. I would inspect what changes for the caller and what responsibility the wrapper owns, rather than identifying a pattern solely because one object wraps another.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How does Facade differ from Adapter?**</span>

::: details Show follow-up answer

Facade simplifies coordination behind one entry point; Adapter translates an existing interface into a different expected interface.

:::

<span class="notes-section-label">**Is a JavaScript Proxy required for the Proxy pattern?**</span>

::: details Show follow-up answer

No. The design pattern can use ordinary wrappers. JavaScript Proxy is a language feature that may support some implementations.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling all wrappers adapters.

::::

---

### Question 84 {#question-84}

What does this code print? Describe how quote chooses its behavior.

Level 2 · Code reading

```js
const normal = weight => weight * 2;
const express = weight => weight * 4;
const quote = (weight, strategy) => strategy(weight);
console.log(quote(5, normal), quote(5, express));
```

:::: details Show the answer and follow ups

Expected output: 10 20. Both supplied functions satisfy the same calculation contract.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Strategy selects an interchangeable algorithm for the same task.** In this example, quote delegates to a supplied pricing function, so changing the function changes the calculation without changing quote. The output is ten and twenty. Observer instead notifies subscribers when something happens, with EventEmitter as a familiar related example.

Chain of Responsibility passes work through handlers, while Command represents an action as a value or object. State changes permitted behavior according to current state; Template Method defines a workflow with replaceable steps. Iterator controls traversal, and Mediator centralizes coordination between components.

Memento stores a state snapshot, Visitor adds operations over a structure, and Interpreter evaluates a defined small language. I would first describe the problem and data flow, then name a pattern when that name makes the design clearer. JavaScript functions often express strategies without a class hierarchy.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How can Observer subscriptions leak?**</span>

::: details Show follow-up answer

Registered callbacks can keep subscribers and captured data reachable after their useful lifetime. Unsubscribe when the owner finishes.

:::

<span class="notes-section-label">**When would State be clearer than many conditionals?**</span>

::: details Show follow-up answer

When allowed behavior varies by explicit state and state transitions are clearer than repeated scattered conditionals.

:::

<span class="notes-section-label">**Common mistake**</span>

Choosing a pattern name before establishing the problem it solves.

::::

<hr class="notes-topic-divider">

## Shared topics and wider follow ups {#shared-topics-and-wider-follow-ups}

### Question 85 {#question-85}

What changes when one application becomes several microservices?

Level 2 · Explain with code · Shared scope

:::: details Show the answer and follow ups

```js
const seen = new Set();
function accept(id) {
  if (seen.has(id)) return 'duplicate';
  seen.add(id);
  return 'accepted';
}
console.log(accept('e1'), accept('e1'));
```

Expected output: accepted duplicate. A Set is not durable or shared protection after restart or across instances.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Microservices separate capabilities into independently operated services, but that moves some calls across a network and introduces distributed failure.** A call can time out even when the remote operation already took effect. Separate data stores also make cross service atomic updates harder, so I need explicit consistency and recovery choices.

The outbox pattern can record an intended event in the same transaction as a local state change, while a saga coordinates steps and compensating actions across services. Consumers often need idempotency because delivery can repeat. Eventual consistency allows temporary disagreement; it does not mean correctness is optional.

During a network partition, a design cannot promise both strong consistency and successful responses from every partition. I would prefer a modular single application until independent ownership, deployment or scaling benefits justify the operational cost. The simple code illustrates duplicate protection only within one running process.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Why use an outbox?**</span>

::: details Show follow-up answer

It records intended publication together with a local database change, reducing the gap between committing state and scheduling its event.

:::

<span class="notes-section-label">**Can a compensating action perfectly undo every effect?**</span>

::: details Show follow-up answer

No. Refunds, emails and external actions may be irreversible or only partially compensatable. Define the actual recovery contract.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming service separation makes local transactions span the whole system.

::::

---

### Question 86 {#question-86}

How do performance, scalability and concurrency differ?

Level 2 · Explain with code · Shared scope

:::: details Show the answer and follow ups

```js
async function calculate() {
  let sum = 0;
  for (let i = 0; i < 1000; i++) sum += i;
  return sum;
}
console.log(await calculate());
```

Expected output: 499500. async changes the return contract, not the thread performing this loop.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Performance concerns how efficiently a workload runs, while scalability concerns how behavior changes as demand and resources increase.** I would measure the bottleneck before selecting a concurrency mechanism. Asynchronous I/O lets pending operations overlap, but CPU intensive JavaScript still blocks its thread.

Worker threads can run JavaScript on other threads with separate isolates; child processes have separate process memory, and fork is a child process mechanism with an IPC channel. Cluster uses multiple processes to serve work. Passing messages between them does not automatically share an ordinary object.

Streams and bounded concurrency can reduce memory pressure, while adding unlimited parallel work can overload a dependency. In the example, all computations happen synchronously even though they are wrapped in async. The surrounding promise structure does not offload the loop. I would consider a bounded worker pool only after establishing that CPU work is the actual problem.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**How does fork differ from worker_threads?**</span>

::: details Show follow-up answer

fork starts another process with IPC support. worker_threads creates threads with separate JavaScript isolates and optional shared memory facilities.

:::

<span class="notes-section-label">**Why limit a worker pool?**</span>

::: details Show follow-up answer

CPU, memory and queue capacity are finite. Too many workers can add contention and overload downstream resources.

:::

<span class="notes-section-label">**Common mistake**</span>

Equating asynchronous functions with background CPU execution.

::::

---

### Question 87 {#question-87}

What does serverless change about a Node handler?

Level 1 · Explain with code · Shared scope

:::: details Show the answer and follow ups

```js
function createHandler(write) {
  return async event => {
    await write(event.id);
    return { ok: true };
  };
}
const handler = createHandler(async id => id);
console.log(await handler({ id: 'job1' }));
```

Expected result: an object with ok true. The stub proves awaiting and propagation, not durable side effects.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Serverless means the platform owns much of the execution infrastructure and invokes application handlers in response to configured triggers.** The application still owns validation, business rules, failures and the semantics of repeated delivery. A handler should return or await the work that determines whether its invocation succeeded.

In this example, awaiting write makes completion and failure visible to the caller. A warm instance may be reused, but memory is not durable storage and different instances do not share ordinary variables. I would not put request specific identity in a mutable global variable.

Retries and duplicate events require an idempotency policy backed by appropriate durable state when effects matter. Cold starts, deadlines, permissions and platform specific event formats are deployment concerns. The function alone is a local adapter; it does not establish a deployed AWS Lambda, Azure Function or Google Cloud function.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What happens if write rejects?**</span>

::: details Show follow-up answer

The returned handler promise rejects because the write is awaited. The invocation owner can observe failure.

:::

<span class="notes-section-label">**Why is an in memory Set insufficient for event deduplication?**</span>

::: details Show follow-up answer

It disappears on restart and is not shared between instances. Durable effects need persistent, atomic duplicate protection where required.

:::

<span class="notes-section-label">**Common mistake**</span>

Starting important unawaited work and returning invocation success immediately.

::::

<hr class="notes-topic-divider">

## Mock runtime and dependencies {#mock-runtime-and-dependencies}

Focused practice from the mock. These questions include relevant extensions beyond the original level chart.

### Question 88 {#question-88}

Assume each subscription is needed only during one completed request. What is logged, and how would you assess this subscription lifetime?

Mock follow-up · Main answer

```js
import { EventEmitter } from 'node:events';
const bus = new EventEmitter();
function attach() {
  const records = new Array(1000).fill('record');
  bus.on('tick', () => records.length);
}
attach();
attach();
console.log(bus.listenerCount('tick'));
```

:::: details Show the answer and follow ups

Output: 2. The bus still owns both callbacks.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A closure can retain data while a reachable callback still needs it.** Here, each callback refers to its own records array. The long lived bus retains both registered functions after attach returns, so the arrays can remain reachable. The log is two; returning from the function does not remove a listener.

This becomes a leak when the subscriptions outlive their intended requests. Closures themselves are useful and are not automatically leaks. I would make subscription ownership explicit, keep the callback reference and return a cleanup function that calls off with that exact callback.

To investigate a real service, I would repeat the request, compare listener counts and inspect retained objects with heap tools. Removing one variable or invoking garbage collection does not repair an object that is still reachable. Cleanup must also cover request failure and cancellation, not only the successful path.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What should cleanup retain?**</span>

::: details Show follow-up answer

The same function object used in on. A newly created arrow is a different listener and will not remove the original.

:::

<span class="notes-section-label">**Would an unreachable reference cycle necessarily leak?**</span>

::: details Show follow-up answer

No. Garbage collection can reclaim unreachable cycles. The problem here is reachability from the still live bus.

:::

<span class="notes-section-label">**Common mistake**</span>

Calling every closure a leak, or expecting garbage collection to free a still reachable listener environment.

Further reading: [Memory diagnosis](./29-development-tools.md).

::::

---

### Question 89 {#question-89}

A package is at 1.4.2. The old format(value) contract stays valid and this optional capability is added. Which release version would you choose and why?

Mock follow-up · Main answer

```js
// New implementation; old calls still return String(value).
export function format(value, { uppercase = false } = {}) {
  const text = String(value);
  return uppercase ? text.toUpperCase() : text;
}
```

:::: details Show the answer and follow ups

Release choice: 1.5.0 under the stated backward compatible contract.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A backward compatible public API addition calls for a minor release.** For a package at one point four point two, the next minor version is one point five point zero. The optional uppercase argument adds a capability while preserving existing calls and their promised behavior.

A compatible bug fix normally increments patch, while an incompatible public API change normally increments major. The public contract includes documented behavior, not just function names or parameter counts. Adding a required argument or changing an existing result could therefore be breaking even if the implementation looks small.

I would identify the contract, describe the change and run the relevant compatibility checks before selecting the version. Semantic versioning communicates the publisher’s compatibility claim; it does not prove that the release contains no regression. Internal implementation changes also do not automatically become minor releases merely because a developer calls them new features.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What if uppercase became required?**</span>

::: details Show follow-up answer

If existing supported calls stopped working, the public API change would be incompatible and normally require a major release.

:::

<span class="notes-section-label">**Is every new internal optimization a minor change?**</span>

::: details Show follow-up answer

No. Classify its effect on the public API and compatibility, not the amount or novelty of internal code.

:::

<span class="notes-section-label">**Common mistake**</span>

Classifying a release by implementation size instead of its effect on the public contract.

Further reading: [Semantic Versioning](https://semver.org/).

::::

---

### Question 90 {#question-90}

For each dependency declaration, state the ordinary release-version range and give an excluded version.

Mock follow-up · Main answer

```json
{
  "dependencies": {
    "alpha": "~1.4.2",
    "beta": "^1.4.2",
    "gamma": "^0.2.3"
  }
}
```

:::: details Show the answer and follow ups

Ranges: alpha >=1.4.2 <1.5.0; beta >=1.4.2 <2.0.0; gamma >=0.2.3 <0.3.0.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A version range describes allowed versions, not the exact installed dependency graph.** Tilde one point four point two accepts releases from one point four point two up to, but excluding, one point five point zero. Caret one point four point two extends that upper bound to two point zero point zero.

For caret zero point two point three, the allowed range stops before zero point three point zero. Caret compatibility rules below one are narrower than the common shorthand about allowing all minor releases. Prerelease matching also has separate rules, so I would state when an example assumes ordinary releases.

The lockfile records the selected graph. A clean npm ci uses that graph rather than upgrading every package to the newest version allowed by its range. When intentionally updating dependencies, I would review the selected versions, changelogs and relevant tests instead of treating a compatible range as a guarantee of correct behavior.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does ~1.4.2 accept 1.5.0?**</span>

::: details Show follow-up answer

No. It permits patch releases within the specified 1.4 minor line, starting at 1.4.2.

:::

<span class="notes-section-label">**What does ~1.4 mean?**</span>

::: details Show follow-up answer

For ordinary releases it means >=1.4.0 <1.5.0. Tilde behavior depends on which version components are supplied.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming npm ci automatically upgrades packages to the newest version allowed by each range.

Further reading: [npm semver ranges](https://github.com/npm/node-semver#ranges).

::::

---

### Question 91 {#question-91}

Which packages are direct or transitive dependencies of this application, and how would you investigate an unexpected installed package?

Mock follow-up · Main answer

```text
application
  -> toolkit
       -> parser
            -> helper
```

:::: details Show the answer and follow ups

Classification: toolkit is direct; parser and helper are transitive dependencies of application.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A transitive dependency is required through another dependency rather than declared directly by the application.** Here, toolkit is direct, while parser and helper arrive through the dependency chain. Both can still execute in the application and affect its behavior or security.

I would inspect the resolved tree with npm ls and ask npm explain why a particular package is installed. The lockfile helps identify actual versions and paths. More than one version can exist when different dependency requirements cannot share one compatible installation.

If a transitive package needs an update, I would first examine the direct dependency that brings it in and look for a compatible maintained release. An override may be useful when its compatibility is understood and tested, but forcing an arbitrary version can break the parent package. Deleting a nested folder manually is not a reproducible dependency fix. The correct term here is transitive, rather than transient.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does npm explain parser show?**</span>

::: details Show follow-up answer

The dependency paths and reasons that brought parser into the installed tree.

:::

<span class="notes-section-label">**Does a transitive dependency appear in package.json?**</span>

::: details Show follow-up answer

Not necessarily in the application’s dependency declarations. Its resolution is normally represented in the lockfile and installed dependency graph.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating an indirect package as irrelevant because it is not directly declared by the application.

Further reading: [npm explain](https://docs.npmjs.com/cli/v11/commands/npm-explain).

::::

---

### Question 92 {#question-92}

What is logged here, and when would this iteration style help with real paginated data?

Mock follow-up · Main answer

```js
let calls = 0;
async function getPage(cursor) {
  calls++;
  return cursor === 0
    ? { rows: ['a', 'b'], next: 1 }
    : { rows: ['c'], next: null };
}
async function* records() {
  let cursor = 0;
  while (cursor !== null) {
    const page = await getPage(cursor);
    yield* page.rows;
    cursor = page.next;
  }
}
for await (const row of records()) console.log(row);
console.log(calls);
```

:::: details Show the answer and follow ups

Output: a, b, c, then 2, each on its own line.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Generators provide values incrementally while preserving execution state between requests for the next value.** An async generator also allows asynchronous work before producing those values. Here, records requests one page, yields its rows, then follows the next cursor until no page remains.

The output is a, b and c on separate lines, followed by two page calls. For a real API, the consumer can process each row without first constructing an array containing every page. This example still buffers one supplied page; it does not establish a universal memory bound for arbitrary producers.

I would use this pattern for paginated APIs, incremental transformations or streamed records when its control flow is clearer than explicit state handling. Iteration is sequential here, not automatic parallelism. Failures reject the relevant iterator operation, and early termination should release owned resources. A real network adapter also needs deadlines, supported cancellation and bounds on page sizes and total work.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does calling records() fetch the first page immediately?**</span>

::: details Show follow-up answer

No. It creates the async iterator. Its body starts when iteration requests a value.

:::

<span class="notes-section-label">**Can the consumer stop early?**</span>

::: details Show follow-up answer

Yes. Breaking from for await closes the iterator through its return protocol when available; the producer must implement any needed resource cleanup.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming async iteration automatically prefetches everything or runs CPU work in parallel.

Further reading: [Async iteration](./05-asynchronous-programming.md).

::::

---

### Question 93 {#question-93}

Explain the main responsibilities in this runtime map. Which work belongs outside libuv?

Mock follow-up · Main answer

```text
JavaScript -> Node APIs and native bindings
                    -> libuv event loop -> OS I/O readiness
                    -> libuv worker pool -> selected native work
V8 executes JavaScript and manages its JavaScript heap.
```

:::: details Show the answer and follow ups

This is a responsibility map, not a fixed sequence or an exhaustive list of libuv C APIs.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**libuv supplies portable event-loop and asynchronous I/O facilities.** Its major areas include the loop and OS polling, a native worker pool, handles and requests, timers, sockets, file operations, selected DNS operations, process and signal support, and threading utilities.

Handles represent longer lived resources such as a timer or TCP server; requests usually represent individual operations. Network waiting commonly uses OS readiness facilities, while many file operations and DNS lookup use the pool. The loop coordinates phases such as timers, pending callbacks, poll, check and close, with idle and prepare serving internal work.

V8 executes JavaScript and manages its JavaScript heap. Promise microtasks and Node’s nextTick handling are not ordinary libuv phases, and libuv’s pool does not automatically execute a CPU heavy JavaScript loop. I would distinguish these boundaries before explaining a scheduling trace or deciding whether a worker thread is needed.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Are worker_threads the libuv pool?**</span>

::: details Show follow-up answer

No. Worker threads run JavaScript in additional isolates. The native pool supports particular runtime operations.

:::

<span class="notes-section-label">**Do all DNS calls use the pool?**</span>

::: details Show follow-up answer

No. dns.lookup follows OS resolution and uses the pool; dns.resolve uses a different asynchronous DNS path.

:::

<span class="notes-section-label">**Common mistake**</span>

Putting V8 execution, promise microtasks or arbitrary JavaScript CPU work inside the libuv worker pool.

Further reading: [libuv design](https://docs.libuv.org/en/v1.x/design.html).

::::

---

### Question 94 {#question-94}

What is printed, and how would you compare this composition with source.pipe(sink)?

Mock follow-up · Main answer

```js
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
const output = [];
const sink = new Writable({
  write(chunk, _encoding, done) {
    output.push(chunk.toString());
    done();
  }
});
await pipeline(Readable.from(['a', 'b']), sink);
console.log(output.join(''));
```

:::: details Show the answer and follow ups

Output: ab, after successful pipeline completion.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Both pipe and pipeline can cooperate with backpressure.** Backpressure controls production when a consumer cannot keep up. With manual writable writes, a false result means the producer should wait for drain; it does not mean that the accepted chunk should be resent.

Pipe connects a readable to a writable and manages normal flow between them, but it does not coordinate every stream failure and cleanup requirement for a larger chain. Pipeline provides a composition boundary for completion, error forwarding and destruction of participating streams on relevant failures. The promise form can be awaited.

Here, the finite readable supplies a and b, the writable collects them and the final log is ab after completion. For real file or HTTP work I would also consider cancellation, partial output and the effect of destroying a destination. In particular, destroying an HTTP response may close its socket before a separate error response can be sent.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What does a bare pipe call not prove?**</span>

::: details Show follow-up answer

That every connected stream error is handled, all resources are cleaned up and the complete operation has been observed as successful.

:::

<span class="notes-section-label">**Does highWaterMark guarantee a total memory cap?**</span>

::: details Show follow-up answer

No. It is a buffering threshold; chunk sizes, object sizes, custom buffering and concurrency also affect memory use.

:::

<span class="notes-section-label">**Common mistake**</span>

Saying that only pipeline supports backpressure, or assuming a pipe call establishes complete error handling.

Further reading: [Node streams](https://nodejs.org/api/stream.html).

::::

<hr class="notes-topic-divider">

## Mock API and middleware choices {#mock-api-and-middleware-choices}

Focused practice from the mock. These questions include relevant extensions beyond the original level chart.

### Question 95 {#question-95}

An endpoint accepts JSON, requires an authenticated actor and validates writable fields. How would you select and order its middleware?

Mock follow-up · Main answer

```js
// Express 5 fragment: app and all named handlers are supplied.
app.use(express.json({ limit: '16kb' }));
app.use(authenticate);
app.post('/items', validateItem, createItem);
app.use(errorHandler);
```

:::: details Show the answer and follow ups

Expected flow: bounded parsing, identity, input validation, operation, then error mapping if needed. No server setup is shown.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**I choose middleware by the required behavior and its place in the request lifecycle.** For ordinary JSON parsing, Express’s built in parser may already meet the need. For another concern, I would assess the package’s contract, maintenance, compatibility with Express five, dependencies and operational cost before adding it.

The shown order parses a bounded body, establishes actor context, validates the accepted fields, then invokes the operation. Expensive parsing may instead belong after an early authentication check when authentication does not need the body. The correct order follows actual dependencies and resource limits, not one universal sequence.

I would test accepted requests, malformed input, denied access and middleware failures. Each middleware must finish the response or delegate correctly; asynchronous work must remain owned. Error middleware belongs after the handlers whose failures it maps. Authentication, input validation and authorization are different concerns, so successful parsing or identity verification does not by itself permit the requested resource operation.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Would you install a package for every concern?**</span>

::: details Show follow-up answer

No. Prefer a suitable built in capability or existing project component when it satisfies the contract.

:::

<span class="notes-section-label">**How would you evaluate an unfamiliar middleware?**</span>

::: details Show follow-up answer

Check its documented behavior, supported framework version, maintenance and dependencies, then verify its normal and failure paths in the actual stack.

:::

<span class="notes-section-label">**Common mistake**</span>

Choosing middleware from popularity alone, without checking its contract, order, compatibility and failure paths.

Further reading: [Express middleware](https://expressjs.com/en/guide/using-middleware.html).

::::

---

### Question 96 {#question-96}

> ↑ Extra topic · REST basics overlap L1–L2; GraphQL selection and resolver concerns are not explicitly classified in the matrix.

A public CRUD API and several clients with different nested data needs are proposed. How would you compare REST and GraphQL for them?

Mock follow-up · Main answer

```text
Resource request:
GET /items/p1

GraphQL request shape:
query { item(id: "p1") { id name owner { displayName } } }
```

:::: details Show the answer and follow ups

These are alternative contract examples. No network request is executed and the GraphQL schema is assumed.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**I choose the API style from client requirements and operational trade-offs.** A resource oriented HTTP API is often straightforward for predictable CRUD, established HTTP semantics and ordinary caching. Clients call defined endpoints whose representations the server controls.

GraphQL provides a schema and lets clients select fields and traverse exposed relationships. That can help clients with different data needs, but it introduces resolver behavior, query cost controls, schema evolution and data fetching concerns such as repeated related lookups. Returning fewer fields is not automatically a faster complete request.

For the public CRUD case I would start by evaluating a conventional HTTP API. For several clients needing changing combinations of nested data, GraphQL may justify its additional machinery. Both still need authorization, validation, bounded work, pagination and observable failures. I would compare representative requests and team capability rather than assume that either style is universally better or that GraphQL replaces the database.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**What is an N+1 data fetching problem?**</span>

::: details Show follow-up answer

Resolving a list causes an additional lookup for each element. Batching or a better query plan may reduce the repeated work.

:::

<span class="notes-section-label">**Does one GraphQL endpoint mean one authorization check is enough?**</span>

::: details Show follow-up answer

No. Access must be enforced for the actual operations, objects and fields exposed by the schema.

:::

<span class="notes-section-label">**Common mistake**</span>

Choosing an API style from a universal performance claim instead of client requirements and operational trade-offs.

Further reading: [GraphQL concepts](https://graphql.org/learn/).

::::

---

### Question 97 {#question-97}

> ↑ Extra topic · gRPC is not explicitly classified in the matrix; treat this as additional mock preparation.

What does this service contract describe, and when would you consider gRPC?

Mock follow-up · Main answer

```proto
syntax = "proto3";
service Catalog {
  rpc GetItem (ItemRequest) returns (Item);
}
message ItemRequest { string id = 1; }
message Item { string id = 1; string name = 2; }
```

:::: details Show the answer and follow ups

Contract: GetItem accepts ItemRequest and returns Item. This schema is not a running client or server.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**gRPC models communication as calls to explicitly defined service methods.** It commonly uses Protocol Buffers for contracts and serialization, with client and server code generated from a service definition. This example defines a GetItem call receiving an identifier and returning an item.

I would consider it for controlled service to service communication, especially when several languages need a shared contract or streaming is useful. gRPC supports unary and streaming call styles. A small public browser API may be simpler with ordinary HTTP resources; browser integration with gRPC needs a compatible approach such as gRPC Web.

I would evaluate clients, deployment infrastructure, observability and contract evolution rather than choose it only for a speed claim. Calls still cross an unreliable network and need deadlines, cancellation, authentication and explicit retry policy. A failed or timed out call does not prove that the server produced no side effect, so retry safety remains an application concern.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Is gRPC the same as GraphQL?**</span>

::: details Show follow-up answer

No. gRPC defines service calls and messages; GraphQL defines a schema through which clients request selected fields.

:::

<span class="notes-section-label">**Why set a deadline?**</span>

::: details Show follow-up answer

A call must not wait indefinitely. The caller needs a bounded result and a policy for unfinished work and possible side effects.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming a generated RPC client removes network failures or makes retries safe for every operation.

Further reading: [gRPC introduction](https://grpc.io/docs/what-is-grpc/introduction/).

::::

<hr class="notes-topic-divider">

## Mock authentication and security {#mock-authentication-and-security}

Focused practice from the mock. These questions include relevant extensions beyond the original level chart.

### Question 98 {#question-98}

> ↑ Beyond L1–L2 · JWT is mapped to Tech Check 3.

What do these illustrative claims represent, and when would you use a JWT rather than a server-side session?

Mock follow-up · Main answer

```json
{
  "sub": "user-7",
  "iss": "https://identity.example",
  "aud": "catalog-api",
  "exp": 2000000000
}
```

:::: details Show the answer and follow ups

This is an illustrative claims object. Its future expiry does not establish authenticity or authorization.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A JWT is a token format for carrying claims between parties.** A commonly used signed JWT has encoded header, payload and signature components. Claims can identify the subject, issuer, intended audience and expiry. The shown object is only an example payload, not a complete token or proof of identity.

A valid signature protects integrity under the selected trust model; a signed payload is not thereby encrypted. Token formats can also support encryption, but that is a separate capability. Anyone receiving an ordinary signed token can generally decode its payload, so I would avoid placing unnecessary sensitive information there.

A JWT may fit independently verifiable short lived API credentials. A server side session may be simpler when a browser application needs centrally controlled session state and revocation. Neither is automatically more secure. Storage, transport, expiry and stolen token handling still matter, and each request must enforce authorization rather than treat possession of arbitrary claims as permission.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Is decoding verification?**</span>

::: details Show follow-up answer

No. Decoding only reads data. Verification must establish the token’s integrity and accepted claims under a trusted policy.

:::

<span class="notes-section-label">**Does a JWT eliminate revocation concerns?**</span>

::: details Show follow-up answer

No. Expiry limits lifetime, but early revocation and changed permissions need a deliberate design.

:::

<span class="notes-section-label">**Common mistake**</span>

Treating a decoded claims object as verified identity, or assuming an ordinary signed payload is secret.

Further reading: [JWT specification](https://www.rfc-editor.org/rfc/rfc7519.html).

::::

---

### Question 99 {#question-99}

> ↑ Beyond L1–L2 · JWT verification extends the Tech Check 3 JWT topic.

What must the verifier contract guarantee before this handler trusts the actor?

Mock follow-up · Main answer

```js
// Fragment: verifyAccessToken is a trusted configured verifier.
async function identify(token) {
  const actor = await verifyAccessToken(token);
  return { actorId: actor.id };
}
```

:::: details Show the answer and follow ups

No verification occurs in this fragment by itself; its safety depends on the supplied verifier contract.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Verification must establish trust before token claims become application identity.** The verifier should use a trusted key source and an explicit permitted algorithm policy, verify the signature and validate the token profile, including issuer, audience and required time claims. It should reject malformed, expired or otherwise unacceptable tokens.

The route must await that operation before using its result. The sample assumes verifyAccessToken returns a checked actor or rejects; it does not show a complete security implementation. Reading an algorithm or key location from an untrusted header must not let an attacker redefine the verifier’s trust policy.

After authentication, the operation still needs authorization for the actual resource and action. I would test invalid signatures, wrong audiences, expired tokens and dependency failures, while keeping tokens and private diagnostic details out of logs. Key rotation and clock tolerance need defined policies rather than ad hoc acceptance rules added whenever a token fails.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Should every token select any signing algorithm it names?**</span>

::: details Show follow-up answer

No. The verifier applies its configured allowed algorithms and compatible key policy; untrusted headers do not define what is acceptable.

:::

<span class="notes-section-label">**Can the verified actor edit every item?**</span>

::: details Show follow-up answer

No. Authentication establishes identity. The service must still check authorization for that item and operation.

:::

<span class="notes-section-label">**Common mistake**</span>

Allowing untrusted token headers to define the verifier’s trust policy.

Further reading: [JWT verification guidance](https://www.rfc-editor.org/rfc/rfc8725.html).

::::

---

### Question 100 {#question-100}

> ↑ Beyond L1–L2 · Broader security practices are mapped to Tech Check 4; database operations also extend into Tech Check 3–Tech Check 4.

An API accepts item updates, fetches a supplied URL and uses database storage. Which security controls would you prioritize?

Mock follow-up · Main answer

```js
// SQL boundary example: id is a bound value, not SQL syntax.
const result = await db.query(
  'SELECT id, name FROM items WHERE id = $1 AND owner_id = $2',
  [itemId, actor.id]
);
```

:::: details Show the answer and follow ups

Fragment assumptions: db is a configured parameter-binding driver; itemId and actor.id are supplied. No database is opened here.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**I begin with the data, trust boundaries and actions the application exposes.** For item updates, I would authenticate the actor, enforce resource ownership and allow only permitted writable fields. Parsing JSON is not validation, and a valid identity does not authorize every operation.

For database operations, I would use parameter binding and appropriate constraints instead of concatenating untrusted text. For an outbound URL feature, I would define allowed destinations and defend against requests reaching internal services. Input sizes, request rates and expensive work need limits so one client cannot exhaust resources.

I would also protect transport, handle secrets deliberately, return safe errors and review direct and transitive dependencies. Browser applications need defenses appropriate to their credential and rendering model, including relevant CSRF and output encoding controls. Security checks should be testable rejection cases, not just a list of installed packages. A clean scanner report or security header middleware cannot prove that business authorization is correct.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does CORS authorize an API caller?**</span>

::: details Show follow-up answer

No. CORS controls selected browser access to responses. Server-side authentication and authorization remain necessary.

:::

<span class="notes-section-label">**Does Helmet replace input validation?**</span>

::: details Show follow-up answer

No. Security headers address different concerns. Validation, authorization and safe storage operations still require application logic.

:::

<span class="notes-section-label">**Common mistake**</span>

Equating a successful JSON parse or valid credential with permission to perform every operation.

Further reading: [OWASP REST security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).

::::

<hr class="notes-topic-divider">

## Mock database choices and transactions {#mock-database-choices-and-transactions}

Focused practice from the mock. These questions include relevant extensions beyond the original level chart.

### Question 101 {#question-101}

> ↑ Beyond L1–L2 · Relational versus NoSQL database choices are mapped to Tech Check 3–Tech Check 4.

How would you choose storage for orders with related items compared with self-contained document records?

Mock follow-up · Main answer

```text
Relational example:
orders:      { id: 10, customer_id: 7 }
order_items: { order_id: 10, sku: "book", quantity: 1 }

Document example:
{ id: 10, customerId: 7, items: [{ sku: "book", quantity: 1 }] }
```

:::: details Show the answer and follow ups

These are alternative illustrative data models, not a claim that either design always outperforms the other.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**I choose a database from its data relationships, access patterns and correctness requirements.** A relational database is often a good starting point when joins, constraints, transactional changes and flexible queries across related records are central. The shown order and item rows make that relationship explicit.

A document database can fit records commonly read and changed together as an aggregate, with a data model shaped around those access patterns. Other NoSQL categories, such as key value or graph stores, solve different problems, so NoSQL is not one uniform product or capability set.

I would compare indexing, query requirements, expected scale, consistency needs and operational experience. Relational systems can support flexible document data, and some NoSQL systems support transactions, so rigid slogans are unreliable. I would validate the actual product’s guarantees and a representative workload, including failure and migration behavior. Choosing a document store does not remove schema design; the application still has an expected data contract.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does NoSQL mean no schema or transactions?**</span>

::: details Show follow-up answer

No. Every application has a data contract, and transaction capabilities depend on the specific database and configuration.

:::

<span class="notes-section-label">**What would you measure first?**</span>

::: details Show follow-up answer

The important reads and writes, their latency and throughput under expected load, query plans or indexes, and behavior during failures.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming every NoSQL database has the same schema, transaction and scaling properties.

Further reading: [Database selection](./17-databases.md).

::::

---

### Question 102 {#question-102}

> ↑ Beyond L1–L2 · Database transactions are mapped to Tech Check 3–Tech Check 4.

What guarantees should the application require when creating an order and its initial item together? Explain ACID using this transaction.

Mock follow-up · Main answer

```sql
-- Illustrative SQL; the tables and constraints are assumed.
BEGIN;
INSERT INTO orders (id, status) VALUES (10, 'draft');
INSERT INTO order_items (order_id, sku) VALUES (10, 'book');
COMMIT;
-- On failure, the client must follow its rollback policy.
```

:::: details Show the answer and follow ups

Expected outcome: commit both inserts, or roll back the transaction on failure. This SQL is not executed here.

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**ACID describes transaction properties, not a substitute for application rules.** Atomicity means the grouped changes commit together or do not remain committed. Consistency means the transaction preserves the required invariants when the schema and application correctly enforce them.

Isolation defines how concurrent transactions can interact; the exact guarantees depend on the selected isolation level. Durability means committed changes survive the failures covered by the database’s persistence guarantees. In this example, the order should not be committed without its required initial item if the second insert fails.

The application must use one transaction context and handle rollback when needed. Merely sending BEGIN and later statements through unrelated pooled connections is not one transaction. I would also check constraints and concurrent behavior: being inside a transaction does not automatically prevent every race at every isolation level. External effects such as sending an email are not rolled back by undoing database writes.

</div>

<span class="notes-section-label">**Follow ups**</span>

<span class="notes-section-label">**Does consistency mean replicas update instantly?**</span>

::: details Show follow-up answer

No. ACID consistency concerns preserved data invariants. Replica consistency and visibility are separate distributed-system concerns.

:::

<span class="notes-section-label">**Does a transaction make an external HTTP call atomic too?**</span>

::: details Show follow-up answer

No. External effects need separate coordination, such as an outbox or a defined compensation and reconciliation policy.

:::

<span class="notes-section-label">**Common mistake**</span>

Assuming every transaction isolation level prevents every race or rolls back external side effects.

Further reading: [PostgreSQL transactions](https://www.postgresql.org/docs/18/tutorial-transactions.html).

::::

<hr class="notes-topic-divider">

## Broader core recap {#broader-core-recap}

Brief revision from the broader syllabus. Each answer has one short follow-up; use the longer foundation or mock questions when more depth is needed.

### Question 103 {#question-103}

Which JavaScript foundations matter most when explaining Node code?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Trace values, scope and invocation before naming a pattern.** Explain primitive values versus object identity, shallow copying, closures and the call rules for ordinary functions and arrows. Then distinguish synchronous work from scheduled callbacks.

I would use one small example and state its module context. A correct prediction should include the mechanism, not only the final value.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does const make an object immutable?**</span>

::: details Show follow-up answer

No. It prevents reassignment of the binding. The referenced object can still be mutated unless its relevant properties are restricted.

:::

::::

---

### Question 104 {#question-104}

What does npm manage, and what should you inspect before changing dependencies?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**npm manages packages and orchestrates project scripts.** package.json describes dependencies, ranges and commands; the lockfile records a resolved dependency graph. Distinguish runtime, development, peer and transitive dependencies.

Before an update, inspect why the package is present, its selected version, compatibility and relevant checks. An install succeeding does not prove that the application builds, works or has no vulnerable dependencies.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**What does npm ci contribute?**</span>

::: details Show follow-up answer

A clean lockfile-based installation that fails when package.json and the lockfile disagree, rather than silently repairing that mismatch.

:::

::::

---

### Question 105 {#question-105}

How do the Node CLI and NVM serve different purposes?

Broader recap · Short answer

```bash
node --version
node --check example.mjs
# With NVM installed: nvm use
```

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The Node CLI runs or inspects a program; NVM selects a Node installation.** node file.mjs runs a script, node --check checks syntax and inspector flags enable debugging. Arguments and environment variables provide configuration.

NVM is a separate version management tool. A project can record its intended runtime in .nvmrc, but developers and CI still need to use that version and verify package compatibility.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does selecting a Node version install project dependencies?**</span>

::: details Show follow-up answer

No. Runtime selection and dependency installation are separate steps. Follow the project’s documented install and build commands.

:::

::::

---

### Question 106 {#question-106}

What should a Node package make explicit before publication?

Broader recap · Short answer

```bash
npm pack --dry-run
```

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A package needs a clear public interface and reproducible published contents.** Define its CommonJS or ESM format, public entry points, dependencies, version and supported runtime. The exports field can control accessible package paths.

Check the packed files, documentation, tests and built artifacts before an authorized registry publication. Do not accidentally ship secrets or rely on a consumer having your development checkout.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**How can you inspect publication contents without publishing?**</span>

::: details Show follow-up answer

Use npm pack --dry-run and review the reported file list. Also verify the actual built entry points and package metadata.

:::

::::

---

### Question 107 {#question-107}

What is the event loop responsible for?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**The event loop coordinates ready asynchronous callbacks.** It does not make an expensive synchronous JavaScript function run in the background. Long callbacks can delay unrelated requests even when their I/O is asynchronous.

Explain the relevant phases and distinguish promise microtasks and nextTick handling from ordinary libuv phases. For ordering questions, state the runtime, module format and scheduling context before claiming an exact sequence.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does a zero-delay timer run immediately?**</span>

::: details Show follow-up answer

No. It becomes eligible after its threshold and still waits for the runtime to reach an appropriate scheduling opportunity.

:::

::::

---

### Question 108 {#question-108}

How do Node events differ from durable messaging?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**EventEmitter notifies listeners within a process.** Ordinary listeners run synchronously during emit; registering an async listener does not make emit await its completion.

Events can separate producers from interested handlers, but they do not supply persistence, cross-process delivery or replay guarantees. The owner must manage subscription cleanup and both synchronous listener failures and any asynchronous work started by a listener.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**What is special about an unhandled error event?**</span>

::: details Show follow-up answer

Emitting error without a suitable listener normally throws. It is not simply ignored as an ordinary event with no subscribers would be.

:::

::::

---

### Question 109 {#question-109}

How would you compare callbacks, promises and async await?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**These are ways to represent and compose completion, not automatic CPU parallelism.** Error-first callbacks report through an argument; promises represent eventual outcomes; async functions return promises and await provides sequential-looking control flow.

Choose explicit completion ownership: return or await important work, handle failures and bound concurrency. For independent tasks, choose the promise combinator whose failure and completion behavior matches the requirement.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does Promise.all cancel unfinished inputs after rejection?**</span>

::: details Show follow-up answer

No. Cancellation requires explicit support and an owner; rejection of the combined promise does not itself stop the underlying operations.

:::

::::

---

### Question 110 {#question-110}

How would you select a Node built in API?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Choose the API for the data boundary and resource lifetime.** Use fs for files, path for path strings, URL for addresses, Buffer for bytes and streams for incremental data. Events and timers coordinate notifications and scheduling.

Check encoding, memory use, completion, failures and cleanup. An asynchronous API can avoid blocking while still buffering a whole result, so asynchronous and bounded-memory are different properties.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**When would a stream be preferable to readFile?**</span>

::: details Show follow-up answer

When incremental processing and consumer flow control matter, especially for large input. The surrounding buffers and concurrency still need suitable bounds.

:::

::::

---

### Question 111 {#question-111}

How would you structure a small web API?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Keep transport translation separate from application rules and persistence.** A controller reads validated request data, a service owns the operation and a repository supplies storage behavior. Compose configured dependencies at startup.

Define methods, statuses, representations, authorization and failure contracts. Start with boundaries that help the actual application; a small service does not automatically need distributed microservices.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Where should a domain failure become an HTTP response?**</span>

::: details Show follow-up answer

At the transport boundary, usually a controller or error middleware. A reusable service should not need an Express response object.

:::

::::

---

### Question 112 {#question-112}

How do DNS, TCP, HTTP and HTTPS fit together?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**These layers answer different questions.** DNS resolves names, TCP provides an ordered byte stream and HTTP defines request-response semantics. HTTPS protects HTTP transport using TLS and validated server identity.

An application still needs appropriate timeouts, response validation and access checks. One TCP data event is not necessarily one complete application message, and a successful HTTP exchange can still carry an error status.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does TLS prove that the requested operation is authorized?**</span>

::: details Show follow-up answer

No. TLS protects the connection and peer identity under its trust model. Application authorization remains a separate decision.

:::

::::

---

### Question 113 {#question-113}

What makes error handling reliable?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Each operation needs an owner that observes completion and failure.** Follow the error channel used by the API: synchronous throw, callback error, rejected promise or event. An outer try catch does not capture an unrelated later callback throw.

Classify expected failures, map safe public responses and keep useful internal context. Recover or retry only under a defined policy; corrupted process state should not be ignored merely because an exception was logged.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Why retain an Error cause?**</span>

::: details Show follow-up answer

It preserves the underlying failure while an outer error adds context. It should not automatically be exposed to a client.

:::

::::

---

### Question 114 {#question-114}

How do you choose a useful test boundary?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**State which components are real and which are replaced.** A unit test isolates a small behavior, integration checks cooperating components, contract tests verify an agreed interface and E2E checks a representative full flow.

Cover important failure cases, await asynchronous assertions and close owned resources. Use performance or load tests for measured workload behavior rather than inferring capacity from passing functional tests.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does high code coverage prove a correct system?**</span>

::: details Show follow-up answer

No. It reports executed code under the tests, not whether assertions, scenarios, integration boundaries or production assumptions are adequate.

:::

::::

---

### Question 115 {#question-115}

How do patterns and principles help application design?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Use a pattern to explain a recurring design problem and its trade-offs.** Creational patterns concern construction, structural patterns connect interfaces and behavioral patterns organize collaboration. Principles such as single responsibility and dependency inversion help keep change boundaries clear.

A small injected function may be sufficient. Introducing classes or naming a pattern does not itself improve a design; check whether the result reduces coupling or duplication without obscuring behavior.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Is every factory function the Factory Method pattern?**</span>

::: details Show follow-up answer

No. A simple factory creates values; the classic Factory Method pattern delegates a construction step through an overridable creator.

:::

::::

---

### Question 116 {#question-116}

> ↑ Mixed scope · Performance and scalability concepts overlap Tech Check 2; fork and clustering are mapped to Tech Check 3.

What would you examine before scaling a high load Node service?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Measure the bottleneck before selecting a concurrency mechanism.** Slow queries, blocked JavaScript, dependency latency and unbounded queues need different repairs. Async I/O overlaps waiting; worker threads can handle suitable CPU work, while child processes and cluster provide process boundaries.

Bound admission and concurrency, monitor latency and errors, and define overload and shutdown behavior. Additional instances also require a deliberate policy for shared state and repeated requests.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does another cluster worker share a normal in-memory session Map?**</span>

::: details Show follow-up answer

No. Workers are separate processes. Shared session behavior needs an appropriate shared store or a deliberately constrained routing design.

:::

::::

---

### Question 117 {#question-117}

What does serverless change for application code?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**A managed platform invokes the handler and owns much of the execution infrastructure.** The application still owns its input contract, permissions, deadlines and side effects. Return or await work that determines whether the invocation succeeded.

Instances may be reused, but memory is not durable or shared across every invocation. Retries require safe repeat handling; background work started just before returning success may not have a reliable completion owner.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**What should a repeated event preserve?**</span>

::: details Show follow-up answer

The application’s intended effect, using durable idempotency or reconciliation where required. Do not assume one delivery or one process instance.

:::

::::

---

### Question 118 {#question-118}

> ↑ Mixed scope · Reachability and memory-leak debugging overlap Tech Check 2; deeper V8 optimization is mapped to Tech Check 4.

What do V8 and garbage collection do, and what do they not guarantee?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**V8 executes JavaScript and manages its JavaScript heap.** Garbage collection reclaims unreachable objects; it cannot free data still reachable through listeners, caches or other live references.

Performance depends on the real workload, allocations and execution behavior. Measure before pursuing optimization details. Native allocations and Buffer storage can also affect process memory outside the ordinary JavaScript heap, so heapUsed alone is not total process memory.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does higher memory use always prove a leak?**</span>

::: details Show follow-up answer

No. Consider workload, collection cycles and retained references. Repeated growth after equivalent completed work needs investigation with suitable memory tools.

:::

::::

<hr class="notes-topic-divider">

## Broader framework recap {#broader-framework-recap}

Brief revision from the broader syllabus. Each answer has one short follow-up; use the longer foundation or mock questions when more depth is needed.

### Question 119 {#question-119}

How would you choose and configure Hapi, Express, Koa, NestJS or Feathers?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Choose framework conventions that fit the application and team.** Express offers a small routing and middleware surface; Nest adds modules and dependency injection; Koa emphasizes composed middleware; Hapi provides configuration and plugin conventions; Feathers organizes service-oriented application APIs.

Check supported runtime versions, integrations and failure behavior. Validate configuration at startup and keep listening separate from application construction. Framework choice does not supply correct business rules automatically.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Must you master every named framework for one comparison?**</span>

::: details Show follow-up answer

No. Explain your primary framework accurately and compare the purpose and trade-offs of alternatives without claiming untested implementation experience.

:::

::::

---

### Question 120 {#question-120}

What determines which route handles a request?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Routing combines the HTTP method, path and registration rules.** Parameters, query values and parsed request bodies are separate input sources. Validate them before using them as application arguments.

Routers group related handlers and middleware, while registration order can affect matching. Follow the framework version’s path syntax rather than copying an old wildcard example blindly.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Are path parameters automatically numbers?**</span>

::: details Show follow-up answer

No. They normally arrive as text. Validate their accepted format and range before converting them.

:::

::::

---

### Question 121 {#question-121}

What contract should ordinary middleware follow?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Middleware must complete the request or delegate under an explicit ownership contract.** It can parse input, attach trusted context, reject access or perform other cross-cutting work. Order follows the dependencies between those tasks.

Calling next does not return from the current function. Avoid hanging requests and double responses, and ensure the framework can observe failures from owned asynchronous work.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does res.send stop the current JavaScript function?**</span>

::: details Show follow-up answer

No. Use an appropriate return or control-flow boundary when later code must not continue.

:::

::::

---

### Question 122 {#question-122}

How does Express 5 centralize request errors?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Four-parameter error middleware receives request failures after the relevant routes.** Express 5 forwards synchronous throws and rejections from returned handler promises. Detached callbacks need their own error ownership.

Map known application failures to safe statuses and representations, hide internal details and delegate when headers have already been sent. Handle unmatched routes separately; absence of a match is not automatically a thrown exception.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**What are the parameter positions?**</span>

::: details Show follow-up answer

Error, request, response and next. Keep all four positions even when a parameter is unused.

:::

::::

---

### Question 123 {#question-123}

How would you optimize a framework application?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Measure the complete request before changing framework code.** Inspect latency, errors, database queries, repeated remote calls, blocking work and serialization. A framework benchmark may not represent the application bottleneck.

Choose a focused change such as a better query, bounded caching, streaming or removing unnecessary work, then measure equivalent behavior again. Caching needs invalidation, access boundaries and limits; it is not automatically a safe universal speedup.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**What should an optimization preserve?**</span>

::: details Show follow-up answer

The required response and failure contracts, authorization and resource limits. A faster response that changes required behavior is not a successful optimization.

:::

::::

<hr class="notes-topic-divider">

## Broader tools and operations recap {#broader-tools-and-operations-recap}

Brief revision from the broader syllabus. Each answer has one short follow-up; use the longer foundation or mock questions when more depth is needed.

### Question 124 {#question-124}

How do a code style guide, linting, formatting and type checking differ?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**These tools check different aspects of maintainable code.** A style guide records conventions, a formatter changes layout, lint rules detect selected static patterns and a type checker checks declared relationships.

Tests verify observed behavior under their fixtures. Keep the checks reproducible through project scripts, and diagnose which gate failed instead of disabling rules or rewriting configuration merely to obtain a green command.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does a TypeScript type validate incoming JSON at runtime?**</span>

::: details Show follow-up answer

No. Untrusted runtime input still requires a validation boundary; a compile-time annotation does not check the received value.

:::

::::

---

### Question 125 {#question-125}

How do JSDoc, OpenAPI and Swagger support documentation?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Document the boundary the reader actually needs to use.** JSDoc describes JavaScript functions and types near the code. OpenAPI describes an HTTP contract such as operations, parameters, schemas and responses. Swagger tools can render or work with that description.

Generated pages are useful only when their source stays accurate. Include failure responses and examples, and verify that the implementation still honors the documented contract.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does generating Swagger UI prove the API follows its schema?**</span>

::: details Show follow-up answer

No. Rendering documentation and validating actual responses are separate activities; contract checks can test the agreement.

:::

::::

---

### Question 126 {#question-126}

> ↑ Beyond L1–L2 · Containers, orchestration and deployment are mapped to Tech Check 3; the Cluster API also appears at Tech Check 4.

How do Docker, Kubernetes, clustering, deployment and IaaS differ?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**They operate at different boundaries.** Docker images package application userspace and dependencies; containers run with isolation controls while sharing a host kernel. Kubernetes manages containerized workloads across machines, including desired replicas and rollout behavior.

Node cluster starts application processes; it is not a Kubernetes cluster. Deployment must supply a reproducible artifact, configuration, health signals and shutdown ownership. With infrastructure as a service, the provider supplies resources such as virtual machines, storage and networking, while the customer still manages substantial OS and application responsibilities.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does adding replicas automatically share in-memory state?**</span>

::: details Show follow-up answer

No. Process and machine boundaries require an explicit shared-state, routing and persistence design.

:::

::::

---

### Question 127 {#question-127}

> ↑ Mixed scope · Debugging and memory leaks are mapped to Tech Check 2; profilers to Tech Check 4 and monitoring tools to Tech Check 5.

How do debugging, profiling and monitoring help diagnose a service?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Debugging inspects a particular failure, profiling measures where resources are spent and monitoring tracks operational signals over time.** Use reproducible requests, relevant logs, latency and resource metrics to form and test a hypothesis.

For memory growth, inspect retained references, listener and timer lifetimes and cache bounds. Compare repeated equivalent work rather than treating one heap measurement as proof. Restrict diagnostic access and avoid exposing secrets in logs or snapshots.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Which tool would help find CPU-heavy code?**</span>

::: details Show follow-up answer

A CPU profile collected under a representative workload, interpreted alongside event-loop delay and request behavior. Do not infer the hottest code from its source length.

:::

::::

<hr class="notes-topic-divider">

## Broader security recap {#broader-security-recap}

Brief revision from the broader syllabus. Each answer has one short follow-up; use the longer foundation or mock questions when more depth is needed.

### Question 128 {#question-128}

> ↑ Mixed scope · Basic authentication middleware overlaps L1–L2; broader authorization mechanisms extend into higher-star topics.

How do authentication and authorization differ?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Authentication establishes who the actor is; authorization decides what that actor may do.** A verified session or token can supply identity, but the operation must still enforce access to its specific resource and action.

Pass trusted actor context to reusable application operations and test denied access as well as success. Do not accept client supplied owner or role fields merely because the request contains a valid credential.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Can an authenticated user read any record whose ID they know?**</span>

::: details Show follow-up answer

No. Knowledge of an identifier is not permission. Check the applicable ownership, role or policy at the operation boundary.

:::

::::

---

### Question 129 {#question-129}

> ↑ Beyond L1–L2 · npm audit and third-party security checks are mapped to Tech Check 4; ordinary dependency maintenance overlaps Tech Check 1.

How do npm audit, npm outdated, npm-check and third-party security services differ?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Dependency freshness, dependency usage and known vulnerability reporting are different checks.** npm audit reports known advisories for the dependency graph; npm outdated reports version availability. npm-check is a third-party tool for dependency maintenance, not a built in npm check command.

Security services may add source analysis, dependency analysis or runtime scanning. Review findings for affected code paths and test a repair; a clean report does not establish that the application’s access rules are correct.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Should every finding trigger npm audit fix --force?**</span>

::: details Show follow-up answer

No. Understand the dependency path and compatibility impact, choose a focused repair and run relevant checks. Forced upgrades can introduce breaking changes.

:::

Further reading: [npm-check project](https://github.com/dylang/npm-check).

::::

---

### Question 130 {#question-130}

> ↑ Beyond L1–L2 · Broader attack prevention falls under security practices mapped to Tech Check 4.

How would you explain OWASP and common attack classes in a Node interview?

Broader recap · Short answer

:::: details Show the answer and follow ups

<div class="notes-core-answer">

<p class="notes-core-answer__title">Core answer</p>

**Explain an attack through the violated boundary and its control.** Injection treats untrusted data as instructions; broken access control permits an unauthorized operation; XSS executes unintended browser content; CSRF abuses a browser’s ambient credentials; SSRF reaches unintended server-side destinations.

Use the relevant controls: parameter binding, resource authorization, contextual output encoding, appropriate CSRF protection and outbound destination policy. OWASP guidance helps organize review, but remembering category names alone does not demonstrate that a particular route is protected.

</div>

<span class="notes-section-label">**Follow up**</span>

<span class="notes-section-label">**Does one validation library prevent every attack?**</span>

::: details Show follow-up answer

No. Syntax and shape validation cannot replace authorization, safe query construction, output encoding or transport and credential policies.

:::

Further reading: [OWASP Node.js guidance](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html).

::::

---
<span class="notes-section-label">**Sources**</span>

Foundation scope follows the [Tech Check requirements](./requirements.md). Additional language practice draws on the [JavaScript](./js-tech-check.md) and [React](./react-tech-check.md) interview files. Mock questions follow the supplied mock topics; broader recaps follow the supplied ungrouped syllabus. These additions do not assign new official star levels.

For deeper study use [packages](./04-package-management.md), [asynchronous programming](./05-asynchronous-programming.md), [event loop](./06-events-and-event-loop.md), [streams](./07-core-apis.md), [testing](./15-testing.md), [frameworks](./16-framework-applications.md), [authentication](./13-authentication-and-authorization.md), [security](./14-security.md), [databases](./17-databases.md), [concurrency](./09-concurrency.md), [serverless](./20-serverless.md), [deployment](./24-deployment.md) and [development tools](./29-development-tools.md).

Official references include [SemVer](https://semver.org/), [npm semver ranges](https://github.com/npm/node-semver#ranges), [libuv](https://docs.libuv.org/en/v1.x/design.html), [Node streams](https://nodejs.org/api/stream.html), [GraphQL](https://graphql.org/learn/), [gRPC](https://grpc.io/docs/what-is-grpc/introduction/), [JWT](https://www.rfc-editor.org/rfc/rfc7519.html), [JWT verification](https://www.rfc-editor.org/rfc/rfc8725.html), [PostgreSQL transactions](https://www.postgresql.org/docs/18/tutorial-transactions.html), [Kubernetes](https://kubernetes.io/docs/concepts/overview/) and [OWASP Node.js guidance](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html).

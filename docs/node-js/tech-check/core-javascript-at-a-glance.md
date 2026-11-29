---
outline: [2, 2]
---

# Core JavaScript at a glance

Recall the three official Tech Check topics before starting Node.js Foundations. The [full Core JavaScript page](./core-javascript.md) also includes an everyday JavaScript refresher, interview-style output questions, expandable revision answers and Codewars links.

## Official Tech Check topics

- [Object references and copies](./core-javascript.md#t26-q01): **Assignment shares the same object.** Spread creates a new outer object, but nested objects can still be shared.
- [Function calls and `this`](./core-javascript.md#t26-q02): **An ordinary function gets `this` from how it is called; an arrow gets it from its surrounding scope.** Use `bind()` or a wrapper to preserve a method's receiver.
- [Closures](./core-javascript.md#t26-q03): **A closure keeps access to its surrounding variables.** Functions from one outer call can share state; separate outer calls create separate local state.

## Everyday JavaScript refresher

- [Values and comparisons](./core-javascript.md#refresher-values): **Use `??` when only null and undefined mean missing.** `||` also replaces zero, false and empty text.
- [Conditions and loops](./core-javascript.md#refresher-loops): **`continue` skips an iteration; `break` leaves the loop; `return` leaves the function.** Keep an accumulator outside the loop when building one result.
- [Functions and callbacks](./core-javascript.md#refresher-functions): **Returning sends a result to the caller; logging only displays it.** A callback's return does not automatically return from its outer function.
- [Array operations](./core-javascript.md#refresher-arrays): **Choose by the output: `map` transforms, `filter` keeps matches, `find` selects the first, and `some`/`every` answer yes/no.** Copy before mutating when you need the original array.
- [Objects](./core-javascript.md#refresher-objects): **Brackets use a computed property name; dot notation uses the written name.** Spread copies an outer object; later properties overwrite earlier ones.
- [Strings and numbers](./core-javascript.md#refresher-strings): **String methods return results; they do not edit the original text.** Convert numeric input deliberately, then validate it.
- [Map and Set](./core-javascript.md#refresher-collections): **A Map stores key/value entries; a Set stores unique values.** Separate objects remain separate identities even when their fields match.
- [Errors and async](./core-javascript.md#refresher-async): **An async call returns a promise.** Await it inside a try block when that catch should handle its rejection.


## Interview refresher

- [Type checks and safe access](./core-javascript.md#refresher-type-checks): **Check the container, then the field type, then its content.** Null and arrays both have typeof `"object"`; optional chaining handles nullish values, not unsuitable field types.
- [Coercion and equality](./core-javascript.md#refresher-coercion): **Loose equality may convert types; truthiness is a different check.** `&&` and `||` return operands, so their result is not necessarily a boolean.
- [Scope and hoisting](./core-javascript.md#refresher-scope): **`let` and `const` cannot be read before initialization; `var` starts as undefined.** A `let` loop gives closures separate iteration bindings, while a `var` loop shares one.
- [Object identity and properties](./core-javascript.md#refresher-properties): **Equal fields do not imply equal object identities, and undefined does not prove a property is missing.** `Object.hasOwn` excludes inherited properties; destructuring defaults replace undefined, not null.
- [Arguments and callbacks](./core-javascript.md#refresher-arguments): **`work` passes a function; `work()` calls it and passes the result.** Defaults apply to undefined; rest collects arguments and spread expands them.
- [Execution order](./core-javascript.md#refresher-execution-order): **Run synchronous work first, then ready microtasks before the timer in the example.** Promise executors run immediately; promise handlers and code after await run later.

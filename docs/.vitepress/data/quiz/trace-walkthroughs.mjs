// One causal walkthrough per program, in the same order as traces.mjs.
// Keep these separate from output fixtures: executing code verifies values,
// while these explanations teach how control reaches those values.
export const traceWalkthroughs = {}
function explain(id, lines) {
  const cases = lines.trim().split('\n').map(line => line.trim())
  if (cases.length !== 10) throw new Error(`Expected ten walkthroughs: ${id}`)
  traceWalkthroughs[id] = cases
}
explain('call-stack', `
outer logs start, calls inner immediately, waits for inner to log, then logs end. Ordinary function calls do not enter a task queue.
The argument value() must finish before show can be called: it logs value and returns result. show prints that result, then the caller prints after.
The return expression calls console.log first, printing return. Returning then skips the rest of run, but does not stop the caller from printing caller.
Both calls print enter. The true argument returns early; the false argument reaches tail. Returning from the first call does not cancel the second.
a logs a and returns a function without calling it. The caller prints middle, then b() invokes that returned function and prints b.
The recursive call with zero runs inside the call with one. Both entry logs happen before the inner out log, then control returns to the outer out log.
wrap prints wrap and invokes fn immediately, printing call. It returns fn, so the subsequent fn() prints call a second time.
run prints try, then attempts to return. Its finally still prints finally before control reaches the caller's end log.
The + operands are evaluated left to right: label('left') logs left and returns it; label('right') does likewise. The outer log prints their concatenation leftright.
make logs make and returns an object. Its run method is then called immediately and prints run, before the final done statement.
`)
explain('lexical-capture', `
read captures the value binding, not a frozen copy of old. The assignment changes that binding before read(), so both logs see new.
Each make call has its own n. a increments its counter to 1, b increments a different counter to 1, and a increments its original counter to 2.
var creates one shared i binding. The loop ends with i equal to 3 before any saved callback runs, so all callbacks and the final log see 3.
let creates a new i binding per iteration. The saved callbacks retain 0, 1 and 2 respectively; the first callback still reads 0 afterward.
The captured x starts at 2. Post-increment returns the current value before increasing it, so consecutive calls return 2 then 3.
read looks up the outer item binding when called. That binding now points to the second object, so both name reads produce second.
make's parameter retains the first object. Reassigning the caller's item does not reassign that parameter, so read sees first while the caller sees second.
read and set close over the same local value. The first read sees a; set changes that binding to b; the second read sees b.
The inner parameter named value shadows the outer one. Calling the returned function with inside prints inside, then the caller prints done.
make stores the argument a in its local saved binding. Reassigning the separate outer value to b leaves saved unchanged, so fn prints a and the caller prints b.
`)
explain('function-receiver', `
obj.read() has obj as its receiver and returns book. Detached fn() has undefined this in strict mode; optional chaining yields undefined instead of throwing.
call supplies a as this and apply supplies b. Neither function remembers a receiver from where it was declared, so the names are a then b.
bind fixes this to the bound object. A later call with a different receiver cannot override it, so both calls return bound.
The arrow captures this from obj.make(). call cannot replace that captured receiver, so both invocations read outer.
obj.inc() uses obj as this, increments n from 1 to 2 and returns 2. The subsequent property read sees the same mutated value.
bind fixes both this and the first argument hello . Supplying another argument does not replace that bound argument, so both results are hello node.
The same ordinary function is called as a.read() and b.read(). Each call supplies its own object as this, producing a then b.
The arrow retains the object receiver, not a snapshot of its name. Changing obj.name is visible to the arrow and to the direct property read.
A strict plain call has undefined this, making the comparison true. call({}) explicitly supplies an object, making the comparison false.
The returned function is ordinary, not an arrow. Each call supplies a new receiver, so the function reads first and then second.
`)
explain('object-aliases', `
a and b refer to the same object. Mutating b.n changes the value read through a, and the identity comparison is true.
Spread creates a separate outer object. Changing b.n leaves a.n equal to 1; a and b are different references.
Spread copies the nested reference without cloning it. Mutating b.nested.n changes the shared nested object, so a reads 2 and nested identity is true.
Reassigning b changes only b's binding. a still points to the first object with n equal to 1; b points to the new object with n equal to 2.
The nested spread creates a separate nested object too. Changing b's nested n leaves a's value at 1 and the nested references compare false.
The parameter receives the same object reference as a. Assigning its n property changes a.n to 3 without adding a new key, so Object.keys contains only n.
Reassigning the local parameter does not reassign a. change returns 3 from its new object, while a.n remains 1.
Properties are applied left to right. The explicit n: 4 comes after spread and overwrites the copied n in b, leaving a.n at 1.
The spread comes after n: 4, so a's n overwrites it with 1. Its name is also copied as a.
structuredClone copies this nested data into separate objects. Changing b.nested.n to 7 leaves a.nested.n at 1.
`)
explain('array-operations', `
push mutates xs by appending 3 and returns the new length, 3. Joining xs afterward prints all three values, not the push return value.
splice removes the element at index 1 and returns an array containing 2. The mutated original now contains 1 and 3.
map returns a new doubled array. The first join uses that new array; the second uses the unchanged original 1,2.
filter returns a new array containing 2 and 3. It does not remove elements from xs, whose length stays 3.
Without a comparator, sort compares string forms. 10 sorts before 2 and 3, and sort mutates xs, making its first element 10.
The numeric comparator sorts ascending by numeric value. sort mutates xs to 2,3,10, so xs[0] is 2.
Reducing length to 1 deletes elements beyond index zero. Joining yields 1, and index 1 no longer exists, so reading it yields undefined.
Assigning index 3 grows length to 4 but leaves holes at 1 and 2. Object.keys lists only existing indexes 0 and 3.
slice returns a new array starting at index 1, containing 2 and 3. The original xs remains 1,2,3.
reverse mutates the original array and returns that same reference. The identity test is true and xs now joins as 2,1.
`)
explain('generator-steps', `
gen() creates an iterator without entering its body, so made prints first. Each next call runs synchronously to a yield: start then a, resume then b.
The first next yields a with done false. The second next reaches return b, whose result has done true; return values are not additional yields.
The first next starts the body; its argument has no suspended yield to receive it. It yields ask. The second next supplies reply to x, which is then logged.
for-of consumes yielded a and b, but omits the generator's final return value c. The caller then prints done.
The first next yields a. return('stop') closes the suspended generator, executes finally to print cleanup, then returns stop to the outer log.
yield* delegates the first two next calls to the array iterator, yielding a then b. The third next finishes delegation and reaches tail.
Creating the iterator does not execute body or yield. Only created and the type of its next method, function, are logged.
After yielding a, throw injects an error at the suspended yield. The generator's catch logs caught; it is not an ordinary next value.
The loop receives a and then breaks. It closes the iterator rather than requesting b, then prints after.
The unlogged first next consumes a. The second next completes with done true and value done. Calling next on the completed iterator yields undefined.
`)
explain('promise-settlement', `
new Promise calls its executor immediately: executor and tail print before sync. resolve stores the result but does not invoke then inline; after the current stack finishes, the reaction prints value.
The first resolve fixes the promise's outcome as first. The second resolve is ignored. The then reaction is a microtask, so sync prints before first.
reject settles the promise as failure; the later resolve cannot change it. After sync, the rejection handler passed to then prints failure.
resolve settles the promise as ok. The later executor throw cannot replace that outcome. sync prints on the current stack, then the queued fulfillment handler prints ok.
The executor logs executor immediately and throws, which rejects its promise. catch runs later as a reaction, so sync prints before oops.
Both then handlers are queued in registration order. Neither runs during registration: sync prints first, then one and two when microtasks run.
The executor stores finish without settling. before prints, finish settles the promise, and after still prints on the same stack. The registered reaction prints settled afterward.
The nested resolved promise represents inner; resolving with it does not call the log inline. sync prints first and the then reaction later receives inner.
catch is a queued reaction, so sync prints first. catch then logs failure and returns fixed, fulfilling the next promise, whose then prints fixed.
The executor logs before, calls resolve and continues to log after: resolve is not return. The caller prints end before the queued then handler prints reaction.
`)
explain('promise-chains', `
Registering then does not run its callback. sync prints first; the first reaction logs a and returns b, which becomes the next reaction's input and is logged later.
After sync, the first reaction logs a but has no return statement. Its promise fulfills with undefined, so the next reaction prints the string undefined.
After sync, the first reaction transforms a into ab without logging. The following then receives that returned value and prints ab.
sync prints before the queued handler throws bad. catch logs that error and returns normally, allowing the following then to print after.
The promise is rejected, so the fulfillment handler printing skip is bypassed. The caller prints sync before catch receives and logs bad.
null is not a callable fulfillment handler, so the value a passes through unchanged. sync prints first, then the final then prints a.
first and second are queued on the already fulfilled p. first queues its downstream third behind second, so after sync the order is first, second, third.
The first reaction returns a promise for b. The next reaction waits for that result and prints b after sync; returning a promise does not log the promise object.
console.log('registered') is an argument expression, so it runs immediately and returns undefined. then receives no callable handler and forwards a, which the final reaction logs after sync.
After sync, the first reaction prints one and returns two. The next prints two; only after it finishes can the last reaction print three.
`)
explain('await-basics', `
run executes immediately until await, printing start. await suspends run, not its caller, so caller prints next. Even awaiting 0 resumes in a later microtask and prints resume.
The async body prints body immediately and returns a promise fulfilled with value. The caller prints caller before the attached then reaction prints value.
The body prints one, then suspends at its first await. caller prints while it is suspended. Each continuation resumes later, printing two then three across the two awaits.
Calling an async function returns a Promise even while it is suspended. The type test prints true immediately; after await completes, the reaction prints value.
The async body prints before immediately, but its throw becomes a rejected returned promise. caller prints before the catch reaction logs bad.
Awaiting the rejected promise suspends run. caller prints first; on resumption the rejection is thrown at await, caught and logged as bad, then tail prints.
child starts immediately and prints child. Awaiting its returned promise suspends run, allowing caller to print. The continuation then logs value and tail.
The async body prints body synchronously. Its returned promise adopts the inner promise's value; the attached then still runs later, after caller, printing value.
An async function with no await still starts immediately and prints body. Its implicit return fulfills its promise with undefined; then logs that value after caller.
before prints, then run suspends at await without logging a yet. after prints on the current stack; the later continuation assigns and logs a.
`)
explain('microtask-fifo', `
queueMicrotask queues micro, and then queues promise; neither callback interrupts top-level code. sync prints first, then the microtasks run in their queued order: micro then promise.
The promise reaction is queued before the queueMicrotask callback. sync runs on the current stack before either, then promise and micro run in that order.
sync prints first. The first microtask prints one and appends three behind the already queued two, giving one, two, three afterward.
After sync, the promise reaction prints one and queues three at the end. The existing microtask two therefore runs before three.
sync runs first. one is queued before the first promise reaction, which prints two and enables its downstream reaction three.
After sync, first-chain one runs and queues third behind the already queued second-chain two. The chain does not run to completion before other ready microtasks.
run logs start immediately, then await queues its continuation before the explicit microtask. sync prints while run is suspended, followed by await then micro.
The explicit micro callback is queued before the async function's await continuation. Both wait for sync to print, then micro runs before await.
After sync, one runs and queues the promise reaction three behind the existing two. Microtasks queued during another microtask join the tail.
sync prints before queued work. first runs, then second and same callback print together: one microtask callback is not interrupted between its ordinary statements.
`)
explain('nexttick-context', `
Top-level CommonJS code prints sync before queued callbacks. Node then drains nextTick before promise microtasks, producing tick then promise.
Registration order across these two different queues does not determine priority. After sync, CommonJS nextTick work runs before the promise reaction, even though the reaction was registered first.
After sync, tick1 runs and queues tick2 in the nextTick queue. That queue drains before promise microtasks, so tick2 precedes promise.
After sync, tick runs first. It queues nested micro behind the already queued micro, so the microtask queue prints micro then nested micro.
sync prints first. The micro callback schedules tick, but nextTick does not interrupt an ongoing microtask drain. second micro runs before the new tick callback.
After sync, promise runs and schedules tick. Its downstream chain is a microtask and runs before Node returns to drain nextTick, so chain precedes tick.
The async function prints async immediately and suspends; top-level sync follows. Node then runs tick before the await continuation prints await.
After sync, both nextTick callbacks drain in order: tick1 then tick2. The promise queued by tick1 waits until that drain finishes, then prints nested promise.
sync prints on the current stack. tick has nextTick priority in this CommonJS context; promise1 and promise2 then run in their microtask registration order.
After sync, the nextTick callback prints tick and same callback without interruption. Only after it returns does the microtask print micro.
`)
explain('rejection-paths', `
sync prints first because catch is a promise reaction. catch logs bad and returns fixed, recovering the chain so the following then logs fixed.
sync prints first; the first catch logs bad and throws again. That throw rejects the next promise, causing the second catch to log again.
sync prints first. The fulfillment callback throws bad; the rejection callback in that same then handles only the input promise, not its sibling's throw. The downstream catch logs bad.
The rejection skips both fulfillment-only callbacks, so neither skip message prints. After sync, catch receives the original bad reason.
The input is fulfilled with ok, so catch is skipped and passes the value through. sync prints first; the following then prints ok.
The catch handles bad and returns undefined implicitly, turning rejection into fulfillment. After sync, the following then prints undefined.
catch returns a rejected promise for replacement, so the chain stays rejected with a new reason. The later catch logs replacement after sync.
After sync, the fulfillment reaction logs ok and returns a rejected promise. The downstream catch receives that rejection and prints bad.
The second argument to then handles the rejection, printing bad and returning ok. The following fulfillment handler prints ok; all reactions occur after sync.
Both handlers observe the same rejected p independently. Handling one branch does not remove the other registration; after sync they print handled and also handled in registration order.
`)
explain('finally-outcomes', `
sync prints before reactions. finally prints cleanup, then preserves the original fulfilled value, so the following then logs value.
The ordinary return from finally does not replace the original fulfillment value. After sync, the following then receives value, not replacement.
After sync, finally prints cleanup and preserves the rejection. catch therefore receives and prints bad.
The throw inside finally replaces the original successful outcome with a rejection. After sync, catch prints cleanup failed instead of value.
Returning fixed normally from finally does not recover the rejection. After sync, catch still receives bad.
finally receives no fulfillment argument, so its x is undefined. After sync it prints undefined, then the following then receives the original value.
The rejected promise returned by finally replaces the original fulfillment. After sync, catch prints other rather than value.
Throwing other in finally replaces the existing bad rejection. The downstream catch runs after sync and receives other.
sync prints first. Each finally runs after its predecessor: one then two. Both preserve the original fulfilled value for the final then.
After sync, catch recovers with fixed. finally prints cleanup without changing that fulfillment, and the final then prints fixed.
`)
explain('async-catch', `
run suspends at await, so sync prints first. The rejected await resumes by throwing bad into the local catch, which logs it before after.
Returning the promise does not await its rejection inside try. The inner catch never runs; the async result adopts the rejection, which the outer catch logs after sync.
return await keeps rejection inside the try boundary. After sync, the local catch logs inner bad and returns fixed; the caller's then logs fixed.
There is no await before the throw, so try, catch and finally all execute before run returns. bad and cleanup therefore print before sync.
The await suspends run, allowing sync first. On resumption the throw exits through finally, which logs cleanup; the caller's catch then logs bad.
The return in finally overrides the pending return from try. The async function fulfills with finally; its then logs that value after sync.
After sync, run resumes, prepares value and executes finally to log cleanup. Only then does its returned promise fulfill and enable the value log.
The awaited rejection reaches catch, which throws again instead of recovering. After sync, the caller's catch receives and prints again.
try prints immediately; await yields so sync prints next. finally runs on resumption, prints finally, awaits again, then prints after cleanup.
Await suspends even for this fulfilled promise, allowing sync first. On resumption success prints and then done; catch is skipped because no rejection occurred.
`)
explain('timer-microtasks', `
setTimeout schedules a callback; it does not pause the script. sync prints first, then the promise microtask, and only afterward can the zero-delay timer print timer.
sync prints before the timer callback. Inside it, timer and tail print on one stack; its queued microtask cannot run until that callback returns, so micro comes last.
After sync the timer prints timer and schedules two callbacks. On return, nextTick drains before promise microtasks, so tick prints before promise.
sync prints before the promise reaction. That reaction prints promise and only then schedules the timer, which runs later and prints timer.
sync prints first. The outer timer logs outer, schedules another timer and continues to tail. The inner timer cannot run inline and prints inner later.
clearTimeout removes the timer before it runs, so cancelled never prints. sync finishes the stack, then the queued microtask prints micro.
sync prints before setImmediate's callback. Inside it, immediate and tail execute before its queued microtask, which prints micro after the callback returns.
sync prints first. The first immediate logs outer and queues another immediate plus a promise reaction. The microtask runs before the next immediate, producing promise then inner.
sync prints before the timer. The async timer callback prints timer then suspends at await; its continuation later prints await.
sync prints first. The microtask prints micro and queues nested, which drains before the immediate phase. immediate prints after both microtasks.
`)
explain('all-settled', `
Promise.all registers work and returns; it does not block the next statement. sync prints first. Once both inputs fulfill, the queued then receives the input-ordered array and joins it as a,b.
The rejected input makes all reject, skipping the success handler. The top-level sync log still runs first; catch later prints bad. Promise rejection does not throw out of this top-level call.
allSettled waits for both inputs and fulfills with outcome records, including the rejection. sync prints first; the later then maps their statuses in input order to fulfilled,rejected.
Even though all([]) is already fulfilled, then never invokes its callback inline. sync prints before the callback receives an empty array and prints its length 0.
all accepts ordinary values as fulfilled inputs. sync runs before the queued then, which receives the ordered values 1 and 2 and joins them as 1,2.
finish settles slow immediately, but does not run all's then inline. sync prints first. The result follows input positions, so slow precedes fast despite fast having fulfilled earlier.
Promise.reject creates an already rejected promise; it does not stop this script. allSettled collects its outcome and returns a promise. Calling then registers a callback rather than waiting for it, so console.log('sync') runs on the current stack. After the stack finishes, promise microtasks process the outcome and run that callback. xs[0] is { status: 'rejected', reason: 'bad' }, so reading reason prints bad. A promise being settled and its handler having executed are different events.
sync prints first. b's already queued reaction then prints still running. all's rejection handler later prints bad; rejecting all does not cancel the other input's already scheduled work.
sync prints first. Once all completes, the first then receives an array and prints a, returning done. That return fulfills the next promise, whose handler prints done.
allSettled([]) gives an empty result, but its then callback is still asynchronous. The script prints sync before the callback stringifies the empty array as [].
`)
explain('race-any', `
sync prints before any reaction. Both inputs are already fulfilled; their reactions are registered in input order, so a settles the race first and is printed.
race follows the first settlement, including rejection. The first input rejects with bad; after sync, the supplied rejection handler prints bad instead of ok.
any ignores the rejection while a fulfillment is available. sync prints first; the fulfilled ok input then determines the aggregate result printed by then.
All inputs reject, so any rejects with AggregateError. After sync, catch joins its errors array in input order as a,b, rather than receiving one successful value.
With no inputs, any has no possible fulfillment and rejects with AggregateError. catch is still a later reaction, so sync prints before AggregateError.
race([]) stays pending indefinitely and never runs its then. The script prints sync, then the explicit microtask prints micro; a pending promise alone does not keep Node alive.
The fast input's reaction is already queued before finish slow. After sync, it settles the race, but the explicit microtask logs finish slow before the race's downstream then logs fast. Settling slow cannot change the winner.
Both fulfillments are already available, so the first registered input wins any. The then reaction still waits until after sync to print first.
sync prints first. The race fulfills with value, its finally logs cleanup, and the following then receives the preserved value.
The only input rejects, so any rejects with AggregateError. After sync, catch reads the first entry of errors and prints bad, not the AggregateError object's name.
`)
explain('event-basics', `
emit invokes both listeners immediately in registration order. one and two print before emit returns and the caller reaches after; EventEmitter is not automatically asynchronous.
The first emit calls once then always. once removes its registration after its first delivery, so the second emit prints only always.
Emitting none finds no listener and returns false. Emitting go calls its listener synchronously, printing listener before the surrounding console.log prints emit's return value true.
off removes the exact fn registration. emit finds no listeners and returns false without printing called; the next statement prints end.
The listener prints listener synchronously. Its returned value is ignored by emit, which returns the boolean true because a listener existed.
prependListener inserts its callback ahead of the earlier registration. The single emit therefore prints first then last, regardless of registration timing.
removeAllListeners empties the go registrations. listenerCount reports 0 and emit reports false; the removed callback never prints one.
before prints, emit immediately passes payload to the listener, and after prints only once that listener returns.
An ordinary EventEmitter listener is called with the emitter as this. It prints true during emit, before the caller prints after.
Registering the same function twice creates two registrations. One emit calls both, printing same twice, and listenerCount remains 2.
`)
explain('buffer-values', `
The UTF-8 bytes for hi are 0x68 and 0x69. Buffer length counts those two bytes, and hexadecimal encoding joins their representations as 6869.
Bytes 65 and 66 decode to AB. Numeric indexing reads the first raw byte, 65, rather than the string A.
é occupies two bytes in UTF-8 but one UTF-16 code unit in this JavaScript string. Buffer length is 2 while the string length is 1.
alloc creates two bytes filled with decimal 65. Both decode as A, giving AA, while length counts the two bytes.
Buffer.from(a) copies the bytes. Updating the copy to 9 leaves the original first byte at 1; reading the copy yields 9.
subarray creates a one-byte view sharing a's storage. Writing 9 through b changes a[0], while b.length is just the view's length 1.
UTF-8 encodes é as two bytes, c3 a9. byteLength reports 2 and base64 encoding of those bytes is w6k=.
concat creates a buffer with both inputs' bytes in order, giving abcd. It does not modify a, which still decodes to ab.
The hex input 4142 represents bytes 0x41 and 0x42, which decode to AB. Its byte length is 2, not the four characters in the encoded input.
fill writes 7 into all three allocated bytes. Spreading the buffer yields those numbers in order, and isBuffer confirms the instance is a Buffer.
`)
explain('commonjs-values', `
exports initially aliases module.exports, so assigning name mutates the exported object. Reassigning exports later changes only the local binding: module.exports keeps first while exports reads second.
Replacing module.exports leaves exports pointing to the old object. Writing through the old alias does not change the new export, giving new then old alias.
Both names still refer to the same object. Updating module.exports.name to b overwrites the property previously written through exports, so both reads yield b.
CommonJS exports may be a function. typeof reports function, then invoking the exported function returns call for the next log.
hidden is a module-local declaration, not an exported property. The first read yields undefined; the explicitly exported visible property yields shown.
The chained assignment makes both bindings reference the new object. Mutation through exports is visible through module.exports, and their identity comparison is true.
saved retains the old exported object. Replacing module.exports does not mutate saved, so saved.value is old and the new exported value is new.
module.exports now holds a string, so its type is string. The separate exports binding still refers to the original object and has type object.
Spread creates a new outer object but shares nested. Mutating copy.nested changes the exported nested value to b, while outer identity is false.
Both assignments mutate the original shared export object. Its keys appear in insertion order first,second, and exports still equals module.exports.
`)
explain('object-descriptors', `
defineProperty defaults enumerable to false, so Object.keys omits hidden and has length 0. Direct access still reads its stored value 1.
freeze affects only the outer object. Its nested object remains mutable, so n becomes 2 and isFrozen on that nested object is false.
Spread reads x.value, executing the getter and printing getter. It stores the returned 3 as a normal data property on y, so y's descriptor has no get field.
seal prevents adding or deleting properties but leaves this existing writable property mutable. a becomes 2, while the sealed object is not extensible.
preventExtensions blocks new properties but does not make the existing a nonconfigurable. Deleting a succeeds, so both the membership and extensibility checks are false.
The explicit enumerable flag makes a appear in Object.keys. Omitted writable defaults to false even though its value is readable.
Strict-mode assignment to a frozen property throws TypeError, caught and logged. The failed assignment leaves a equal to 1.
Object.keys lists only the own enumerable property own. Ordinary property lookup can still find inherited through the prototype and reads 1.
Object.keys omits symbol keys, listing only a. getOwnPropertySymbols separately finds the single symbol property.
Changing enumerable to false hides a from Object.keys without deleting it. The key count becomes 0 while direct access still returns 1.
`)
explain('coercion-control', `
An array object is truthy even when empty, so Boolean([]) is true. The empty string is falsy, so its conversion is false.
Logical OR uses fallback for any falsy left operand, including 0. Nullish coalescing replaces only null or undefined, so it preserves 0.
OR replaces the falsy empty string with fallback. Nullish coalescing preserves the empty string, producing a genuinely empty output line on the second log.
false short-circuits &&, so run is never called and called never prints. The outer log prints false, then the next statement prints end.
true allows the right operand of && to execute. run logs called and returns value; the outer log prints value, then end prints.
null triggers the nullish fallback. false is not null or undefined, so the second expression preserves and logs false.
The plus operator with a string concatenates, producing 21. Subtraction converts the numeric string to a number, producing 1.
Number.isNaN does not coerce its argument: the string no is not NaN. Number('no') produces NaN, which the second check recognizes.
Object.is treats NaN as equal to itself, producing true. Strict equality follows a different rule and NaN === NaN is false.
Optional chaining stops on null and returns undefined without reading name. The second expression then replaces that undefined with missing using ??.
`)
explain('collection-identity', `
The distinct objects a and b are different keys despite identical contents. m.get(b) is undefined, while m.get(a) finds a.
Updating an existing Map key changes its value without moving its insertion position. Keys remain a,b, and a now maps to 3.
Deleting a removes its insertion position. Re-inserting it places it after b, giving b,a with two entries.
Set stores unique values, so repeated 1 is collapsed. Its size is 2 and iteration gives 1,2 in insertion order.
Each object literal creates a distinct identity. The Set has two entries, but the new object passed to has is neither entry, so the membership test is false.
Mutating a key's properties does not change its object identity. The same key still retrieves value and the Map still has one entry.
Numeric 1 and string '1' are distinct Map keys. Size is 2 and looking up the numeric key retrieves number.
Set uses SameValueZero comparison, which treats NaN values as the same entry. Size is 1 and has(NaN) is true.
The first delete finds and removes a, returning true. The second finds no such entry and returns false; delete returns success, not the removed value.
WeakMap supports lookup by the retained object key, returning value. It has no keys method, so the type of m.keys is undefined.
`)
explain('event-mutations', `
emit starts the async listener immediately, printing start. await suspends only that listener; emit returns without waiting, so after emit prints before resume.
The first emission uses its existing listener list, so removing second during first does not prevent second in that emission. The next emit sees the removal and calls only first.
The once listener prints once and adds a listener for future emissions. It does not run that new listener in the current emission; between prints before the next emit prints added.
The a listener calls emit('b') synchronously in its middle. b's listener finishes before a resumes, producing a start, b, a end.
A registered error listener handles the emitted Error immediately and prints its message handled. No exception escapes, so after prints next.
Emitting error without a listener throws the supplied Error synchronously. The surrounding catch prints caught and the caller then reaches after.
The first listener logs one and throws. That throw interrupts emit before the second listener, so two never prints; the surrounding catch logs stop.
Two registrations exist for fn, but off removes only one matching registration. The remaining one prints same and listenerCount reports 1.
The first listener only schedules a microtask. The second prints sync listener immediately, then the caller prints after; micro waits for the current stack to finish.
once removes its registration before invoking the callback. Its nested emit finds no listener and does not recurse. The original emit returns true and the final listener count is 0.
`)
explain('iteration-control', `
The first iteration prints start a and suspends at await. caller prints while it waits. That iteration resumes to end a before starting b; b likewise awaits before end b.
map invokes both async callbacks immediately, so start a and start b print before caller. Their continuations print end a and end b; Promise.all completes afterward and enables done.
The first await lets caller print. The continuation prints a and breaks, so b is never visited; done prints after leaving the loop.
continue skips a without awaiting or logging it. The b iteration suspends, letting caller print, then resumes to print b followed by done.
An async function does not defer ordinary code automatically. This body has no await, so the entire loop prints a, b and done before control returns to print caller.
for-await obtains each value asynchronously even from this synchronous array. caller prints while the loop awaits the first step, followed by a, b and done.
The loop awaits each promise before logging its value. caller prints while the first await is suspended, then a and b print in iteration order.
The initial loop body prints before 0 and suspends, so caller follows. On resumption n increments and the second iteration prints before 1, awaits, then exits to done.
The do body executes once, printing body before await. caller runs during the suspension; the false condition ends the resumed loop and done prints.
map runs synchronously and prints a then b while constructing the input array. Awaiting all then suspends the function, allowing caller before done.
`)
explain('array-async', `
forEach invokes both callbacks but ignores their promises. Each suspends before logging; run immediately prints done and the caller prints caller, then the callbacks resume with a and b.
An async map callback returns a promise for each doubled value. The type test prints true immediately; Promise.all later unwraps them to 2 and 4 for the joined log.
filter tests the callback's returned promise object, not its eventual boolean. Both promises are truthy, so both original elements remain and length is 2.
forEach calls its callback immediately, printing a, and returns undefined. The second console.log prints that return value, not an array of callback results.
forEach returns undefined rather than the callback promises. caller prints while run awaits that value. In this specific program the earlier callback continuations print a and b before run's continuation prints after await; this ordering does not mean forEach waited for them.
some sees the first async callback's promise as truthy and returns boolean true immediately, even though that promise fulfills with false. typeof the result is boolean.
every sees truthy promise objects for both callbacks, so it returns boolean true immediately. It never waits for the fulfilled false values.
find treats the first callback's promise as truthy and returns the first original element 1. It does not await x === 2, and the next statement prints done.
map invokes both callbacks synchronously, printing map 1 and map 2 while building the promise array. caller prints next; all prints only in the later aggregate reaction.
The mapped promises fulfill with doubled numbers, but await still suspends run. caller prints first; the resumed function joins the results as 2,4.
`)
explain('async-generators', `
The first next requested by for-await enters the generator and prints start synchronously. The yielded value is delivered asynchronously, so caller prints before a. Resuming the next step prints resume before delivering b.
next returns a promise for the first yielded result. caller prints before its then reads and logs a; the generator's return done is not reached by this one step.
Creating the iterator prints no body output. created prints, then next starts the body but suspends at await. caller prints before body and the eventual a result.
The loop awaits its first iterator result, so caller prints before a. break closes the iterator without consuming b, then the loop prints done.
The loop receives a after caller. Breaking invokes iterator cleanup, entering the generator's finally and printing cleanup rather than consuming another value.
The generator throw rejects the promise returned by next. It is not a synchronous throw to the caller; caller prints before catch logs bad.
An async generator resolves a yielded promise before delivering its step value. caller prints before the then receives a; the result value is not a Promise object.
No next call is made, so never started is never logged. The code only prints created and the type of next, function.
The first awaited step yields a; the second completes with the return value done. caller prints during the first suspension, before both step-value logs.
yield* delivers a and b through async iterator steps, so caller prints first. Once delegation is exhausted the generator reaches tail, after the loop has printed both values.
`)
explain('adapter-flow', `
send is just a synchronous logging function in this mock. It prints send bad and returns to route, which still calls next; after prints once route returns.
return exits route after evaluating send('bad'). next is unreachable, so only send bad and the caller's after print.
The true branch sends bad then explicitly returns. The send ok line is skipped; after belongs to the caller and still prints.
first logs before and invokes the supplied next synchronously, printing handler. Control then returns to first to print after, then to the caller to print done.
return next() still invokes next before returning. The callback prints handler and returns a value nobody logs; before and done surround that call.
route immediately prints send start, then suspends at await. caller prints while it waits; the resumed route prints send finish.
The mock next immediately calls the supplied callback with an Error, which prints bad. Calling next does not exit route, so tail and done follow.
route prints route and returns the result of next, whose callback prints bad synchronously. There is no tail statement here; the caller then prints done.
The return exits through finally, so cleanup still prints after try and before the caller's after.
first prints one and passes a callback into next. The supplied next prints two and immediately invokes that callback to print three, before the caller prints done.
`)
explain('error-values', `
Creating Error does not throw it. The code directly reads the message bad and the default name Error, printing them in statement order.
Conflict extends Error, so instanceof Error is true. Its constructor explicitly sets name to Conflict, which the second log reads.
The outer Error has its own message outer and a cause referencing the root Error. Reading each message prints outer then root; cause does not replace message.
Constructing an Error alone does not transfer control. run reaches continues and returns, then its caller prints done.
JavaScript allows throwing a string. catch receives that actual string, so typeof is string and the second log prints text.
throw transfers control into catch, which prints bad. finally then prints cleanup, and the handled error allows the caller to reach done.
catch logs the error message bad and returns fixed. The surrounding console.log receives that returned value and prints fixed after the internal log.
Object.assign adds code to an existing Error without changing its identity or prototype. Reading code prints E_BAD and instanceof Error remains true.
An Error passed to Promise.resolve is an ordinary fulfilled value, not a rejection. sync prints first, then the fulfillment handler reads its message value.
Returning an Error from async fulfills with that object; only throwing would reject. The caller prints sync before then reads and prints value.
`)
explain('stream-consumption', `
The async function prints start then awaits the stream's first iterator result. caller prints while it waits; a and b are consumed in order, then end after exhaustion.
Readable.from uses object mode by default for this iterable. Creating the stream does not consume and print its chunks, so only true and created print.
toArray returns a promise for consumed chunks. Await suspends the function, letting caller print before the collected values join as 1,2.
Readable.from resolves the promised chunk before delivering it. The for-await loop waits for that result, letting caller print first, followed by a and done.
The loop awaits chunks and sums them without logging intermediate values. caller prints while consumption is pending, then the completed sum 6 prints.
caller prints before the first asynchronous iterator result. The loop prints a and breaks, closing the stream iteration without logging b, then prints done.
The rejected input becomes a stream iteration error. caller prints first; the surrounding asynchronous catch later receives the Error and prints bad, without logging a chunk.
The stream map doubles each consumed number, and toArray waits for completion. caller prints before the resulting array is joined as 2,4.
The filter retains 2 and 3, but collecting them is asynchronous. caller prints before await resumes and joins the retained values as 2,3.
reduce consumes the stream asynchronously and sums 1, 2 and 3 from zero. caller prints during the wait, then the final sum 6 prints.
`)
explain('transaction-mock', `
run prints begin then suspends at await. caller prints before the successful continuation logs write and commit; finally then logs release. No error enters rollback.
After begin, await suspends and caller prints. The rejection resumes inside catch, which logs failed and rollback; finally logs release. commit is skipped.
The try logs begin and prepares early, but finally must log release before the async function completes. caller prints before the then reaction logs early.
The throw is synchronous within run, so rollback and release both print before caller. The returned rejected promise is observed later, printing failed.
begin prints immediately and the first await permits caller. The resumed debit precedes another await; credit and commit print after the second continuation. These logs are explicit mock steps.
After begin and caller, the continuation logs debit then throws. catch prints rollback and the function ends; there is no implicit commit log.
Returning a rejected promise without await leaves its rejection outside the local catch. begin and release print synchronously, then caller, then the outer catch prints write failed. rollback never runs.
Await keeps the rejected write inside try. After begin and caller, catch logs rollback and returns handled, finally logs release, then the caller's then prints handled.
commit prints immediately. finally awaits before logging release, so caller prints during cleanup; only after release does the promise fulfill and then print saved.
The original write failed throw exits through finally, which logs release and throws cleanup failed instead. begin and release precede caller; the later catch receives cleanup failed.
`)
explain('retry-mock', `
The first async work call immediately prints attempt 1 and rejects. caller prints before the awaiting catch retries, printing attempt 2. That successful result is then awaited and printed as ok.
work prints attempt 1 and rejects. The caller prints caller before catch logs failed. There is no second call to work, so rejection alone does not trigger a retry.
The first call prints attempt 1 before await suspends. caller prints, then the result ok prints. break exits the loop, preventing a second attempt.
Each work call logs and rejects. The first prints attempt 1 before caller; each resumed catch logs retry and the loop explicitly makes its second attempt before printing stop.
work prints attempt and rejects. After caller, catch returns fallback rather than invoking work again; the following then prints fallback. Recovery is not a retry.
work prints attempt and rejects. After caller, the first catch logs observed and rethrows; the next catch prints failed. Neither catch calls work again.
Both work() argument expressions execute immediately, printing attempt 1 and attempt 2 before caller. all later collects their fulfilled values and prints ok,ok.
This work is synchronous. Its first throw immediately enters catch, which calls it again and logs ok. Both attempts finish before the caller statement prints.
The first attempt logs then rejects, letting caller print. catch awaits before logging backoff, then the loop explicitly tries again. The second attempt succeeds, prints ok and returns instead of looping forever.
work prints attempt and fulfills. caller prints before promise reactions; finally logs cleanup, preserves ok, and the following then prints ok.
`)
explain('dependency-selection', `
service returns a closure without calling save. built prints before run invokes that closure and delegates to repo.save, printing saved.
Selecting strategies.safe stores a function reference without invoking it. chosen prints before run calls the selected strategy to print safe.
The wrapper logs before, calls fn synchronously to print work, then resumes and logs after. Returning a wrapper did not execute it until run().
build's parameter retains the first object reference. Reassigning the outer repo to a new object does not change that retained dependency, so run returns first and the outer read returns second.
The closure and caller share one repository object. Mutating its name is visible through both references, so both reads return changed.
repo.save() is evaluated before service is invoked. It prints save and returns undefined, so service logs the type undefined; after prints last.
Passing repo.save without parentheses passes a function. service prints function, then invokes fn to print save, before the caller prints after.
compose builds a function but does not invoke its collaborators yet. ready prints first; run then calls validate before persist in explicit statement order.
The Map lookup selects the b function and invokes it, printing b. The lookup does not delete anything, so size is still 2.
build creates two adapters around the same fn. Explicit call order chooses job first and http second; object property declaration order does not invoke them.
`)
explain('concurrency-boundaries', `
The first task prints start a and suspends. caller prints; end a runs before the awaiting caller starts b. The second task then prints start b and later end b.
Both task calls are evaluated before all, so start a and start b precede caller. Their continuations print end a and end b; only then can all print.
Both tasks are started before either is awaited, printing start a and start b. caller prints during the wait; the results are then logged a and b in await order.
forEach immediately calls task for both elements, so both starts precede caller. It does not wait for their promises; the queued continuations later print both ends.
The loop waits for each task before starting the next. start a precedes caller, then end a, start b and end b follow; all prints only after the loop completes.
Both task prefixes increment active immediately, so the counts reach 1 then 2 before caller. Both continuations decrement it before all's reaction reads left 0.
The second task is not called until the first has completed and decremented active. Each call therefore logs active 1, with caller during the first wait and left 0 at the end.
Both tasks suspend before their first log, so caller prints first. Their continuations print a then b; all then joins their returned values in input order as a,b.
Building factories creates functions without calling task. built prints first; invoking only factories[1] logs b immediately and returns a promise whose then later logs b again.
task prints a before suspending. The caller then prints between and awaits a, allowing top-level caller. Once task completes, the awaiting continuation prints after.
`)
explain('binary-views', `
subarray shares storage starting at a's second byte. Writing b[0] changes a[1] to 9, so a is 1,9,3 and b is 9,3.
Wrapping the subarray with Buffer.from copies its bytes. Mutating b leaves a as 1,2,3 while the independent b becomes 9,3.
Big-endian 258 writes bytes 1,2 followed by two zero bytes. Reading those first bytes as little-endian interprets them as 513, not 258.
Little-endian 258 writes bytes 2,1 followed by zeros. Reading the same bytes as big-endian gives 513.
Buffer.from(a.buffer) shares the typed array's ArrayBuffer. Setting b[0] to 9 changes the same byte read by a[0], so both print 9.
Buffer.from(a) copies the typed array's values. Updating b[0] to 9 leaves a[0] equal to 1.
The view covers original indexes 1 and 2, excluding end index 3. fill updates both shared bytes to 7, giving a as 1,7,7,4 and view length 2.
The subarray covers bytes for b and c, so it decodes to bc. Reading a still gives the full abcd because creating a view does not truncate its source.
copy handles overlapping source and destination bytes. The first two bytes 1,2 are copied to indexes 1,2, giving 1,1,2 without changing length 3.
UTF-8 é is c3a9 in hex. The one-byte subarray contains only c3, so its hex is c3; these logs encode bytes rather than attempting to decode the truncated character.
`)
explain('abort-lifecycle', `
before prints, then abort synchronously dispatches its event and the listener prints listener. The final signal.aborted read is true; abort listeners are not promise reactions.
The first abort sets reason to first. Aborting again has no effect, so reason stays first and aborted is true.
The signal was already aborted before registration. Adding a listener does not replay the event, so late never prints; the state check prints true then done.
The signal is still active, so throwIfAborted does not throw. active prints in try and done follows; catch is skipped.
The signal carries the reason stop. throwIfAborted throws that reason, skipping active; catch logs stop and the caller prints done.
abort invokes the listener synchronously, but the listener only queues a microtask. The caller prints after before that microtask prints micro.
Removing the exact listener before abort prevents its callback. The signal still becomes aborted, so true and done print without listener.
The first abort invokes once and aborts the signal. The second abort does not dispatch another event; done follows one once log.
Aborting b first settles the combined signal with reason b. Later aborting a cannot replace it, so the combined reason is b and aborted is true.
AbortSignal.abort creates an already aborted signal with reason already. Reading it prints already, and throwIfAborted throws the same string for catch to print again.
`)
explain('url-boundaries', `
searchParams.get decodes the percent-encoded ampersand inside x's value to a&b. pathname reads the separate path /a, not the query.
get returns only the first x value, 1. getAll returns both repeated values in query order, which join as 1,2.
A leading slash resolves from the origin root, replacing the whole base path with /next. origin contains the scheme and host, https://example.test.
Without a leading slash, next replaces the final path segment of the base, yielding /base/next. host reads example.test separately.
set replaces all existing x values with one value 3. getAll therefore joins as 3, and the raw search becomes ?x=3.
URLSearchParams decodes plus as a space, producing a b. Reading raw search preserves the original encoded query ?q=a+b.
The default HTTPS port 443 is normalized away, so port equals the empty string. The fragment remains #part when read through hash.
Query values are strings, so the value 0 has type string. A missing parameter returns null, not undefined or the string null.
append adds another a without replacing its first value. getAll returns 1,3; serialization preserves insertion order as a=1&b=2&a=3.
Setting pathname updates the full href to https://example.test/b. There is no x query parameter, so has returns false.
`)
explain('async-local', `
run enters store a and logs a immediately. On return it restores the outer context, whose getStore is undefined. The queued microtask retains the context where it was created and later logs a.
Each run creates a separate async context for its promise reaction. caller prints before those reactions, which read a then b rather than both reading the most recent store.
The outer run reads outer. The nested run temporarily reads inner; on its return the outer store is restored, so the final read is outer.
No store exists outside run, so the first read is undefined. Inside run, getStore returns its supplied object and reading id prints a.
The callback logs a before await; caller prints while it is suspended. Its continuation retains the scoped store and logs a again after await.
The store contains a mutable object, not an immutable snapshot. The synchronous read logs b after mutation; the later microtask sees that same object's id as b.
read looks up the current context on each call. Calling it under separate runs prints a then b, while the unscoped call reads undefined.
The inner microtask is created under inner and the next under outer. After caller, they run in queue order and each reads its own retained context.
The local throw and catch remain inside run, so catch reads a. Once run returns, the restored outer context has no store and reads undefined.
run logs scope and returns its callback's actual return value returned. The caller logs that value, then reads undefined outside the restored scope.
`)
explain('job-effects', `
handle immediately logs save, then suspends at await. caller prints during that wait; the continuation prints ack. These mock steps happen only where the explicit statements appear.
This code logs ack before its await, so caller appears between ack and save. Declaring handle async does not rearrange its explicit effect order.
There is no await before the throw. save and the catch's retry log execute synchronously before caller. The word retry is only a log; it does not call handle again.
The first call saves, records op and acknowledges. The second sees op in the Set, prints duplicate and returns before another save or ack.
The Set stores only one op, but this handler never checks it before saving. Both calls print save and ack; only the final Set size is deduplicated to 1.
Await suspends the handler, allowing caller first. The rejection skips ack, runs finally to log release, and propagates to the outer catch, which prints failed.
After caller, the awaited rejection enters catch to print nack. finally then prints release; this handled rejection never reaches an outer catch.
effect prints before await, then caller runs. The resumed throw rejects the returned promise; the attached catch later prints ack lost. That failure does not undo the already logged effect.
The duplicate is detected before any await. The handler logs skip effect and ack immediately and returns, so caller prints last despite the async declaration.
Both effect and ack are synchronous statements, so they precede caller. The background promise callback is queued and prints afterward; handle did not await it before acknowledging.
`)
explain('socket-listeners', `
EventEmitter starts the async message listener immediately, printing received. await suspends the listener without making emit wait, so sender prints before processed.
once handles only the first emission and removes itself. first prints, second has no listener, then the caller prints sender.
The first payload fails the explicit allowed check, prints rejected and returns from that delivery. The next payload independently passes and prints accepted.
prependListener runs before the earlier message registration. Both callbacks execute inside emit, printing prepended then first before sender.
off removes the only listener. emit returns false and does not print received; the caller then prints sender.
The close listener executes synchronously, sets connected to false and prints closed. The caller reads the already updated flag and prints false.
The message listener prints received and immediately emits ack. That nested listener prints ack before control returns to print tail.
The first message adds its ID and prints applied. The second finds the same ID, prints duplicate and returns without applying it again.
The listener only queues work, then emit returns. sender prints on the current stack before the queued microtask prints queued.
Each emit starts its listener immediately, printing start a then start b. Both suspend at await, letting sender print; their queued continuations then print end a and end b.
`)

// The previously examined foundation families also need independent situations.
export function addRevisedFoundationCases({ cases, scenario: s }) {
  cases('environment', [
    s('Validate an environment port before listening',
      'An API’s deployment supplies PORT as text. It permits integer ports from 1 to 65535 and rejects blank or malformed values.',
      'What preparation does the raw value need?', [
        'Explicit presence, format, numeric and range validation.|Conversion alone can accept blanks as zero or produce an out-of-range value.'
      ], [
        'Number(PORT) alone certifies every value as a valid allowed port.|Conversion does not enforce this application’s presence and range rules.',
        'Use PORT || 8080 to preserve an empty supplied value for validation.|The empty string is falsy and would be replaced.'
      ]),
    s('Read a numeric-looking environment entry as text',
      'A Node process is launched with PORT=8080. It directly reads process.env.PORT without conversion.',
      'What type and value are read?', [
        'The string "8080".|Environment text does not become a number simply because its characters are digits.'
      ], [
        'The number 8080.|No numeric conversion has been performed.',
        'undefined until the server begins listening.|The supplied entry is available before listener creation.'
      ]),
    s('Distinguish absent configuration from a supplied blank',
      'One deployment omits PORT; another supplies PORT="". The policy defaults only on absence and rejects an explicit blank.',
      'Which test preserves that distinction?', [
        'Check the raw value against undefined before applying a default.|The absent entry is undefined while the supplied blank is an empty string.'
      ], [
        'Use raw || "8080" for both cases.|That replaces the blank as well as absence, hiding the invalid configuration.',
        'Convert first and use numeric truthiness to decide whether it was supplied.|Conversion and truthiness lose the difference between blank and other zero-like inputs.'
      ]),
    s('Validate supplied text without silently masking errors',
      'PORT is explicitly "70000". The service’s allowed range is 1 through 65535, and invalid supplied configuration must stop startup.',
      'Which statements describe this input?', [
        'It needs validation before use as an allowed numeric port.|Its parsed number exceeds the application’s upper bound.',
        'The original environment read returns a string.|Digit characters do not change the read’s type.'
      ], [
        'Successful Number conversion alone makes 70000 an allowed port.|Range validation is a separate required check.',
        'Replace it with a default merely because the number is invalid.|The stated policy requires rejecting invalid supplied configuration.'
      ]),
    s('Keep configuration type, presence and validity separate',
      'A service defaults PORT only when absent. Explicit empty text is an error; supplied decimal text must represent an integer port from 1 to 65535.',
      'Which rules implement that policy?', [
        'Validate the supplied text and resulting port before listening.|Presence, valid representation and range all matter.',
        'Remember that a supplied 8080 entry is initially a string.|Numeric use requires an explicit interpretation step.',
        'Distinguish undefined from a supplied empty string.|Only absence qualifies for this default.'
      ], [
        'Use raw || 8080 to retain an empty value for validation.|That expression silently replaces the empty string.',
        'Accept every result of Number without further checks.|Blank, NaN and out-of-range results need the stated policy.'
      ])
  ])
  cases('commonjs-exports', [
    s('Identify the actual CommonJS export after alias rebinding',
      'In operations.cjs, code assigns exports.add = add, then assigns exports = { remove }. Both functions exist; no later export writes occur.',
      'Which properties does require of this module receive?', [
        'add, but not remove.|The first write mutates module.exports; the second only rebinds the local exports name.'
      ], [
        'Only remove.|require returns module.exports, not whichever object the local exports variable last holds.',
        'Both add and remove.|The rebinding does not merge its new object into the exported one.'
      ]),
    s('Replace the exported object deliberately',
      'A CommonJS module first sets exports.add = add. A proposed replacement for a later ineffective exports = { remove } line is module.exports = { remove }.',
      'What would this replacement export?', [
        'Only remove from the new object.|Assigning module.exports replaces the earlier add-bearing object.'
      ], [
        'Both functions by automatically merging the old and new objects.|The assignment replaces rather than merges.',
        'Only add because module.exports cannot be replaced.|CommonJS explicitly permits replacement of module.exports.'
      ]),
    s('Add a second property without rebinding the export alias',
      'A fresh CommonJS module sets exports.add = add and needs to expose remove as well. Neither binding has been reassigned.',
      'Which next assignment preserves add and adds remove?', [
        'exports.remove = remove|exports still aliases the exported object, so this adds a property to it.'
      ], [
        'exports = { remove }|This rebinds only the local name and fails to add the export.',
        'module.exports = { remove }|This exports remove but replaces the earlier object containing add.'
      ]),
    s('Compare a property mutation with export replacement',
      'A CommonJS module sets exports.read = read. It must then expose write instead of read, and a proposal changes exports = { write } to module.exports = { write }.',
      'Which facts explain the proposal?', [
        'The original read property belongs to the exported object.|exports initially aliases module.exports.',
        'The proposed replacement exports only write.|The new module.exports object does not contain read.'
      ], [
        'Rebinding exports alone would replace what require receives.|It changes the local binding without updating module.exports.',
        'Assigning module.exports automatically merges read into the new object.|The assignment has replacement semantics.'
      ]),
    s('Choose CommonJS mutations according to the intended interface',
      'A module starts with exports.first = first and still has the original alias. The maintainer compares replacing module.exports with adding exports.second.',
      'Which statements are valid?', [
        'Before either change, require receives first.|The property was written to the original exported object.',
        'Replacing module.exports with { second } removes first from the returned interface.|The new object has only the supplied second property.',
        'Using exports.second = second instead preserves both properties.|It mutates the existing object rather than replacing it.'
      ], [
        'Rebinding exports to { second } adds second to the returned object.|The alias assignment does not mutate module.exports.',
        'All forms automatically merge first and second.|Property mutation and object replacement have different results.'
      ])
  ])
  cases('module-cache', [
    s('Count one CommonJS evaluation per resolved file',
      'In a fresh process, app requires ./settings.cjs twice. Both resolve to the same file, and no code clears require.cache. That file logs during evaluation.',
      'How often does that evaluation log occur?', [
        'Once.|The second require reuses the already evaluated module’s cached export.'
      ], [
        'Twice, once per require call.|A repeated require of this same cached file does not rerun its body.',
        'Zero times until an exported function is called.|Ordinary CommonJS top-level code runs during its first require.'
      ]),
    s('Observe a shared cached export identity',
      'A fresh module exports one object. Two consumers require the same resolved file, without cache deletion or later module.exports reassignment.',
      'How do their received objects compare by ===?', [
        'They are the same object.|The cached module supplies its existing exported reference to both consumers.'
      ], [
        'They are separate deep copies.|require does not clone cached exports for each consumer.',
        'They cannot be compared because require returns only strings.|CommonJS can return an exported object.'
      ]),
    s('Keep module-local initialization from repeating on cache hits',
      'A CommonJS file initializes let count = 0, increments it once, and exports { count }. The same file is required three times with the cache intact.',
      'What is count in the final received object?', [
        '1.|The initialization and increment occurred in the module’s one evaluation.'
      ], [
        '3 because requiring increments its local count each time.|Cache hits do not execute that initialization again.',
        '0 because exports ignores earlier local statements.|The exported object is created after the increment.'
      ]),
    s('Resolve shared dependencies through an intermediate module',
      'app requires shared.cjs directly and also requires reader.cjs, which exports require("./shared.cjs"). Both paths resolve shared to the same cached file.',
      'Which facts follow with no cache mutation?', [
        'shared.cjs evaluates once in this fresh process.|Both access paths refer to the same module cache entry.',
        'Both consumers receive the same exported object.|reader passes through the cached reference rather than cloning it.'
      ], [
        'Going through reader forces shared to evaluate a second time.|A second importer does not by itself invalidate the resolved file’s cache.',
        'The intermediate module automatically deep-clones shared’s export.|Returning require’s result does not clone it.'
      ]),
    s('Relate cached identity to initialization state',
      'counter.cjs sets count to zero, increments once and exports { count }. Two routes to this exact resolved file require it without invalidation in a fresh process.',
      'Which statements describe its loading?', [
        'The body is evaluated once.|The resolved file’s cached module is reused.',
        'Both routes receive the same exported object.|No copy or replacement separates their references.',
        'The exported count is 1.|Its single initialization sequence contains one increment.'
      ], [
        'Every importer receives a freshly incremented independent object.|That would require repeated evaluation or explicit copying, neither of which occurs.',
        'The number of require expressions determines count despite cache hits.|Only executed module-body code changes the local initialization.'
      ])
  ])
  cases('callback-errors', [
    s('Stop the failed-read callback before success processing',
      'readFile invokes its callback once with an Error and undefined. reportError returns normally; useSettings expects successful text. The callback currently reports the error then falls through.',
      'Which control-flow policy is required?', [
        'Check err and exit the callback before useSettings.|The error report does not make the absent success value safe to process.'
      ], [
        'Report err and always process the success argument afterward.|The stated failure supplied undefined, not valid settings text.',
        'Assume reportError returns from its caller automatically.|Its normal return resumes the callback’s following statements.'
      ]),
    s('Place an early return in an error-first callback',
      'A failed callback runs reportError(err), which returns normally, then reaches useSettings(value). The desired repair keeps successful reads unchanged.',
      'Where should the early return go?', [
        'Immediately after reporting the error inside the err branch.|That exits only failed invocations before the success-processing line.'
      ], [
        'After useSettings has already processed the failed value.|That is too late to prevent the unwanted call.',
        'Before the err check unconditionally.|That would also skip all successful reads.'
      ]),
    s('Trace failure fallthrough with a normally returning helper',
      'A supplied loader calls back once with Error("missing") and undefined. Its callback calls a normally returning reportError in the error branch, then unconditionally invokes useSettings(value).',
      'What argument reaches useSettings?', [
        'undefined.|No return or throw stops the callback after reporting this failed load.'
      ], [
        'The settings text from a successful read.|This invocation explicitly supplied no successful contents.',
        'No argument, because the call is automatically skipped after reportError.|The helper returns normally, so the next statement is reached.'
      ]),
    s('Keep error handling inside the failed branch',
      'A read callback can succeed with text or fail with Error and undefined. reportError does not throw. Only successful text should reach useSettings.',
      'Which repair properties are needed?', [
        'The err branch must stop before success processing.|Reporting alone does not prevent fallthrough.',
        'Returning after reportError inside that branch preserves the success path.|When err is absent, the callback can still reach useSettings.'
      ], [
        'A return placed before every callback statement preserves successful processing.|It would skip the success path as well.',
        'Returning from reportError itself also returns from the callback.|Separate function calls have separate return boundaries.'
      ]),
    s('Explain missing-return behavior without inventing extra callback failures',
      'A callback is invoked exactly once with an Error and undefined. reportError returns normally; useSettings records whatever value it receives. The callback has no return after reporting.',
      'Which statements describe the defect and repair?', [
        'The failed invocation needs an exit before useSettings.|The supplied value is not successful settings text.',
        'A return after reportError inside the error branch prevents that call.|It ends this callback invocation before the fallthrough line.',
        'Without the repair, useSettings records undefined.|Normal return from the helper resumes the caller’s remaining code.'
      ], [
        'reportError automatically exits the entire callback.|The explicit contract says it returns normally to that callback.',
        'Moving the return after useSettings prevents the recorded undefined.|The unwanted call would already have occurred.'
      ])
  ])
  cases('closures', [
    s('Retain a factory invocation’s parameter',
      'makeRule(role) returns user => user.role === role. A rule is made with "editor" and called after the factory has returned.',
      'Which role does that rule compare against?', [
        'editor from its retained factory binding.|Returning the function preserves access to that invocation’s lexical environment.'
      ], [
        'undefined because returning destroys all captured parameters.|A captured binding remains accessible to its closure.',
        'Whatever role a later unrelated makeRule call receives.|A separate invocation does not replace this closure’s binding.'
      ]),
    s('Keep different factory invocations separate',
      'makeRule(role) returns user => user.role === role. One call creates an editor rule; another creates a moderator rule.',
      'What role does the moderator rule retain?', [
        'moderator in its own invocation’s binding.|Each factory call creates a separate parameter environment.'
      ], [
        'editor because the first call permanently configures the function.|The first invocation does not overwrite later independent bindings.',
        'Both values in one automatically merged binding.|Function parameters are not merged across invocations.'
      ]),
    s('Apply two retained role requirements',
      'An editor rule and moderator rule were created by separate makeRule(role) calls, each returning user => user.role === role. Both are given a user whose role is editor.',
      'What are the two results, in editor-rule then moderator-rule order?', [
        'true, then false.|The same user matches the first captured requirement but not the second.'
      ], [
        'true, then true.|Sharing the input does not make the two captured requirements equal.',
        'false, then true.|This reverses which retained role matches the editor user.'
      ]),
    s('Observe a changed captured requirement through its owning setter',
      'makeRule creates a private role binding and returns check and setRole closures over it. One rule starts as author, then setRole changes its requirement to reviewer before check is called.',
      'Which statements describe that rule?', [
        'check now accepts a reviewer user.|It reads the retained binding after setRole has updated it.',
        'The binding remains private to that factory invocation.|A different rule would have a different role binding.'
      ], [
        'check permanently snapshots author when it is created.|A closure retains a binding, not necessarily its initial value.',
        'Changing this rule also rewrites every other rule’s separate binding.|The setter closes over only this invocation’s role.'
      ]),
    s('Separate shared captured object state from per-call bindings',
      'makeRule(policy) returns user => user.role === policy.role. Two rules receive the same policy object, initially admin. Its role is then changed to viewer before either check.',
      'Which facts explain the two rules after the mutation?', [
        'Both checks observe viewer in the shared policy object.|Each retained reference leads to the same mutated object.',
        'Each factory invocation still has its own policy parameter binding.|Distinct bindings can contain references to one object.',
        'Both checks reject an admin user now.|Neither compares against an immutable snapshot of the initial admin string.'
      ], [
        'Separate factory calls guarantee a deep copy of the supplied policy.|Parameter passing does not clone objects.',
        'Both checks must keep accepting admin because closures freeze initial values.|The closures read the object’s current role property.'
      ])
  ])
  cases('this-binding', [
    s('Use the receiver of an ordinary method call',
      'In strict mode, booking has id: "B17" and read() { return this.id; }. Code invokes booking.read().',
      'Why does this return B17?', [
        'booking is the receiver of this member call.|An ordinary method uses the object through which it is invoked.'
      ], [
        'read permanently captures booking merely because it was declared there.|An ordinary method is not lexically bound to that object.',
        'Every function named read uses booking as its receiver.|Function names do not establish this binding.'
      ]),
    s('Handle a detached strict-mode method call',
      'A strict-mode program stores booking.read in const read and calls read() inside try/catch. Its body returns this.id.',
      'What reaches the catch?', [
        'A TypeError from reading id through undefined this.|The detached plain call has no booking receiver in strict mode.'
      ], [
        'Nothing, because the function permanently remembers booking.|An ordinary method does not retain its original object as a bound receiver.',
        'The id string as a thrown value.|The code attempts a property read and throws an access error, not the id.'
      ]),
    s('Bind a detached function to the intended receiver',
      'read is a detached strict-mode method returning this.id. booking.id is B17.',
      'Which invocation deliberately restores booking as receiver?', [
        'read.bind(booking)()|bind creates a callable whose this is fixed to booking.'
      ], [
        'read(booking)|A positional argument does not set this for this function.',
        'read.bind(booking)|This creates a bound function without invoking it to obtain the id.'
      ]),
    s('Distinguish member invocation from detachment',
      'An object has id: A and an ordinary read method. In strict mode, code compares object.read() with const fn = object.read; fn() inside a catch.',
      'Which statements are valid?', [
        'The member call uses the object as receiver.|The call expression supplies this.',
        'The detached plain call throws when accessing this.id.|Its this is undefined in strict mode.'
      ], [
        'Copying the function automatically binds it to its original object.|Assignment copies the function reference without binding a receiver.',
        'Passing the object as fn’s unused argument changes this.|Arguments and the ordinary call receiver are different mechanisms.'
      ]),
    s('Choose the call form that determines this',
      'A strict-mode read method returns this.id. owner.id is X; fn stores owner.read. No lexical arrow or prior binding is involved.',
      'Which statements describe these call forms?', [
        'owner.read() returns X.|Its receiver is owner.',
        'fn() throws a TypeError when it reads this.id.|The detached strict call has undefined this.',
        'fn.bind(owner)() returns X.|The bound callable restores the intended receiver.'
      ], [
        'fn(owner) is equivalent to binding owner.|The supplied argument does not set this.',
        'Method declaration alone permanently binds fn to owner.|Ordinary methods obtain this from invocation unless explicitly bound.'
      ])
  ])
  cases('object-spread', [
    s('Follow a nested mutation through shallow spread',
      'copy is created with { ...original }, where original.settings is { retries: 2 }. Code assigns copy.settings.retries = 4.',
      'What does original.settings.retries read afterward?', [
        '4.|Both outer objects still refer to the same nested settings object.'
      ], [
        '2 because spread recursively clones every nested object.|Object spread copies the outer properties without recursively cloning their values.',
        'undefined because mutating the copy removes the source property.|The assignment only updates the shared nested value.'
      ]),
    s('Distinguish a new outer object from a reference alias',
      'original has a settings property, and copy is initialized with { ...original }. No further code changes either binding.',
      'What is original === copy?', [
        'false.|The new object literal allocates a separate outer object.'
      ], [
        'true because the copied properties initially match.|Matching properties do not imply object identity.',
        'true because spread is the same operation as copy = original.|A new object literal differs from assigning the source reference.'
      ]),
    s('Compare a shared nested reference after shallow copying',
      'copy = { ...original } copies an enumerable settings property whose value is an object. Neither settings property is replaced.',
      'What is original.settings === copy.settings?', [
        'true.|The same nested object reference is copied as the property value.'
      ], [
        'false because each nested object is recursively recreated.|Ordinary spread is shallow.',
        'false because only primitive properties are included by spread.|Object-valued enumerable properties are included as references.'
      ]),
    s('Replace one nested reference after a shallow copy',
      'original.options starts as { attempts: 1 }. After copy = { ...original }, original.options is replaced with { attempts: 9 }. Code then sets copy.options.attempts = 3.',
      'Which statements describe the result?', [
        'original.options.attempts stays 9.|The source now points to a different nested object from the one copy retained.',
        'original and copy remain different outer objects.|Spread created the separate outer container before either mutation.'
      ], [
        'Writing through copy.options changes the replacement source value to 3.|The two options references no longer point to the same object.',
        'The source replacement updates copy.options automatically.|Copying a property value does not create a live link to future source-property assignments.'
      ]),
    s('Clone one nested level explicitly while preserving deeper sharing',
      'source.settings contains retries: 1 and nested: { enabled: false }. copy spreads source and separately spreads source.settings. Code sets copy.settings.retries = 5 and copy.settings.nested.enabled = true.',
      'Which observations follow from these two copying levels?', [
        'source.settings.retries remains 1.|The settings object itself was copied before its primitive retries was changed.',
        'source and copy are different outer objects.|The outer object literal allocates a separate container.',
        'Their settings.nested values still have equal identity.|The second spread is shallow too, so both settings objects retain the same deeper nested object.'
      ], [
        'source.settings is the same object as copy.settings.|That level was explicitly recreated with its own spread.',
        'source.settings.nested.enabled remains false.|The deeper nested object was shared and its enabled property was mutated.'
      ])
  ])
  cases('promise-aggregation', [
    s('Start work before aggregating its promises',
      'start logs its name synchronously, then returns Promise.resolve().then(finish). The caller invokes start for A, B and C before passing their promises to Promise.all.',
      'Which logs occur before any finish reaction?', [
        'All three start logs.|Each call runs its synchronous prefix before the current stack finishes.'
      ], [
        'Only A’s start because Promise.all starts one operation at a time.|The calls already started outside the aggregate.',
        'Every finish log before the next start.|The finish callbacks are deferred reactions, unlike the synchronous starts.'
      ]),
    s('Observe aggregate rejection from one failed input',
      'Three already-started operations produce promises for A, B and C. B rejects with Error("B"); A and C fulfill. Promise.all has both outcome handlers.',
      'Which handler receives the aggregate result?', [
        'The rejection handler receives B’s Error.|One rejected input makes all reject instead of producing a complete success array.'
      ], [
        'The fulfillment handler receives B’s Error as an ordinary array entry.|That describes a different result policy, not Promise.all.',
        'Neither handler can run until B is retried successfully.|The rejection already determines the aggregate’s failure.'
      ]),
    s('Keep input work alive after aggregate failure',
      'A, B and C have independently started. B rejects; C has a queued callback that will log finish C. No cancellation mechanism exists.',
      'What does Promise.all’s rejection do to C?', [
        'It does not cancel C; its callback can still run.|Aggregate rejection does not revoke work that was independently started.'
      ], [
        'It removes C’s callback from the microtask queue.|Promise.all has no such queue-cancellation mechanism.',
        'It automatically rolls back C’s completed effects.|The scenario supplies no rollback or cancellation contract.'
      ]),
    s('Separate synchronous starts from aggregate outcome',
      'start(A), start(B) and start(C) log synchronously and return promises. B later rejects, and Promise.all observes those promises.',
      'Which facts hold?', [
        'All start logs happen before the later promise reactions.|The current stack invokes all three starters first.',
        'The aggregate takes the rejection path for B’s failure.|Promise.all requires every input to fulfill for aggregate fulfillment.'
      ], [
        'Promise.all itself serially invokes the three starter functions.|They were invoked while building its input.',
        'A failed input becomes a fulfilled Error entry in the all result.|A rejection makes this aggregate reject.'
      ]),
    s('Coordinate already-started operations without inventing cancellation',
      'Three starters synchronously log A, B and C and return promises whose reactions finish their work. B’s reaction throws Error("B"); C’s queued reaction still has work to do.',
      'Which statements explain this flow?', [
        'The three starts precede all finishes.|They execute while the current stack constructs the inputs.',
        'Promise.all rejects with B’s Error.|The input rejection selects its failure path.',
        'C’s independent reaction can still finish.|The aggregate does not cancel its inputs.'
      ], [
        'B’s failure automatically deletes C’s queued work.|No cancellation link exists.',
        'Promise.all must return a success array containing all failures as values.|Rejected inputs are not converted to values by all.'
      ])
  ])
  cases('event-emission', [
    s('Run EventEmitter listeners synchronously in registration order',
      'A Node EventEmitter has three message listeners registered as on A, on B, and once C. Each synchronously logs its label. The caller emits message then logs D.',
      'What happens before D?', [
        'A, B and C run in that registration order.|emit invokes these listeners synchronously before returning to its caller.'
      ], [
        'Only A, because each emit calls one listener.|An emission invokes every listener registered for that event.',
        'No listener, because emit queues all listeners for later.|Ordinary EventEmitter emission is synchronous.'
      ]),
    s('Remove a once registration before a later emission',
      'An emitter has persistent listeners A and B plus a once listener C. One emission has completed normally; no listener was added or removed manually.',
      'Which listeners run on the next emission?', [
        'A and B, without C.|The once registration was consumed by its first invocation.'
      ], [
        'A, B and C again.|once does not persist for a second invocation.',
        'Neither A nor B, because once removes every registration for that event.|once removes its own registration, leaving both regular listeners in place.'
      ]),
    s('Trace two emissions around a caller log',
      'A message emitter has persistent A and B and once C, registered in that order. Code emits, synchronously logs D, then emits again. No listeners schedule work.',
      'What is the full log order?', [
        'A, B, C, D, A, B.|The first synchronous emission includes C; the second does not.'
      ], [
        'D, A, B, C, A, B.|The first emit completes its listeners before returning to D.',
        'A, B, C, D, A, B, C.|The second emission no longer has the once registration.'
      ]),
    s('Combine synchronous delivery with once lifetime',
      'An emitter registers persistent first and once single listeners, in that order. The caller emits, logs between, then emits again.',
      'Which facts explain the two emissions?', [
        'The first emission finishes both listeners before between.|emit calls the current listeners synchronously.',
        'The second emission invokes only first.|single was a once registration and has already run.'
      ], [
        'between runs before either listener because registration is asynchronous.|The listeners are invoked by the synchronous emit call.',
        'single is re-registered automatically after its first run.|once removes that registration rather than renewing it.'
      ]),
    s('Predict emission order from registration and lifetime',
      'An emitter registers regular X then once Y. It emits the event, logs separator, and emits again. Both listeners only log their labels.',
      'Which statements describe the output?', [
        'X and Y precede separator.|They finish during the first emit.',
        'The second emission logs X without Y.|The persistent registration remains and the once registration does not.',
        'The full sequence is X, Y, separator, X.|Combining synchronous delivery with once lifetime yields this order.'
      ], [
        'The caller always logs separator before any listener starts.|emit does not defer these listeners.',
        'Y must also appear after separator because both emissions use the same event name.|The event name does not restore a consumed once registration.'
      ])
  ])
  cases('test-cleanup', [
    s('Close separately owned handles in teardown',
      'A suite creates an HTTP listener and a database pool. Its assertions pass, but the runner stays alive. The suite owns both resources.',
      'Which teardown responsibility is required?', [
        'Close both the listener and the pool through their supported lifecycle APIs.|Completing assertions does not release either independently owned handle.'
      ], [
        'Close only the pool because listeners cannot keep Node alive.|An active listener is also a resource with its own lifetime.',
        'Force the process to exit and count that as releasing both resources.|Forced termination hides cleanup rather than demonstrating it.'
      ]),
    s('Wait for asynchronous close completion',
      'A test teardown calls supplied closeServer() and closePool(), both returning promises. The runner awaits the teardown’s returned promise.',
      'What must the teardown do before it resolves?', [
        'Await both close operations.|Merely starting asynchronous cleanup does not establish that the resources have closed.'
      ], [
        'Invoke both and immediately return undefined.|The runner would have no completion signal for the pending closes.',
        'Wait only for a log printed before closing starts.|That log does not prove asynchronous disposal completed.'
      ]),
    s('Investigate a hanging test process with handle evidence',
      'A suite owns a listener and pool. Assertions pass, but the process hangs; the team does not yet know which remains open.',
      'Which investigation is useful?', [
        'Use open-handle diagnostics and inspect both resource lifecycles.|The hang can originate from either independently owned resource.'
      ], [
        'Delete a query assertion without examining resource ownership.|Passing assertions and open handles are different issues.',
        'Use forceExit as proof that no handles leaked.|It makes the symptom disappear without establishing cleanup.'
      ]),
    s('Give owned resources an awaited teardown',
      'A suite creates its own listener and pool. Their supplied shutdown adapters return promises, and neither is needed after the suite.',
      'Which teardown requirements apply?', [
        'Close both owned resources.|They have separate handles and lifetimes.',
        'Await their shutdown promises before reporting teardown complete.|The runner must observe their completion.'
      ], [
        'Starting close calls is sufficient even if they later reject unobserved.|Failures and completion still need observation.',
        'Closing the listener automatically disposes the separate pool.|No such ownership link is stated.'
      ]),
    s('Use termination evidence to repair suite resource leaks',
      'A database-backed HTTP suite passes assertions but fails to terminate. It owns the listener and pool, and both close APIs are asynchronous.',
      'Which practices belong in the repair?', [
        'Dispose both owned resources in teardown.|Assertion completion alone does not close them.',
        'Await asynchronous shutdown and surface failures.|The runner needs a truthful lifecycle result.',
        'Use open-handle evidence to check which resource remains active.|Diagnostics distinguish the listener from the pool.'
      ], [
        'Replace teardown with forceExit and declare the leak fixed.|That suppresses the symptom without repairing ownership.',
        'Remove the database assertion as the only cleanup change.|Removing coverage does not itself close either handle.'
      ])
  ])
  cases('debugging', [
    s('Reproduce a failing request before changing several variables',
      'An intermittent booking lookup fails after a payment await. The engineer can send a controlled request and attach a Node inspector to examine state.',
      'What investigation gives useful cause evidence?', [
        'Reproduce with controlled input and inspect values around the failing boundary.|A stable case lets observations be connected to the suspected failure.'
      ], [
        'Change several unrelated inputs and code paths, then treat one success as proof.|An intermittent success does not identify which change addressed the cause.',
        'Guess a repair from the exception name without checking the booking or payment state.|The same category can arise from different concrete states.'
      ]),
    s('Use breakpoints without inventing historical state capture',
      'A controlled request can be paused before and after an awaited lookup in the Node inspector. Supported async stacks show execution ancestry.',
      'What can this inspection reliably provide?', [
        'Current paused values and supported asynchronous call ancestry.|Breakpoints reveal the state at the pause; async stacks relate that continuation to its origin.'
      ], [
        'Every exact historical variable value from all prior requests.|A stack is not a recording of all past application state.',
        'Proof a race is fixed merely because pausing changes its timing.|Debugger timing can alter reproduction without repairing the underlying behavior.'
      ]),
    s('Restrict a debugger’s control access',
      'A production HTTP API is public. An engineer wants remote Node inspector access, whose connected debugger can inspect data and execute process code.',
      'Which exposure policy is appropriate?', [
        'Restrict inspector network access and use a trusted tunnel when needed.|Its process-control capability needs a separate trusted boundary from the public API.'
      ], [
        'Publish the inspector port and rely only on its session identifier.|An identifier is not an adequate access-control boundary for debugger capability.',
        'Assume public HTTP authentication automatically protects the inspector endpoint.|The inspector is a separate endpoint, not inherently behind that route middleware.'
      ]),
    s('Link observations to a focused debugging experiment',
      'A controlled failing request is reproducible with the inspector attached. The engineer can pause around its database and payment boundaries.',
      'Which practices help identify the cause?', [
        'Keep the input controlled while examining the relevant state.|Changing inputs and implementation together would blur the evidence.',
        'Use breakpoints and supported async context to locate the failing continuation.|The pause and ancestry help connect values with execution.'
      ], [
        'Treat an async stack as a replay of every earlier variable value.|It records ancestry, not a complete historical state log.',
        'Change several unrelated behaviors and rely on one successful request.|That does not isolate a cause or establish a regression fix.'
      ]),
    s('Combine reliable debugging evidence with restricted access',
      'A publicly reachable service has a controlled reproduction of an intermittent request failure. The engineer will use a Node inspector through an approved trusted connection.',
      'Which rules apply to this investigation?', [
        'Inspect relevant state using the controlled reproduction.|Repeatable conditions connect the observations to the failure.',
        'Use breakpoints and supported async ancestry within their limits.|They reveal paused state and call relationships, not every past value.',
        'Keep the debugger endpoint restricted to trusted access.|A debugger can inspect data and execute code independently of public HTTP routes.'
      ], [
        'Expose the inspector publicly because its session URL is hard to guess.|Obscurity does not provide the required access boundary.',
        'Declare the original cause fixed after one unrelated successful request.|Intermittent success alone does not demonstrate a focused repair.'
      ])
  ])
}

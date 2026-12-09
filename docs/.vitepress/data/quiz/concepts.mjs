// Authored concept families. Each has three supported conclusions and three
// plausible misconceptions, with individual rationales. The bank builder creates
// three single-answer and two multiple-answer forms; selection rotates families.
export const concepts = []
function add(id, level, topic, requirements, lesson, context, yes, no) {
  const claims = values => values.map(value => {
    const divider = value.lastIndexOf('|')
    const text = value.slice(0, divider)
    const explanation = value.slice(divider + 1)
    if (!text || !explanation) throw new Error(`Missing rationale: ${id}`)
    return { text, explanation }
  })
  concepts.push({ id, level, topic, requirements: requirements.split(','), lesson, context, yes: claims(yes), no: claims(no) })
}

add('cli-arguments',1,'CLI','R001,R109','02-cli-and-processes',
'A CommonJS script is run as node app.cjs --mode preview. It must read the application arguments.',[
'process.argv.slice(2) contains the application arguments.|The first two entries identify the Node executable and script.',
'--mode appears as a string argument to the script.|Node passes arguments after the script name to the application.',
'The script must interpret the meaning of preview itself.|process.argv supplies strings, not an application option parser.'
],[
'process.argv[0] is --mode.|The executable occupies index zero, before the script arguments.',
'process.env.mode is automatically set to preview.|Command-line arguments do not automatically become environment variables.',
'Node automatically validates --mode against the application schema.|The script or an argument library must implement that validation.'
])
add('environment',1,'CLI','R024,R109','02-cli-and-processes',
'A process reads PORT from its environment and uses it to configure a server.',[
'PORT must be parsed and range-checked before use as a numeric port.|In this run process.env.PORT is the string 8080. Convert a supplied value and check an integer port range before listening; typeof port therefore prints string in the shown program.',
'The shown code prints string followed by 8080.|Environment variables supply strings. Reading PORT does not convert it merely because all four characters are digits.',
'The configured value 8080 is distinguishable from an absent PORT.|Reading an absent property returns undefined, whereas this run supplies the nonempty string 8080. A missing-value fallback should be chosen before parsing, rather than treating every falsy numeric conversion as absence.'
],[
'The first log prints number because PORT contains only decimal digits.|The shell supplies text to the environment. The shown read performs no numeric conversion, so typeof port is string.',
'Number(port) alone would establish that every supplied value is a valid listening port.|Conversion alone accepts empty or whitespace-only strings as zero and can produce NaN or out-of-range numbers. A valid configuration needs explicit presence, format and range checks.',
'Using process.env.PORT || 8080 would preserve an explicitly empty PORT for validation.|An empty string is falsy, so this expression silently substitutes 8080. Test absence explicitly if empty configuration should be rejected.'
])
add('commonjs-exports',1,'Modules','R004,R005,R108','03-modules',
'A CommonJS module starts with exports.add = add, then assigns exports = { remove }. Another file requires it.',[
'The consumer receives an object with add, but not remove.|exports.add mutates the object referenced by module.exports. The later assignment binds only the local exports variable to a different object, so Object.keys prints add.',
'Replacing exports = { remove } with module.exports = { remove } would export remove instead of add.|require returns module.exports. Assigning that property replaces the exported object; the previously mutated add object would no longer be the returned value.',
'Changing the last assignment to exports.remove = remove would export both functions.|At that point exports still aliases module.exports if the rebinding is replaced. Mutating its remove property preserves add and adds remove to the same exported object.'
],[
'The consumer receives remove because assigning exports replaces the exported object.|exports is a local alias initially pointing to module.exports. Rebinding that alias does not update module.exports, which still holds add.',
'The consumer receives both functions because every top-level declaration is exported.|Declaring remove creates a module-local function. It reaches the consumer only if attached to module.exports or exported through a still-shared alias.',
'The consumer receives neither function because rebinding exports clears the original object.|Rebinding a variable does not delete properties on the old object. module.exports still references the object whose add property was assigned.'
])
add('esm-bindings',1,'Modules','R004,R005','03-modules',
'An ES module exports let count = 0 and an increment function. A consumer imports both.',[
'The imported count reflects updates made by the exporting module.|An ES import refers to a live exported binding.',
'The consumer cannot assign a new value directly to the imported count binding.|Imported bindings are read-only to the importer.',
'The exporter can update its own exported let binding.|Exporting a binding does not freeze it inside its declaring module.'
],[
'The consumer receives an independent snapshot of count forever.|ES import bindings remain linked to the export.',
'Importing count gives the consumer permission to reassign that binding.|Only the exporting module controls assignments to that binding.',
'Every export is deep-frozen at import time.|Import rules do not recursively freeze exported objects.'
])
add('module-cache',1,'Modules','R026,R108','03-modules',
'Two files in one Node process require the same resolved CommonJS module, which increments a counter at top level.',[
'The module body log appears once in this fresh process.|The first require evaluates counter.cjs. reader.cjs resolves to that same counter module, so its require reuses the cached exports rather than incrementing a second time.',
'first and second refer to the same exported object.|reader.cjs exports the exact object returned by requiring counter.cjs. Both paths resolve to the same cached module, making the final identity comparison true.',
'The count printed through first is 1.|count starts at zero and the module body increments it once before exporting it. Loading reader does not rerun that body, so this script does not produce 2.'
],[
'The module body log appears twice because two files call require.|The cache is keyed by resolved module identity, not by the number of callers. Both counter requires resolve to the same counter.cjs in this process.',
'first and second are different objects because reader.cjs has its own cache entry.|reader has a separate cache entry, but its module.exports is assigned the already cached counter object. A separate wrapper module does not clone that value.',
'The printed count is 2 because requiring counter through reader increments it again.|The second require returns the cached object. It does not evaluate counter.cjs again, so the sole increment leaves the exported count at 1.'
])
add('package-lock',1,'Package management','R007,R151','04-package-management',
'A team wants repeatable dependency installation in CI using a committed package-lock.json.',[
'npm ci is designed for lockfile-based clean installs.|It uses the lock and rejects incompatible package manifests.',
'package.json describes requested dependency ranges.|The manifest and lock serve different levels of dependency description.',
'Review lockfile changes when dependency resolution changes.|The lock records resolved graph details relevant to reproducibility.'
],[
'package-lock.json should be edited by hand to hide a dependency update.|The lock should accurately represent the resolved dependency graph.',
'A lockfile proves a dependency contains no vulnerabilities.|Reproducible resolution is not a security guarantee.',
'npm ci silently rewrites any manifest-lock mismatch.|A mismatch is rejected rather than silently reconciled.'
])
add('npm-scripts',1,'Package management','R023,R030','04-package-management',
'A package defines a test script that invokes a locally installed test runner.',[
'npm run test can resolve executables from the local node_modules/.bin.|npm scripts provide local package executables on their PATH.',
'The test script should exit nonzero when checks fail.|CI relies on the command exit status to identify failure.',
'The runner should be declared in the project dependencies used by CI.|A developer global install is not a portable project dependency.'
],[
'Every developer must install the runner globally for npm scripts to work.|Local declared dependencies are available to scripts.',
'A script that prints failure but exits zero reliably fails CI.|Output text does not replace a failing exit status.',
'npm scripts run in a browser sandbox.|They execute processes with the operating-system permissions of the caller.'
])
add('semver',1,'Package management','R069','04-package-management',
'A package requests a dependency range ^2.4.0, using normal npm semantic-version range rules.',[
'The range permits compatible 2.x releases at or above 2.4.0.|For this nonzero major, the upper boundary is below 3.0.0.',
'The lockfile can pin a particular resolved version within the range.|A range expresses eligibility; the lock records resolution.',
'A major-version upgrade can require reviewing compatibility.|Semantic version promises are conventions, not proof about actual behavior.'
],[
'^2.4.0 automatically permits 3.0.0.|The caret range for a nonzero major excludes the next major.',
'The range proves every permitted release is free of defects.|Version labels cannot guarantee implementation correctness.',
'A caret range and an exact version are identical constraints.|A caret admits multiple releases; an exact version specifies one.'
])
add('callback-errors',1,'Asynchronous programming','R008','05-asynchronous-programming',
'A settings file read fails. Its callback receives an Error and undefined. reportError reports the failure and returns normally; useSettings processes its argument. Consider the callback’s current error branch and possible changes to it.',[
'Check err and exit the callback before processing the success value.|On this failed read, value is undefined. Reporting the error does not transfer control out of the callback, so an explicit exit in the error branch prevents the invalid useSettings call.',
'Adding return immediately after reportError(err) prevents this failed read from reaching useSettings.|A return exits the current callback invocation. Without it, the if block ends and execution continues to the following useSettings(value) statement even though err is present.',
'Without an early exit, useSettings is called with undefined after the error is reported.|The error branch calls reportError, which the scenario says returns normally. No return, throw or else blocks the next statement, so useSettings receives the failed read’s undefined value.'
],[
'Calling reportError(err) already exits the callback, so no return or else is needed.|The helper returns to its caller, which is this callback. Returning from reportError does not return from the enclosing callback, so execution continues to useSettings.',
'Adding return after reportError(err) terminates the entire Node process.|return exits only this callback invocation. It does not call process.exit or cancel unrelated work; it simply prevents the following success-path statement for this failed read.',
'The callback can pass value to useSettings on failure because it still contains the original file contents.|The scenario explicitly supplies undefined on failure, not file contents. The error-first callback contract requires checking err before relying on the success result.'
])
add('promise-executor',1,'Asynchronous programming','R009','05-asynchronous-programming',
'A function creates new Promise(executor), logs afterward, and attaches a then handler.',[
'The executor is invoked during Promise construction.|The executor is synchronous even though reactions are deferred.',
'A then reaction runs after the current synchronous stack completes.|Promise reaction jobs do not interrupt the active stack.',
'Only the first settlement attempt determines the promise outcome.|Later attempts cannot change a fulfilled or rejected promise.'
],[
'The executor waits for the next timer phase.|Promise construction invokes it immediately.',
'Calling resolve stops execution of the executor body.|Settlement is not a return statement.',
'A promise can switch from fulfilled to rejected later.|Settlement fixes the promise outcome.'
])
add('await-control',1,'Asynchronous programming','R032','05-asynchronous-programming',
'An async function logs, awaits Promise.resolve(), then logs again while its caller continues.',[
'The function runs synchronously until suspension at await.|async does not postpone the whole function body.',
'The caller can continue before the post-await code runs.|Await suspends the async function, not the entire process.',
'The async function returns a promise.|Its return and thrown values become promise outcomes.'
],[
'await blocks every request on the event loop until completion.|The continuation is deferred while other work may proceed.',
'Awaiting an already fulfilled promise keeps the continuation on the same stack.|Even that await resumes asynchronously.',
'async causes CPU-heavy code before await to run on another core.|The async keyword alone does not create worker execution.'
])
add('promise-aggregation',1,'Asynchronous programming','R009,R031','05-asynchronous-programming',
'Three independent operations have already been started and their promises are passed to Promise.all.',[
'All three start logs occur before any finish log.|start logs synchronously and schedules its remaining work with then. Calling start for A, B and C completes on this stack before those microtasks execute.',
'The aggregate invokes its rejection handler with B’s Error.|B’s queued handler throws new Error(name), rejecting b. Promise.all observes that rejection, so the success handler printing an array is not called.',
'C still logs finish C even though B fails.|All three operations were started and their reactions queued before the aggregate observes the failure. Promise.all does not cancel c, so this run prints finish C before rejected B.'
],[
'Promise.all starts A, waits for it, then starts B and never starts C.|The start calls are evaluated before Promise.all is invoked. All three start synchronously; the aggregate neither invokes these functions nor serializes them.',
'The rejection log appears immediately when start B is printed.|start B only schedules a reaction. B throws later in that reaction; the aggregate rejection handler is itself deferred, so registering it does not interrupt the synchronous start calls.',
'B’s failure prevents the already queued finish C log.|Promise.all does not remove other promise reactions or cancel their operations. C’s handler is already queued and runs before the aggregate’s rejection handler prints rejected B.'
])
add('closures',1,'Core JavaScript','R150','core-javascript',
'A factory returns a function that reads a local variable from the factory invocation.',[
'canPublish retains the requiredRole binding containing editor.|The returned ordinary function closes over the first factory invocation. Calling it after makeAccessRule returns can still compare the supplied role with editor.',
'canModerate retains a different requiredRole binding containing moderator.|Each call to makeAccessRule creates a new parameter binding. The second factory call does not overwrite the role retained by canPublish.',
'The two calls print true and false for the same editor user.|The closures compare that user with editor and moderator respectively. Their separate captured bindings explain why the results differ.'
],[
'Both calls print false because the second factory call overwrites a shared requiredRole.|The parameter belongs to each factory invocation. canPublish keeps editor while canModerate keeps moderator; there is no shared outer role variable here.',
'Both calls print true because the first factory call fixes the role for all later rules.|The second invocation creates its own parameter binding containing moderator. It does not reuse the environment of the first invocation.',
'The first call throws because an ordinary function cannot access requiredRole after the factory returns.|Ordinary functions form closures just as arrows can. The captured binding remains reachable through the returned function and is available during the later call.'
])
add('this-binding',1,'Core JavaScript','R149','core-javascript',
'An object method is detached and called as a plain function in strict mode.',[
'booking.read() returns B-17 because booking is its call receiver.|The member call supplies booking as this. read then accesses that object’s id property, so the first log prints B-17.',
'The detached read() throws a TypeError that is caught locally.|In this strict-mode plain call this is undefined. Accessing this.id throws before console.log receives a value, and the catch prints TypeError.',
'Calling read.bind(booking)() instead would return B-17.|bind creates an ordinary function with booking fixed as its receiver. Detaching the original method did not change its body; supplying the missing receiver repairs the property access.'
],[
'The detached call still prints B-17 because read was originally stored on booking.|Ordinary methods do not retain their original property owner. The detached plain call has undefined this in strict mode and throws on this.id.',
'The detached call prints undefined without throwing because booking is no longer its receiver.|It is this itself that is undefined, so evaluating this.id throws. A missing id on an existing object would be different; no optional chaining is used here.',
'The first booking.read() call permanently binds the function for its later plain call.|Each ordinary call determines its receiver independently. The earlier member call does not mutate or bind read for later invocations.'
])
add('object-spread',1,'Core JavaScript','R148','core-javascript',
'An object with a nested settings object is copied using object spread.',[
'The first log prints 4 because both objects retain the same settings reference.|The spread copies the settings property value, which is an object reference. Mutating copy.settings.retries changes the shared nested object read through original.',
'The outer identity comparison is false.|The object literal creates a new outer object for copy. Sharing one nested reference does not make copy and original the same outer object.',
'The settings identity comparison is true.|No second nested object was created. Both properties point to the original settings object even after its retries property changes.'
],[
'The first log prints 2 because spread recursively copies settings.|Spread is shallow. The nested reference is copied directly, so the assignment through copy changes original.settings.retries to 4.',
'The outer identity comparison is true because both objects contain the same settings.|The new outer literal has a different identity. Equality by === compares the containing references, not whether their property values match.',
'The settings identity comparison becomes false when retries is assigned.|Assigning a property inside settings mutates that object; it does not replace either settings reference. The nested identity comparison remains true.'
])
add('buffer-bytes',1,'Core APIs','R036','07-core-apis',
'A service receives UTF-8 bytes and also works with JavaScript strings.',[
'Buffer length measures bytes.|It need not match a decoded string’s number of characters.',
'A multi-byte character can be split across incoming chunks.|Transport boundaries are not guaranteed character boundaries.',
'Decoding policy matters when byte sequences are incomplete.|A streaming decoder can preserve partial character sequences.'
],[
'One UTF-8 byte always equals one complete Unicode character.|UTF-8 encodes some characters using multiple bytes.',
'Buffer length is always identical to JavaScript string length.|Byte length and UTF-16 code-unit count are different measurements.',
'Every network chunk is guaranteed to end at a character boundary.|Chunking can divide a multi-byte encoding sequence.'
])
add('event-emission',1,'Events','R034','06-events-and-event-loop',
'An EventEmitter has two ordinary synchronous listeners registered for the same event.',[
'The first emit runs A, B and C before the caller prints D.|All three listener bodies are synchronous. EventEmitter invokes them in their registration order before the emit call returns.',
'The second emit runs A and B without C.|The once registration is removed when delivered on the first emit. The two on registrations remain, so only A and B run on the next emit.',
'The full output is A, B, C, D, A, B, one entry per line.|The first synchronous emission finishes before D. The second emission reaches only the persistent registrations, so neither scheduling nor replay adds another C.'
],[
'D is printed before A because emit queues all listeners for later.|EventEmitter calls these listener functions synchronously. The first emit reaches all three bodies before returning to the D statement.',
'The second emission prints C again because once means once per emit call.|once means once for that registration’s lifetime. It is removed during its first delivery, not reinstated for each emit.',
'The first emission prints C before A and B because once listeners have priority.|once changes removal behavior, not registration order. C was registered last, so it runs after A and B on its sole delivery.'
])
add('timer-delay',1,'Core APIs','R014','07-core-apis',
'A timer is requested with a short delay while synchronous work continues.',[
'The delay does not promise an exact callback start time.|Busy execution and scheduling can postpone it.',
'The callback cannot interrupt the current synchronous JavaScript stack.|The event loop must regain control.',
'An active referenced timer can keep the process alive.|Process lifetime depends on active referenced work.'
],[
'setTimeout guarantees execution at exactly the requested millisecond.|The delay is a scheduling threshold, not an exact deadline.',
'A zero-delay timer interrupts the next synchronous statement.|It waits until the current stack finishes.',
'Calling unref cancels a timer callback.|unref changes lifetime retention, not whether the timer remains scheduled.'
])
add('filesystem-async',1,'Core APIs','R012,R111','07-core-apis',
'An HTTP handler reads a large file on every request.',[
'An asynchronous API can avoid blocking JavaScript while waiting for the read.|The event loop can service other work during the wait.',
'Errors still need a failure path when using an async API.|Asynchronous completion does not eliminate IO failures.',
'Bounded concurrency can help avoid exhausting resources under load.|Nonblocking work can still overwhelm file descriptors or memory.'
],[
'readFileSync becomes nonblocking when called inside an async function.|The synchronous call still blocks the JavaScript thread.',
'An async file read guarantees zero memory cost for a large file.|Reading the complete file still buffers its contents.',
'Filesystem paths from clients are automatically confined to the app directory.|The application must enforce its own path access policy.'
])
add('basic-routing',1,'Frameworks','R122,R123,R155','16-frameworks',
'A small Express application accepts a path parameter and sends a response.',[
'Validate client-controlled parameters before trusted use.|Routing a value does not make that value valid.',
'A route handler translates HTTP input into application work.|Request and response concerns belong at the transport boundary.',
'Each response needs a deliberate success or failure path.|Missing a response or delegation can leave a request hanging.'
],[
'A matched path parameter has automatically passed business validation.|Route matching is not a full domain validation policy.',
'Sending JSON automatically authenticates the caller.|Serialization does not establish identity.',
'Express automatically rolls back external side effects when a response fails.|Response delivery does not create a transaction around application effects.'
])

// Level 2: event loop, HTTP, errors, tests, patterns and framework lifecycle.
add('tick-queues',2,'Event loop','R033,R157','06-events-and-event-loop',
'A standalone CommonJS file schedules process.nextTick and a fulfilled-promise reaction at top level.',[
'The current synchronous stack runs before either callback.|Neither queue interrupts the active JavaScript stack.',
'In this top-level CommonJS context, nextTick drains before the promise reaction.|The module context is part of the ordering assumptions.',
'An unbounded chain of nextTick callbacks can starve other work.|Draining that queue repeatedly can delay event-loop progress.'
],[
'Top-level ordering is necessarily identical in CommonJS and ES modules.|ES module evaluation changes the relevant scheduling context.',
'nextTick is an ordinary timer callback.|It uses a distinct queue rather than the timer phase.',
'Scheduling nextTick offloads CPU work to another thread.|The callback still executes JavaScript on the same thread.'
])
add('timer-immediate',2,'Event loop','R156,R157','06-events-and-event-loop',
'A CommonJS script schedules setTimeout(fn, 0) and setImmediate(fn) at top level with no other ordering contract.',[
'Do not assume one universal top-level order between the two callbacks.|Timer readiness and event-loop timing can affect the outcome.',
'Both callbacks run after the current synchronous stack.|Neither preempts the scheduling code.',
'IO-callback context can change the useful ordering guarantees.|Scheduling location matters when reasoning about phases.'
],[
'The zero in setTimeout guarantees it always wins at top level.|A nominal zero delay does not establish that universal order.',
'setImmediate runs its callback inside the setImmediate call.|It schedules later execution.',
'Both callbacks are promise reactions.|Timers and immediates use event-loop facilities rather than the promise queue.'
])
add('http-status',2,'Networking','R158,R159','08-networking',
'A POST request tries to create a record, but its submitted fields fail validation.',[
'Use a deliberate client-error response for rejected input.|The response should distinguish invalid input from an internal failure.',
'Validation and authentication are separate checks.|Well-shaped input does not establish who the caller is.',
'Ensure the error path does not continue into record creation.|Sending a response alone does not necessarily return from the handler.'
],[
'Every validation failure must crash the Node process.|Expected request errors should be handled at the request boundary.',
'A JSON request body can be trusted without validation.|Parsing JSON only proves syntactic validity.',
'HTTP status alone rolls back database changes.|Transaction and response semantics are separate concerns.'
])
add('middleware-next',2,'Frameworks','R168,R169','16-framework-applications',
'An Express middleware rejects a request, sends a response, and then calls next() anyway.',[
'Later middleware may still run after next() is called.|Delegating continues the chain unless a different path handles it.',
'The rejection path should stop deliberately after responding.|A clear return can prevent unintended fallthrough.',
'Central error handling should have a defined response ownership policy.|Multiple handlers should not independently finish the same response.'
],[
'res.send automatically returns from every containing function.|Only an explicit control-flow action exits that function.',
'next() always means the request was accepted by business rules.|It controls middleware flow, not domain validation.',
'The framework automatically prevents all post-response side effects.|Application code can still run unless its control flow stops.'
])
add('error-boundaries',2,'Errors','R016,R044','10-error-handling',
'A try block calls a function that schedules a timer. The timer later throws.',[
'The outer synchronous catch does not surround the later callback stack.|The callback runs after the initiating stack has unwound.',
'Handle the failure inside the callback or adapt it into a handled promise.|The error channel must match the asynchronous boundary.',
'A rejected returned promise can be caught by awaiting it in a try block.|Await brings rejection into that async function’s error flow.'
],[
'Every later callback throw reaches the nearest textual try block.|Textual nesting alone does not reconnect asynchronous stacks.',
'Adding async to the caller automatically catches all timer errors.|The async keyword does not capture unrelated callback throws.',
'Ignoring the error guarantees Node will safely recover the operation.|Unhandled failure is not a recovery strategy.'
])
add('custom-errors',2,'Errors','R017,R044','10-error-handling',
'A service distinguishes an expected booking conflict from a database outage.',[
'Use stable error categories to drive deliberate handling.|Callers need more than unpredictable message text.',
'Preserve useful causes for diagnosis without exposing internals to clients.|Internal context and public response content can differ.',
'An expected business rejection can be handled without terminating the process.|Operational policy should reflect the error’s meaning.'
],[
'Every Error must map to the same client status and message.|Different failure categories often require different handling.',
'Comparing arbitrary human-readable message strings is always a stable API.|Messages can change and are a fragile classification contract.',
'Rethrowing after logging automatically undoes completed work.|Error propagation does not reverse side effects.'
])
add('unit-boundaries',2,'Testing','R020','15-testing',
'A unit test checks a service that uses a repository and a clock.',[
'Injecting those dependencies can make behavior easier to isolate.|The test can control outcomes and time deterministically.',
'Assert observable outcomes relevant to the service contract.|Tests should protect behavior rather than duplicate every implementation step.',
'Test failure cases as well as a successful response.|Error paths can expose different control-flow bugs.'
],[
'Mocking every function proves the production integration works.|Mocks do not verify that real components agree.',
'A test that never awaits an async assertion reliably catches its rejection.|Unobserved asynchronous work can outlive the test.',
'Coverage alone proves the assertions are meaningful.|Executing lines does not establish that behavior is checked.'
])
add('test-cleanup',2,'Testing','R020,R053','15-testing',
'A Jest test starts a server and opens a database pool, then the command does not terminate.',[
'Teardown must close both the HTTP server and the database pool.|The passing assertion leaves the resources opened in beforeAll alive. Closing one does not release the other handle, so both owners need cleanup.',
'The test runner must await asynchronous close operations.|Starting shutdown does not establish that the listener or pool has finished closing. Await the completion APIs so teardown finishes before the command is considered complete.',
'Open-handle diagnostics can distinguish the listener from the pool as a cause of the hang.|The shown setup owns two possible sources of retained handles. Inspecting them provides evidence for cleanup rather than relying on the successful SQL assertion.'
],[
'A passing query assertion proves the pool and listener have closed.|The assertion checks a query result, not teardown. Neither close operation is present in the shown code.',
'Closing only the HTTP listener also releases the database pool passed into startServer.|The scenario defines two separately opened resources and no shared disposal contract. Closing a listener does not inherently terminate database connections.',
'Using --forceExit would verify that the setup’s resource lifecycle is correct.|Forced process termination can hide both leaked resources. It does not establish that their close operations ran or completed.'
])
add('integration-contract',2,'Testing','R052,R053','15-testing',
'A repository mock passes all service tests, but a real SQL query uses the wrong column name.',[
'An integration test against the actual schema can reveal this mismatch.|Mocks can reproduce assumptions rather than the real contract.',
'Keep unit and integration test purposes distinct.|Fast isolated tests and real boundary checks answer different questions.',
'Use controlled test data and cleanup.|Isolation avoids failures caused by leftover records.'
],[
'A unit mock can guarantee the real SQL schema matches.|A mock is not evidence about the live schema.',
'Repeating the same mocked test is equivalent to an integration test.|Repetition does not add a real external boundary.',
'Tests should depend on records left by another test.|Cross-test dependencies make results order-sensitive.'
])
add('jsdoc-contract',2,'Development tools','R021','29-development-tools',
'A JavaScript helper returns a promise and can reject when a file is missing.',[
'Document the asynchronous return contract.|Callers need to know they receive a promise.',
'Document meaningful failure conditions.|Success-only documentation omits part of the API contract.',
'Keep documentation aligned with the actual behavior.|Stale comments can mislead readers even when they parse correctly.'
],[
'A JSDoc comment enforces runtime validation by itself.|Documentation is not automatic input enforcement.',
'Documenting a promise turns the implementation into synchronous code.|Annotations do not change scheduling semantics.',
'Every failure can be safely omitted because the return type is documented.|A return annotation does not explain rejection conditions.'
])
add('lint-role',2,'Development tools','R165,R166','29-development-tools',
'A project enables ESLint and a shared style guide alongside tests.',[
'Lint rules can catch selected static problems.|They analyze code patterns without replacing execution tests.',
'A shared configuration can make conventions repeatable.|Automated checks reduce inconsistent manual interpretation.',
'Tests still need to cover runtime behavior.|A lint-clean implementation can still be logically wrong.'
],[
'Passing ESLint proves an endpoint returns the correct data.|Static rules do not establish all application behavior.',
'A style guide can replace dependency security review.|Formatting conventions do not assess supply-chain risks.',
'Autofix always preserves the intended business semantics.|Changes still need appropriate review and verification.'
])
add('service-boundary',2,'Patterns','R062,R063','18-patterns',
'An HTTP route and a scheduled job need the same booking cancellation rules.',[
'A shared application operation can coordinate the cancellation policy.|Both entry points can call the same business behavior.',
'The HTTP adapter can translate request data and response status.|Transport details need not define the shared operation.',
'The job adapter can translate job input into the same operation.|Reuse should not require fabricating an HTTP request.'
],[
'The job must call the HTTP handler using fake req and res objects.|That couples business reuse to a transport-specific interface.',
'Copying the full cancellation logic into both adapters guarantees consistency.|Copies can drift when rules change.',
'A database repository alone should decide every HTTP status code.|Persistence and HTTP response policy are separate responsibilities.'
])
add('dependency-injection',2,'Patterns','R063','18-patterns',
'A payment service constructs a real external gateway inside every method, making tests hard to isolate.',[
'Pass the required gateway capability into the service.|Explicit dependencies allow a different implementation in tests.',
'The service can depend on behavior rather than a specific constructor.|The boundary should express what the operation needs.',
'The production composition point can choose the real adapter.|Selection of concrete dependencies can live outside business logic.'
],[
'Dependency injection requires a particular framework container.|Passing a dependency explicitly is sufficient.',
'An injected mock proves the actual remote gateway works.|It only tests behavior against the mocked capability.',
'Putting every dependency in a global variable always improves isolation.|Shared mutable globals often make tests influence one another.'
])
add('stream-backpressure',2,'Core APIs','R042,R113','07-core-apis',
'A writable stream returns false from write(chunk). The producer can generate more chunks immediately.',[
'Pause production until the stream signals drain.|The return value asks the producer to respect backpressure.',
'false does not mean the accepted chunk must be retried immediately.|Retrying that same write can duplicate data.',
'Continuing unbounded writes can grow buffered memory.|Nonblocking writes still require resource control.'
],[
'false proves the write chunk was rejected and discarded.|The signal concerns buffering pressure, not automatic discard.',
'Ignore the return value because streams use no memory.|Streams buffer data and need flow control.',
'Emit drain manually to make the destination finish faster.|The destination must signal its actual buffering state.'
])
add('stream-errors',2,'Core APIs','R042,R016','07-core-apis',
'A readable, transform and writable are connected for file processing.',[
'pipeline can coordinate forwarding and failure cleanup.|A pipeline has more lifecycle responsibility than arbitrary chained callbacks.',
'Each resource still needs a defined ownership policy.|Cleanup must account for which code owns which handles.',
'A failed transform should not be reported as a successful export.|The caller must observe the pipeline result.'
],[
'Using streams makes all IO errors impossible.|Streams still encounter read, transform and write failures.',
'Listening only for source end proves the destination finished writing.|Source completion and writable completion are different events.',
'Ignoring a rejected pipeline promise reliably reports failures.|The promise must be awaited or otherwise handled.'
])
add('url-parsing',2,'Networking','R015,R158','08-networking',
'A server receives a URL containing query parameters with percent-encoded characters.',[
'Use a URL parser for structured components.|Manual splitting can mishandle encoded delimiters.',
'Validate parsed values according to the application contract.|Parsing structure does not establish semantic validity.',
'Treat repeated query keys deliberately.|The API must decide how multiple values are interpreted.'
],[
'Every ampersand in an encoded value is a parameter boundary.|Encoded delimiters are data, not necessarily separators.',
'URL parsing automatically prevents authorization bypass.|Access control requires application-specific checks.',
'All query parameters become numbers after parsing.|Parsed parameter values remain strings unless converted.'
])
add('http-body',2,'Networking','R159,R046','08-networking',
'A Node HTTP server receives a request body in several data chunks.',[
'Body chunks may need to be assembled or streamed deliberately.|A chunk is not necessarily a complete application message.',
'Enforce an appropriate size limit.|Unbounded buffering exposes memory to client-controlled input.',
'Handle malformed input as a request failure.|Valid transport delivery does not guarantee valid JSON.'
],[
'The first data event necessarily contains the entire JSON document.|Chunk boundaries do not match document boundaries.',
'Content-Length makes every body trustworthy.|The application still needs limits and validation.',
'Calling JSON.parse on each chunk always reconstructs the original document.|Partial JSON is not independently parseable in general.'
])
add('abort-work',2,'Errors','R016,R031','10-error-handling',
'A client disconnects while a handler is waiting for an external operation that supports AbortSignal.',[
'The handler can propagate cancellation through a supported signal.|Cooperative cancellation needs an explicit API contract.',
'Handle cancellation distinctly from an unexpected server bug.|The operation may have ended for a deliberate reason.',
'An aborted call can still require cleanup.|Cancellation does not automatically dispose every acquired resource.'
],[
'Client disconnect guarantees every external side effect is rolled back.|Remote work may already have completed or may ignore cancellation.',
'An AbortController can cancel arbitrary synchronous JavaScript mid-statement.|Abort signals require cooperative handling.',
'Ignoring an aborted promise is always safe.|A rejection still needs an observed failure path.'
])
add('debugging',2,'Debugging','R018,R049','29-development-tools',
'A request intermittently fails after loading a booking and awaiting a payment lookup. Random logs have not located the failure. The engineer plans to reproduce it with a controlled request and attach a Node inspector to examine state around those steps. The deployed service can be reached from the public internet.',[
'Reproduce with a controlled input and inspect relevant state.|A repeatable request lets the engineer compare the booking and payment values at the failing boundary. Inspect those values before changing the code; changing inputs and code together would make it hard to tell which change explained the failure.',
'Use breakpoints and async context where the tool supports it.|Breakpoints around the lookup allow the engineer to examine the current booking and payment result instead of guessing from scattered logs. Supported async stack traces help relate the continuation to its origin, but do not reconstruct every earlier variable value.',
'Keep the debug endpoint restricted to trusted access.|The inspector is a separate control endpoint: a connected debugger can inspect application data and execute code in the process. Making the HTTP service public does not justify making its inspector public. Bind the inspector to a restricted interface and use a trusted tunnel when remote access is needed.'
],[
'Expose the inspector publicly and rely on its unique session URL to protect the process.|The inspector session URL is not an authentication boundary. A debugger connection can inspect state and execute code, so an address or identifier that is difficult to guess is not a substitute for restricting network access.',
'Use the async stack trace to recover the exact booking and payment values from every earlier step.|An async stack trace describes execution ancestry, not a recording of all historical state. Pause at the relevant boundaries or capture deliberately chosen diagnostic data to inspect those values; the stack alone cannot restore them.',
'Treat one successful request after several unrelated edits as proof that the original cause is fixed.|An intermittent failure can disappear on a successful run even when its cause remains. Use a repeatable case, a focused change and a regression check so the evidence connects the repair to the failing behavior.'
])
add('generator-control',1,'Asynchronous programming','R152','05-asynchronous-programming',
'A synchronous generator yields two values and then returns a final result.',[
'Calling the generator function creates an iterator without running its body yet.|Execution advances when the iterator is resumed.',
'next resumes until a yield or completion.|The iterator controls suspended execution.',
'The final return value has done: true.|It is a completion result rather than another yielded item.'
],[
'Creating the iterator eagerly runs every statement in the generator.|The body starts on the first resume.',
'Every yielded value automatically runs on a worker thread.|Generator suspension is not parallel execution.',
'for...of includes the final returned value as an ordinary yielded item.|Iteration stops at done: true.'
])

// Level 3: service design, persistence, deployment and security foundations.
add('transaction-transfer',3,'Databases','R138','17-databases',
'A transfer debits one SQL account and credits another. A failure between updates must not leave only the debit.',[
'Use one database transaction for the two updates.|Atomic commit makes the related writes succeed or fail together.',
'Roll back the transaction when a required step fails.|A failed business operation must not commit a partial transfer.',
'Use the transaction’s connection for both statements.|A transaction is bound to the relevant database session.'
],[
'Promise.all makes two independent database writes atomic.|Promise aggregation is not a database transaction.',
'Sending HTTP 500 automatically undoes the debit.|The response does not reverse committed database changes.',
'Running the credit first removes the need for a transaction.|Reversing order merely changes which partial state is possible.'
])
add('parameterized-sql',3,'Databases','R136','17-databases',
'A SQL search endpoint inserts a client-provided surname into a query.',[
'Bind surname as a query value instead of concatenating it into SQL.|O\'Reilly contains an apostrophe that the current interpolation treats as SQL syntax. A value placeholder keeps the whole surname as data while the driver handles its representation.',
'The current query can be malformed even for a normal surname.|For O\'Reilly, concatenation inserts an unmatched SQL quote. This failure does not require an attacker; it follows directly from mixing the data with the query text.',
'Keep domain validation as a separate check after adopting value binding.|Binding protects the SQL boundary, but does not decide the endpoint’s allowed surname length or whether an empty surname is acceptable.'
],[
'HTML-escaping surname is sufficient to preserve the intended SQL value.|HTML entities are designed for a different parser. They may change O\'Reilly into different data and do not provide the SQL driver’s value-binding contract.',
'Removing every apostrophe is an equivalent fix for this search.|That changes the supplied surname and can prevent finding O\'Reilly. Preserve valid input by binding it as data rather than deleting meaningful characters.',
'Putting the placeholder inside SQL quotes is the same as binding a value.|A placeholder must appear where the driver recognizes a value parameter. A quoted placeholder is generally a SQL string literal, not a request to bind surname.'
])
add('connection-pool',3,'Databases','R137','17-databases',
'A service uses a finite database pool. Requests acquire connections and sometimes fail before releasing them.',[
'Release acquired connections in a guaranteed cleanup path.|Failures must not permanently consume pool capacity.',
'Bound pool size according to database and application capacity.|More connections are not free throughput.',
'Observe queueing and acquisition timeouts.|Pool exhaustion can present as stalled requests.'
],[
'Each request should create an unlimited new pool.|That multiplies connections and resource overhead.',
'An exception automatically returns every manually acquired connection.|Explicit ownership still requires cleanup.',
'Increasing the pool without measuring database load is always safe.|A larger pool can overload the database.'
])
add('optimistic-update',3,'Databases','R138,R139','17-databases',
'Two requests load version 7 of the same record and both try to save different changes.',[
'A conditional update can check the version that was read.|A mismatch detects intervening modification.',
'Check the affected-row count when enforcing that condition.|Zero matching rows may indicate a concurrency conflict.',
'Define whether a detected conflict is retried or returned to the caller.|The application must choose its conflict policy.'
],[
'Node being single-threaded prevents concurrent database changes.|Requests and other processes can interleave.',
'A plain read followed by a plain write guarantees no lost update.|Another transaction can change the row between those operations.',
'A retry should blindly overwrite the latest version.|Conflict handling should re-evaluate the intended business change.'
])
add('indexes',3,'Databases','R136,R139','17-databases',
'A query filters by customer ID and orders by creation time. The table is large and heavily written.',[
'Inspect an execution plan before choosing an index.|The plan shows how the database accesses data.',
'A matching composite index may improve this access pattern.|Column order and query shape affect usefulness.',
'Indexes add write and storage costs.|Maintaining additional structures has a tradeoff.'
],[
'Adding indexes to every column has no downside.|Writes and storage must maintain those indexes.',
'An index guarantees every query will use it.|The optimizer can choose another plan.',
'Application response time proves the database plan without inspection.|Network and application work also contribute to latency.'
])
add('sql-nosql',3,'Databases','R135,R179,R180','17-databases',
'A team chooses storage for records with evolving fields and relationships used in frequent reports.',[
'Choose from access patterns and consistency requirements.|Labels alone do not describe the workload.',
'Consider joins, document boundaries and update patterns.|Data shape and operation boundaries drive practical tradeoffs.',
'Validate the database’s actual transaction guarantees.|Guarantees differ between products and configurations.'
],[
'Every NoSQL system has exactly the same consistency behavior.|NoSQL describes many different data models and guarantees.',
'Relational databases cannot store evolving application data.|Schema evolution is possible and requires planning.',
'Document storage automatically eliminates all data duplication problems.|Denormalization can introduce update consistency work.'
])
add('layered-service',3,'Architecture','R062,R172','18-architecture',
'A route currently validates HTTP syntax, applies booking policy, executes SQL and formats the response.',[
'Separate transport adaptation from reusable application policy.|The same operation can then serve non-HTTP entry points.',
'Keep persistence details behind an explicit boundary where useful.|Business code need not construct every SQL statement.',
'Preserve clear error contracts between layers.|Separation works only when responsibilities communicate deliberately.'
],[
'Every layer should accept Express req and res for maximum reuse.|That propagates transport coupling across the application.',
'More folders automatically create a good architecture.|Responsibility and dependency direction matter more than directory count.',
'Extracting methods guarantees atomic external effects.|Code organization does not create distributed transactions.'
])
add('microservice-cost',3,'Architecture','R064,R173','18-architecture',
'A small team considers splitting one service into several independently deployed services.',[
'Independent deployment can justify a service boundary.|Operational autonomy is a concrete benefit to evaluate.',
'Network failures and contract compatibility become explicit concerns.|Process boundaries add distributed failure modes.',
'Operational capacity matters when choosing the split.|A team must maintain observability and deployment for each service.'
],[
'A service split automatically makes all calls faster.|Network and serialization can add latency.',
'Microservices remove the need for API versioning.|Independent deployments make compatible contracts more important.',
'Using separate processes guarantees business boundaries are correct.|Process topology alone does not establish domain cohesion.'
])
add('event-contract',3,'Architecture','R174','18-architecture',
'An order service emits OrderAccepted for other services to consume asynchronously.',[
'Define a versioned payload and stable operation identity.|Consumers need an explicit interpretation and duplicate policy.',
'Treat delayed delivery as part of the application workflow.|Asynchronous observers may not see the change immediately.',
'Distinguish a notification of a fact from a request to perform work.|Events and commands communicate different intent.'
],[
'Publishing an event guarantees every consumer already finished.|Delivery and processing happen separately from publication.',
'Consumers can safely infer every future payload change.|Compatible evolution must be designed.',
'Event-driven design removes the possibility of duplicate effects.|Retries and redelivery can still repeat handling.'
])
add('cache-aside',3,'Architecture','R101','18-architecture',
'A service caches product reads while writes update a SQL source of truth.',[
'Define an invalidation or expiry strategy.|Cached values can outlive a database change.',
'Decide what to do when the cache is unavailable.|A cache dependency needs a failure policy.',
'Protect the database against many simultaneous misses.|A cache stampede can overload the backing store.'
],[
'A cache hit proves the value is the latest committed version.|Cache freshness depends on its consistency policy.',
'Caching makes authorization unnecessary for the cached response.|Access checks still apply to data delivery.',
'A shared cache automatically makes multi-step database changes atomic.|Caching and transaction boundaries are separate mechanisms.'
])
add('retry-safety',3,'Architecture','R099,R101','18-architecture',
'An outbound request times out after the remote system might have completed a charge.',[
'The outcome is uncertain rather than necessarily failed.|A timeout does not reveal what the remote service committed.',
'Use an idempotency contract before retrying a charge.|A repeated request must not repeat the monetary effect.',
'Bound retries and use backoff appropriate to the failure.|Unlimited immediate retries can amplify an outage.'
],[
'A timeout proves the remote system did nothing.|The response can be lost after a successful operation.',
'Retrying every failure forever guarantees availability.|Unbounded retries consume capacity and can prevent recovery.',
'A new random operation ID on each retry provides deduplication.|Retries need a stable identity to represent the same operation.'
])
add('circuit-breaker',3,'Architecture','R101','18-architecture',
'A downstream dependency fails repeatedly and callers keep waiting for long timeouts.',[
'A circuit breaker can fail fast while the dependency is unhealthy.|It limits repeated work against a known failing boundary.',
'A recovery probe policy is needed.|The system needs a controlled way to test recovery.',
'A fallback must preserve an acceptable application contract.|Returning arbitrary data can violate business expectations.'
],[
'A breaker makes the downstream dependency itself reliable.|It controls callers rather than repairing the dependency.',
'An open circuit guarantees no user-visible failure.|Failing fast can still produce a deliberate error response.',
'A breaker replaces all deadlines and retry policies.|These mechanisms address related but distinct concerns.'
])
add('jwt-verification',3,'Authorization','R019','13-authentication-and-authorization',
'An API receives a JWT in a bearer token header.',[
'Verify the signature using a trusted verification configuration.|Decoding alone does not establish authenticity.',
'Validate expected issuer, audience and time constraints.|A valid signature alone does not prove the token is intended for this API.',
'Keep authorization checks for the requested resource.|Identity claims do not automatically grant every permission.'
],[
'Base64-decoding the payload proves it is trustworthy.|Payload decoding does not verify its signature.',
'Every signed JWT hides its payload from the bearer.|Signing is integrity protection, not necessarily encryption.',
'A token for another audience is always valid here if the signature checks.|Audience validation prevents using a token at the wrong recipient.'
])
add('authn-authz',3,'Authorization','R019,R085','13-authentication-and-authorization',
'A signed-in customer requests a booking belonging to another customer.',[
'Authentication identifies the caller.|It answers who is making the request.',
'Authorization must check access to the specific booking.|Ownership or other policy must be enforced for that resource.',
'Check permissions on the server for each protected operation.|Client-side controls cannot enforce the server’s trust boundary.'
],[
'Being signed in proves access to every booking.|Identity and permission are separate questions.',
'Hiding a button in the UI is sufficient access control.|A caller can send requests without using that UI.',
'An unpredictable booking ID replaces an ownership check.|Identifiers are not a complete authorization policy.'
])
add('tls-boundary',3,'Networking','R045','08-networking',
'TLS terminates at a reverse proxy before traffic reaches a Node service.',[
'Identify whether the proxy-to-service hop needs protection.|Termination does not automatically encrypt subsequent hops.',
'Trust forwarding headers only from configured trusted proxies.|A client-supplied header is not proof of transport security.',
'TLS protects traffic in transit on the secured connection.|It does not replace application authorization.'
],[
'HTTPS automatically prevents every SQL injection.|Transport encryption does not validate query construction.',
'Any X-Forwarded-Proto header proves the client used TLS.|The header can be forged unless the proxy trust boundary is enforced.',
'TLS guarantees the application stores no sensitive data in logs.|Logging policy is an application concern.'
])
add('docker-image',3,'Containerization','R061,R103','23-containerization',
'A Node application is packaged into a Docker image for deployment.',[
'An image is a filesystem and configuration artifact used to start containers.|A running container is an instance rather than the image itself.',
'Keep secrets out of committed image layers.|Removing a file in a later layer may not remove earlier-layer contents.',
'Pin and update base images deliberately.|Reproducibility and patch maintenance are both necessary.'
],[
'An image and a running container are the same lifecycle object.|An image can start multiple distinct container instances.',
'Copying a secret and deleting it in the next layer reliably erases it.|Earlier layers can retain the copied data.',
'Containers automatically share application memory between replicas.|Separate processes do not gain shared JavaScript heap state.'
])
add('docker-network',3,'Containerization','R060,R061','23-containerization',
'A Compose application runs an API and a database in separate containers on a shared network.',[
'Use the configured service hostname to reach the database container.|Service discovery is distinct from the caller’s own loopback.',
'Wait or retry within bounds for dependency readiness.|Starting a process does not prove the database accepts requests.',
'Configure credentials and network access explicitly.|Network membership alone is not a credential policy.'
],[
'localhost in the API container always identifies the database container.|Loopback refers to that container’s network context.',
'A container being started guarantees its application is ready.|Startup and readiness are different states.',
'Exposing a database port is required for every internal service call.|Services can communicate on an internal network without host publication.'
])
add('graceful-shutdown',3,'Deployment','R112,R065','24-deployment',
'A deployment sends SIGTERM to a Node HTTP service that has in-flight requests and a database pool.',[
'Stop accepting new work before completing shutdown.|Draining needs a boundary for incoming requests.',
'Allow bounded completion and close owned resources.|An endless drain can block deployment indefinitely.',
'Make readiness reflect that the instance is leaving service.|Traffic routing should not keep choosing a draining instance.'
],[
'Immediately exiting guarantees every response has flushed.|Forced termination can interrupt network and log writes.',
'Closing only the HTTP listener always closes every database connection.|Each resource has its own lifecycle.',
'Ignoring SIGTERM forever is a graceful-shutdown policy.|Graceful shutdown needs a completion deadline.'
])
add('readiness-liveness',3,'Deployment','R143','24-deployment',
'A service process is alive but cannot currently accept useful traffic because a required dependency is unavailable.',[
'Readiness should represent whether traffic can be served.|Being alive is weaker than being ready.',
'Liveness should avoid unnecessary restart loops during shared outages.|Restarting healthy processes cannot necessarily fix a dependency outage.',
'Probe design should reflect the deployment’s routing and restart behavior.|The effect of a probe matters as much as its endpoint.'
],[
'An open TCP port proves every business operation works.|The listener may be healthy while dependencies are unavailable.',
'Every downstream timeout must always fail liveness.|That can create harmful restart storms.',
'A successful health probe authorizes all requests to the service.|Health checks and caller permissions are unrelated.'
])
add('ci-pipeline',3,'Deployment','R065','24-deployment',
'A release pipeline builds an artifact, runs tests, and deploys a service.',[
'Propagate failing build and test exit statuses.|A pipeline must not silently continue after a required check fails.',
'Deploy the artifact that was actually validated.|Rebuilding different contents after checks weakens evidence.',
'Keep deployment secrets scoped to the jobs that need them.|Least privilege limits accidental or malicious exposure.'
],[
'A successful build proves all runtime behavior is correct.|Compilation and tests cover different failure modes.',
'Printing a red error message is sufficient if the command exits zero.|CI relies on failure propagation rather than terminal color.',
'Every pull request should receive unrestricted production credentials.|Untrusted changes should not inherit unnecessary deployment privileges.'
])
add('cloud-model',3,'Cloud','R140,R141,R181','30-cloud-fundamentals',
'A team compares a virtual machine, a managed app platform and a function runtime for its Node service.',[
'Compare which operational responsibilities each model retains.|Managed services move some responsibilities, not all of them.',
'Consider execution lifetime and scaling constraints.|A deployment target must fit the workload’s lifecycle.',
'Account for networking, storage and identity dependencies.|Compute selection alone does not describe the full system.'
],[
'Managed compute removes all security responsibilities from the application team.|Application configuration and access policy still matter.',
'A function runtime guarantees unlimited execution duration.|Function services have platform-specific limits.',
'All cloud deployment targets have identical filesystem persistence.|Storage lifetime varies by service and configuration.'
])
add('serverless-reuse',3,'Serverless','R056,R057,R182','20-serverless',
'A function runtime may reuse a warm process for later invocations, but reuse is not guaranteed.',[
'Expensive reusable clients can sometimes be initialized outside the handler.|Warm reuse can reduce repeated initialization costs.',
'Do not rely on process memory as durable business storage.|Another invocation may run in a different process.',
'Avoid retaining request-specific mutable state across invocations.|Warm reuse can otherwise leak state between callers.'
],[
'A warm process is guaranteed for every subsequent invocation.|The platform controls instance lifetime.',
'A local variable provides a durable cross-instance coordination lock.|Process-local state does not coordinate separate instances.',
'Handler completion guarantees detached asynchronous work will finish.|Runtime freezing or termination can interrupt unawaited work.'
])
add('serverless-retry',3,'Serverless','R057,R182','20-serverless',
'A function consumes an event source that may retry after a timeout.',[
'Design effects to tolerate duplicate invocation.|Delivery and timeout behavior can repeat an event.',
'Keep a stable business operation key for deduplication.|Invocation identity may change while the business operation stays the same.',
'Observe platform retry and failure-destination policy.|The handler is only one part of delivery behavior.'
],[
'A function invocation is guaranteed to occur exactly once for every source.|Delivery guarantees depend on the trigger and failure path.',
'Timeout proves the function performed no external work.|Effects may have completed before the response was lost.',
'Generating a new deduplication key per retry avoids duplicate charges.|A new key makes the same operation look unrelated.'
])
add('configuration-secrets',3,'Cloud','R142','30-cloud-fundamentals',
'A deployment must provide database credentials to the application.',[
'Use an appropriate secret delivery mechanism.|Credentials should not need to be embedded in source.',
'Restrict secret access to the application identity that needs it.|Least privilege reduces exposure.',
'Plan rotation and avoid logging the secret value.|Secret management includes lifecycle and observability policies.'
],[
'A value is non-sensitive once stored in an environment variable.|The delivery channel does not change the secret’s sensitivity.',
'Committing credentials is safe when the repository is temporarily private.|History and future access can expose those values.',
'Masking a password in one log line guarantees it cannot leak elsewhere.|Other logs, traces and exceptions need their own controls.'
])
add('load-balancing',3,'Cloud','R145','30-cloud-fundamentals',
'An HTTP application runs in three replicas behind a load balancer.',[
'Keep shared durable state outside a single replica’s memory.|A later request may reach another instance.',
'Use readiness information when selecting healthy targets.|Traffic should avoid instances that cannot serve useful work.',
'Define session affinity or shared session storage when needed.|State handling must fit the routing policy.'
],[
'Adding replicas shares the JavaScript heap automatically.|Each process retains its own memory.',
'A load balancer guarantees every request reaches the same replica.|Routing can distribute requests across targets.',
'Replicas remove the need for database capacity planning.|All replicas can still contend for the same database.'
])
add('cpu-isolation',3,'Concurrency','R080','09-concurrency',
'A request performs a long CPU-heavy calculation and unrelated requests become slow.',[
'CPU work on the event-loop thread can delay other requests.|A single active JavaScript stack blocks progress on that thread.',
'Workers or separate processes can isolate appropriate CPU work.|They provide different execution resources and boundaries.',
'Measure serialization and coordination costs before moving tiny tasks.|Offloading has overhead as well as benefits.'
],[
'Wrapping the calculation in Promise.resolve moves it off-thread.|Promises do not inherently create parallel execution.',
'Adding await before a synchronous calculation makes it nonblocking.|The calculation still runs synchronously when evaluated.',
'More worker processes always improve latency regardless of CPU capacity.|Oversubscription and coordination can reduce performance.'
])
add('scaling-limits',3,'Architecture','R101','18-architecture',
'CPU is low on each API replica, but the shared database is saturated as replicas increase.',[
'Identify the database bottleneck before scaling API replicas further.|More callers may only increase contention.',
'Bound application concurrency and inspect slow operations.|Control of offered load can protect the shared dependency.',
'Use workload measurements to select the next optimization.|An architectural change should target the observed constraint.'
],[
'Horizontal API scaling guarantees proportional total throughput.|Shared bottlenecks can cap the whole system.',
'Low API CPU proves the database cannot be the bottleneck.|Waiting for a busy database can leave API CPU idle.',
'Disabling all timeouts eliminates saturation.|It can retain more waiting work and worsen resource exhaustion.'
])
add('pagination',3,'Databases','R139','17-databases',
'A list endpoint reads a large, frequently changing table ordered by creation time and ID.',[
'Use a stable ordering that resolves ties.|A deterministic order helps define page boundaries.',
'Consider cursor-based pagination for deep or changing result sets.|A cursor can express progress relative to an ordered key.',
'Validate page size and cursor input.|Pagination parameters remain client-controlled data.'
],[
'An unlimited page size is harmless because the API is asynchronous.|Large results still cost memory, IO and database work.',
'Ordering only by a non-unique timestamp always provides a stable boundary.|Equal timestamps need a deliberate tie-breaker.',
'Every cursor automatically authorizes access to its referenced records.|Authorization must still constrain the underlying query.'
])
add('documentation-api',3,'Development tools','R055,R177','29-development-tools',
'A service publishes an OpenAPI specification for client teams.',[
'Describe meaningful request and response schemas.|Consumers need a usable contract beyond endpoint names.',
'Include expected error responses.|Failure behavior is part of the API contract.',
'Check implementation and specification for drift.|A published document can become stale.'
],[
'Publishing OpenAPI automatically validates every runtime request.|Validation requires explicit integration.',
'Generated client code guarantees the live service matches the document.|Generation only follows the supplied specification.',
'Error responses are implementation details that clients never need.|Clients must handle failures deliberately.'
])
add('ssh-operations',3,'Deployment','R066','24-deployment',
'An engineer needs remote access to diagnose a deployed Node service.',[
'Use scoped credentials and an auditable access path.|Operational access should follow least privilege.',
'Avoid embedding remote secrets into shell history or shared logs.|Diagnostic commands can expose sensitive values.',
'Prefer reproducible deployment changes over unexplained manual edits.|Repeatable changes are easier to audit and recover.'
],[
'An SSH connection proves all commands are safe for production.|Authorization to connect does not establish command correctness.',
'Running a command as root is required for every Node diagnosis.|Many investigations can use a narrower privilege level.',
'Manual edits on one replica automatically update every deployment artifact.|A running instance and a versioned artifact have separate lifecycles.'
])

add('oauth-code',4,'Security','R186','13-authentication-and-authorization',
'A browser application uses an OAuth authorization-code flow with PKCE.',[
'PKCE binds code redemption to a verifier associated with the authorization request.|A stolen code alone should not be enough to redeem it.',
'OAuth access tokens represent delegated access to resources.|OAuth authorization is not by itself a complete user-login identity protocol.',
'Validate redirect and request-correlation policies.|The flow needs protection against redirect misuse and request substitution.'
],[
'PKCE turns the browser into a safe store for a permanent client secret.|A public client cannot reliably conceal such a secret.',
'Any OAuth access token automatically proves a verified login identity for this client.|Identity use requires the appropriate protocol and validation.',
'An arbitrary caller-supplied redirect URI is always safe.|Redirect destinations must follow the authorization server’s registration policy.'
])
add('password-storage',4,'Security','R051,R187','14-security',
'A service stores passwords for later login verification.',[
'Use a suitable password-hashing scheme with a per-password salt.|Password verification needs resistance to offline guessing.',
'Tune work factors for the service’s security and capacity requirements.|Verification cost is a deliberate tradeoff.',
'Avoid recording submitted passwords in logs.|Observability should not create a second credential store.'
],[
'A fast unsalted hash is sufficient because hashes cannot be guessed.|Attackers can test candidate passwords offline.',
'Encrypting every password with one app key eliminates credential exposure risk.|A compromised key can reveal all reversible passwords.',
'Salting removes the need for a deliberately costly password hash.|Salt and computational cost address different attack advantages.'
])
add('helmet-scope',4,'Security','R087','14-security',
'An Express service adds Helmet while reviewing its security posture.',[
'Helmet can configure useful HTTP response security headers.|It addresses selected browser-facing protections.',
'Input validation and authorization are still required.|Headers do not enforce business permissions or all input policies.',
'Configure headers to fit the actual application.|Security defaults may need deliberate compatibility decisions.'
],[
'Helmet makes SQL string interpolation safe.|HTTP headers do not parameterize database queries.',
'Helmet verifies every bearer token automatically.|Authentication needs its own middleware and verification policy.',
'A security-header package guarantees the service has no vulnerabilities.|Security requires multiple controls and ongoing review.'
])
add('npm-audit',4,'Security','R086,R089','14-security',
'A dependency audit reports a vulnerability with an available major-version update.',[
'Assess whether the vulnerable code is reachable in the application.|Exposure depends on actual usage and environment.',
'Review and test the proposed dependency change.|A major update can alter behavior or compatibility.',
'Keep an explicit remediation or accepted-risk record.|A finding should lead to a deliberate decision.'
],[
'Force-install every proposed upgrade without compatibility checks.|Automated remediation can introduce breaking changes.',
'A clean audit proves all application code is secure.|Advisory databases do not cover every vulnerability.',
'A transitive dependency can never affect the application.|Transitive code may execute within the application’s trust boundary.'
])
add('sandboxing',4,'Security','R088','14-security',
'A service wants to execute JavaScript supplied by untrusted users.',[
'Treat this as a separate hostile-code execution boundary.|Untrusted code can try to access resources or exhaust capacity.',
'Use strong isolation and resource limits appropriate to the threat model.|A timeout alone is not a complete containment mechanism.',
'Keep secrets and unnecessary capabilities outside that boundary.|Reducing accessible authority limits potential damage.'
],[
'Node vm is a complete security boundary for hostile code.|It is not a general guarantee of safe untrusted-code execution.',
'A try/catch prevents an infinite loop from consuming CPU.|A nonterminating synchronous loop never reaches that catch.',
'Disabling one global property removes every escape and denial-of-service risk.|Containment requires a broader capability and isolation design.'
])
add('csrf-cors',4,'Security','R051,R187','14-security',
'A browser API uses cookies that are automatically attached to requests.',[
'Evaluate CSRF protection for state-changing requests.|Automatic cookie attachment creates a relevant cross-site request risk.',
'CORS and authorization solve different problems.|Browser response sharing rules are not server access-control policy.',
'Use cookie attributes as part of a broader session policy.|Secure, HttpOnly and SameSite address different concerns.'
],[
'CORS prevents every cross-site request from reaching a server.|It primarily controls browser access to responses, not all request delivery.',
'HttpOnly prevents the browser from attaching cookies to requests.|It restricts script access rather than ordinary cookie sending.',
'An authenticated cookie proves the user deliberately initiated every request.|That is the distinction a CSRF defense must address.'
])
add('tls-verification',4,'Security','R184,R185','14-security',
'An outbound HTTPS client fails certificate verification in production.',[
'Investigate trust chain and hostname configuration.|Verification must match the intended authenticated endpoint.',
'Use the appropriate trusted CA configuration for the deployment.|Private trust infrastructure needs deliberate configuration.',
'Keep certificate validation enabled while fixing the cause.|Disabling verification removes a critical authentication check.'
],[
'Setting certificate rejection off permanently is an equivalent secure fix.|Encryption without proper endpoint verification permits impersonation.',
'Every certificate from any hostname is valid for this connection.|Hostname identity is part of verification.',
'HTTPS prevents the caller from sending a token to the wrong application by mistake.|Application endpoint and audience configuration still matter.'
])
add('auth-strategy',4,'Authorization','R050,R083','13-authentication-and-authorization',
'A Passport-based application uses more than one authentication strategy.',[
'A strategy handles a particular authentication mechanism.|Different credentials can need different verification adapters.',
'Define how authenticated identity reaches later middleware.|The strategy result must integrate with request handling.',
'Keep resource authorization distinct from credential verification.|A valid identity does not imply access to every object.'
],[
'Installing Passport automatically authorizes all routes correctly.|Protected routes still need explicit integration and policy.',
'Every strategy necessarily creates a server session.|Session behavior depends on configuration and the selected mechanism.',
'A successful strategy must expose every credential to application logs.|Credentials should remain restricted and be redacted.'
])
add('key-rotation',4,'Authorization','R084,R085','13-authentication-and-authorization',
'A token issuer rotates signing keys while previously issued tokens may still be valid.',[
'Define a trusted key-selection and rollover policy.|Verification needs continuity without trusting arbitrary input.',
'Use a key identifier only within a trusted issuer configuration.|Untrusted token fields must not choose arbitrary trust roots.',
'Bound key caching and account for unknown-key failures.|Rotation needs a controlled refresh and failure strategy.'
],[
'A token can specify any key URL and the verifier should trust it.|That lets the sender choose its own verification authority.',
'Changing keys automatically revokes every previously accepted token everywhere.|Verifier caches and validity policies affect that outcome.',
'A signature from any issuer is sufficient when the algorithm matches.|Issuer and audience remain part of the trust contract.'
])
add('event-loop-lag',4,'Performance','R048,R078','12-performance-and-v8',
'Request latency rises while database timing stays normal and event-loop delay increases.',[
'Investigate synchronous CPU work and long callbacks.|They can delay unrelated work on the event-loop thread.',
'Use profiling to locate expensive execution paths.|Measurements identify where CPU time is spent.',
'Correlate latency with load and resource behavior.|A single metric rarely explains an entire incident.'
],[
'High event-loop delay proves the database is the only cause.|The observation also points toward local scheduling delays.',
'Adding more awaits automatically divides a synchronous loop across cores.|Await syntax does not create CPU parallelism.',
'Average latency alone is enough to rule out severe tail delays.|Averages can hide slow outliers.'
])
add('memory-leak',4,'Performance','R082','12-performance-and-v8',
'A long-running service’s retained heap grows after repeated completed requests.',[
'Compare heap snapshots under a reproducible workload.|Retained references can reveal why objects remain reachable.',
'Inspect unbounded caches and listener retention.|References from long-lived owners can retain request data.',
'Distinguish a growing retained heap from temporary allocation spikes.|Garbage collection and workload shape affect transient usage.'
],[
'Calling garbage collection guarantees a referenced object is freed.|Reachable objects remain live.',
'More RAM fixes the ownership bug permanently.|It can postpone failure without removing retention.',
'Every high memory reading is proof of a leak.|Caching, buffers and workload can raise memory legitimately.'
])
add('benchmark-design',4,'Performance','R079,R091','12-performance-and-v8',
'A team compares two implementations using one cold invocation on a developer laptop.',[
'Use a representative workload and repeated measurements.|One invocation is weak evidence about runtime performance.',
'Account for warmup and measurement overhead.|The measurement process can affect the observed result.',
'Evaluate correctness alongside throughput and latency.|A faster incorrect result is not an acceptable replacement.'
],[
'The shortest source file must be the fastest implementation.|Source size does not determine execution cost.',
'A single cold measurement proves production tail latency.|Different workload and runtime state can dominate.',
'Only successful requests should count when reporting load-test performance.|Failures and dropped work affect the interpretation.'
])
add('v8-shapes',4,'V8','R077','12-performance-and-v8',
'A hot object-processing path is slow, and an engineer proposes changing object layouts.',[
'Measure whether that path is actually a bottleneck.|Speculative micro-optimization can target the wrong cost.',
'Consistent object shapes can help runtime optimization in some workloads.|V8 uses runtime information, but benefits are workload-dependent.',
'Keep the optimization tied to observed behavior and readability cost.|An implementation trick needs a justified tradeoff.'
],[
'One object-shape rule guarantees maximum performance for every V8 release.|Optimization behavior and workloads vary.',
'V8 optimization makes blocking IO asynchronous.|JavaScript engine optimization does not change an API’s IO contract.',
'A benchmark on a different operation proves this hot path improves.|Measurement must represent the code being changed.'
])
add('worker-messages',4,'Concurrency','R037,R080','09-concurrency',
'A Node service sends data to worker threads for CPU-heavy processing.',[
'Include message transfer or cloning costs in the design.|Moving data can offset parallel execution benefits.',
'Use an explicit protocol for completion and errors.|A worker boundary needs observable outcomes.',
'Differentiate workers from process-level isolation.|Threads and processes have different sharing and failure characteristics.'
],[
'Every object passed to a worker remains a shared mutable object automatically.|Ordinary message passing does not imply shared object identity.',
'Worker creation has zero startup or memory cost.|Workers consume resources and can benefit from pooling.',
'A worker removes the need for timeouts or cancellation policy.|Parallel work still needs lifecycle control.'
])
add('cluster-state',4,'Concurrency','R037','09-concurrency',
'A cluster deployment runs multiple Node workers handling HTTP requests.',[
'Ordinary JavaScript state remains local to each worker process.|Processes do not share their heaps by default.',
'Use shared external state or IPC for deliberate coordination.|Cross-worker agreement needs a mechanism.',
'Define worker crash and restart behavior.|Replication does not automatically specify recovery.'
],[
'A global Map is automatically consistent across cluster workers.|Each worker has its own global state.',
'Cluster makes synchronous work nonblocking inside each worker.|Each worker can still block its own event loop.',
'Forking workers guarantees every database transaction runs once globally.|Application concurrency and duplicate policies are still required.'
])
add('crypto-random',4,'Core APIs','R038','07-core-apis',
'A service generates password-reset tokens that must resist guessing.',[
'Use a cryptographically suitable randomness source.|Predictable randomness weakens bearer secrets.',
'Set adequate entropy and expiry for the token contract.|Length alone is not the whole lifecycle policy.',
'Avoid exposing live tokens in logs or analytics.|The token itself can grant account access.'
],[
'Math.random is designed to generate security-sensitive bearer tokens.|It is not a cryptographic randomness API.',
'Encoding a predictable counter as Base64 makes it unguessable.|Encoding does not add entropy.',
'A longer token removes the need for expiry and one-time-use policy.|Lifecycle controls address separate risks.'
])
add('stream-memory',4,'Core APIs','R115,R118','07-core-apis',
'A service transforms multi-gigabyte files using streams.',[
'Respect backpressure across the whole pipeline.|One unbounded stage can defeat bounded buffering.',
'Handle errors and cancellation at pipeline boundaries.|Large transfers still need failure cleanup.',
'Measure peak buffering rather than assuming streams use no memory.|Streams maintain internal buffers and application state.'
],[
'Collecting every chunk into an array preserves constant memory use.|The array retains the entire content.',
'A small highWaterMark is a universal hard cap on all process memory.|It does not bound unrelated allocations or every buffering behavior.',
'An asynchronous transform is safe to invoke with unlimited concurrency.|Concurrent work can still exhaust memory or dependencies.'
])
add('async-context',4,'Core APIs','R119','07-core-apis',
'A service uses AsyncLocalStorage to attach a request correlation ID to supported async work.',[
'Initialize a separate context at each request boundary.|The scope must identify the request being processed.',
'Use the context for correlation without putting secret payloads into it.|Useful tracing does not require unrestricted sensitive data.',
'Test propagation at unusual callback boundaries.|Adapters can require explicit attention to context continuity.'
],[
'A global mutable request ID is equivalent under overlapping requests.|Concurrent async request lifetimes can overwrite the global value.',
'AsyncLocalStorage makes database operations transactional.|Context propagation is not atomicity.',
'A correlation ID automatically authorizes the caller.|Tracing identity is not an access-control decision.'
])
add('framework-error-policy',4,'Frameworks','R130,R188','16-advanced-api-frameworks',
'A framework application needs consistent error responses without leaking database internals.',[
'Centralize translation of known errors into public responses.|A common policy prevents adapter inconsistencies.',
'Keep useful internal diagnostic detail in restricted telemetry.|Diagnosis and client-facing content serve different audiences.',
'Test failure behavior across important request paths.|A convention is not enough unless handlers follow it.'
],[
'Returning every raw stack trace is necessary for client usability.|Stacks can expose internals and secrets.',
'A global handler repairs every already-sent response.|Response state can limit what a later handler can change.',
'An error interceptor makes external side effects atomic.|Response interception does not provide transaction guarantees.'
])
add('framework-hooks',4,'Frameworks','R131','16-advanced-api-frameworks',
'A framework extension allocates a client during startup and uses it in handlers.',[
'Attach allocation and disposal to appropriate lifecycle hooks.|The framework lifecycle can define ownership.',
'Wait for required initialization before declaring readiness.|Handlers should not receive an unusable dependency.',
'Ensure shutdown closes the client exactly as the ownership contract requires.|Cleanup must be intentional rather than accidental.'
],[
'A dependency-injection container guarantees every external handle closes automatically.|Disposal still requires integration and ownership rules.',
'Starting initialization without awaiting it proves readiness.|The operation may still be incomplete or failed.',
'Lifecycle hooks eliminate all ordering dependencies.|Hook ordering is itself part of the design.'
])
add('transaction-isolation',4,'Databases','R138','17-databases',
'Two concurrent transactions read and update related rows under a database’s configured isolation level.',[
'Know which anomalies the actual isolation level permits.|Transaction existence alone does not define all concurrency guarantees.',
'Use locking or conditional updates when the business invariant needs them.|Atomic commit and safe concurrent decisions are different concerns.',
'Handle retryable conflicts within a bounded policy.|Stronger isolation may reject conflicting transactions.'
],[
'Every transaction automatically runs as if no other transaction exists.|That depends on the isolation guarantee.',
'An ORM method name proves the database isolation level.|Configuration and database semantics determine the guarantee.',
'Retrying one statement outside its original transaction always preserves the invariant.|The operation may need to re-evaluate the whole transactional decision.'
])
add('outbox',4,'Databases','R100,R138','17-databases',
'A service must update an order and arrange an event, but its SQL database and broker cannot share one transaction.',[
'An outbox can record publication intent in the same SQL transaction.|It couples the durable state change with a durable work record.',
'A relay can publish committed outbox records later.|Publication can occur after the database transaction.',
'Consumers still need duplicate-tolerant effects.|A relay retry can publish the same intent again.'
],[
'Calling the broker after commit guarantees it cannot fail.|The network operation remains a separate failure boundary.',
'An outbox guarantees every downstream effect happens exactly once.|It does not remove all duplicate delivery or processing risks.',
'Publishing before the transaction guarantees no phantom event.|The database transaction can still roll back afterward.'
])
add('consistency-partition',4,'Architecture','R100,R102','18-architecture',
'A replicated store loses communication between regions while clients continue making conflicting writes.',[
'Define which operations must reject, wait or accept potential divergence.|A partition forces an explicit consistency and availability policy.',
'Explain the consistency model used by the application.|Different reads and writes can offer different guarantees.',
'Plan conflict handling when writes are accepted independently.|Divergent histories need a reconciliation rule.'
],[
'Adding replicas eliminates the possibility of a network partition.|More nodes do not make communication infallible.',
'Availability and immediate agreement are always both guaranteed during every partition.|Partition behavior has unavoidable tradeoffs.',
'Eventual consistency means conflicts cannot occur.|Convergence policy must account for conflicting updates.'
])
add('least-privilege-db',4,'Security','R051,R187','14-security',
'A public API connects to a database with an administrator account.',[
'Use a runtime role with only necessary permissions.|A compromised application should not inherit avoidable authority.',
'Separate migration privileges from ordinary request privileges.|Schema changes need not be allowed for every request.',
'Restrict network access and protect credentials as separate controls.|Least privilege benefits from multiple boundaries.'
],[
'Parameterizing queries makes administrator credentials harmless.|SQL safety does not remove excess permission risk.',
'A private subnet makes password exposure irrelevant.|Internal reachability is not a complete credential defense.',
'The API must be able to drop every table to perform a simple SELECT.|Read operations do not require destructive privileges.'
])
add('performance-budget',4,'Performance','R078,R079','12-performance-and-v8',
'A new release improves average latency but increases timeouts and p99 latency under the same load.',[
'Inspect tail latency and failure rate, not only the average.|Users can experience severe delays hidden by the mean.',
'Compare equivalent workloads and resource limits.|A fair comparison controls relevant conditions.',
'Consider whether faster successful requests hide dropped work.|Excluding failures can make throughput claims misleading.'
],[
'A better average proves every user experience improved.|The distribution can worsen at its tail.',
'Timeouts should be omitted from all performance reports.|Failures are part of the observed service behavior.',
'Unbounded concurrency always gives the most useful production benchmark.|It can test overload rather than the intended workload.'
])

add('consumer-ack',5,'Messaging','R059,R097','19-messaging',
'A consumer writes a durable invoice and then acknowledges its broker delivery. It may crash between those steps.',[
'Redelivery can occur after the invoice was written.|The broker may not have observed the acknowledgement before the crash.',
'Make the invoice effect duplicate-tolerant using stable operation identity.|The same business operation can have several delivery attempts.',
'Acknowledge only according to the agreed success boundary.|Acknowledgement timing changes loss and redelivery risks.'
],[
'Acknowledging before the write guarantees the invoice cannot be lost.|A crash after acknowledgement can leave the write undone.',
'A manual acknowledgement proves exactly-once business effects.|It reports delivery handling, not universal effect deduplication.',
'A new delivery tag means the invoice must be a new business operation.|Transport delivery identity can differ from business identity.'
])
add('publisher-confirm',5,'Messaging','R059,R097','19-messaging',
'A RabbitMQ publisher receives a broker confirmation for a message.',[
'The confirmation concerns broker acceptance, not completion of consumer work.|Publisher confirms and consumer acknowledgements are separate mechanisms.',
'An uncertain publish outcome can require duplicate-safe retry.|A lost confirmation can leave the publisher unsure what was accepted.',
'Define routing and durability requirements separately.|A confirmation alone is not a full end-to-end business contract.'
],[
'A publisher confirm proves the customer has already received a refund.|Consumer business work is downstream of broker acceptance.',
'A lost confirmation proves the broker discarded the message.|The confirmation itself may have been lost.',
'Publisher confirms replace consumer acknowledgements.|They cover different parts of message delivery.'
])
add('prefetch',5,'Messaging','R059,R097','19-messaging',
'A queue consumer can receive many unacknowledged deliveries while processing slow tasks.',[
'Use a suitable prefetch policy to bound outstanding deliveries.|It controls delivery pressure rather than making work free.',
'Match processing concurrency to resource capacity.|Each active task can consume memory and downstream connections.',
'Observe throughput and acknowledgement latency when tuning.|A useful limit depends on workload behavior.'
],[
'Unlimited prefetch always minimizes latency and memory.|More outstanding work can exhaust resources and increase queueing.',
'Prefetch makes consumer effects transactional with the broker.|Flow control is not a transaction boundary.',
'An acknowledged task always remains counted as outstanding forever.|Acknowledgements release the relevant unacknowledged-delivery capacity.'
])
add('poison-message',5,'Messaging','R097','19-messaging',
'A malformed message repeatedly fails validation and is immediately requeued.',[
'Use bounded attempts and an explicit failure destination or handling policy.|Permanent failure should not create an endless hot loop.',
'Record enough diagnostic context without logging secrets.|Operators need evidence to understand and repair the message.',
'Distinguish transient dependency failure from invalid payload.|Different failure causes need different retry policies.'
],[
'Immediate infinite requeue guarantees eventual success for malformed data.|Unchanged invalid input will continue to fail.',
'Dropping the message silently is always equivalent to successful processing.|It hides an uncompleted business operation.',
'Retries require changing the message’s business operation ID every time.|Stable identity is needed to relate attempts to one operation.'
])
add('kafka-order',5,'Messaging','R059','19-messaging',
'A Kafka topic has several partitions, and events for an account must be processed in order.',[
'Partition assignment matters for the ordering contract.|Ordering is defined within a partition, not globally across the topic.',
'Use a deliberate partitioning key for related events.|Related keys can be kept in the same partition under the chosen policy.',
'Application processing concurrency can affect observed effect order.|Ordered log delivery alone does not serialize all external effects.'
],[
'Kafka guarantees one global order across every topic partition.|Partitions have separate ordered logs.',
'Increasing partition count automatically preserves every previous key-placement assumption.|Partitioning changes need review.',
'An offset in one partition is directly comparable as a global order to another partition’s offset.|Offsets identify positions within their own partitions.'
])
add('offset-effects',5,'Messaging','R097','19-messaging',
'A consumer applies an external payment effect, then commits its log offset.',[
'A crash before offset commit can cause the record to be processed again.|The durable progress marker may still point before the effect.',
'Use a stable payment-operation identity when retrying.|External effects need their own duplicate policy.',
'Define progress advancement relative to the success boundary.|Commit timing affects reprocessing and loss behavior.'
],[
'Offset commit makes an unrelated payment API atomic with the log.|The external system is a separate transaction boundary.',
'Committing before the effect guarantees no lost payment work.|A crash can skip an effect that never completed.',
'Exactly-once features in one system automatically cover every external API.|Guarantees do not silently extend across unrelated systems.'
])
add('queue-backlog',5,'Messaging','R059,R097','19-messaging',
'A queue grows while consumers stay busy and the downstream database is already saturated.',[
'Investigate processing capacity and the downstream bottleneck.|More consumers may worsen contention instead of draining the queue.',
'Observe oldest-message age as well as queue length.|User delay depends on waiting time, not just item count.',
'Use backpressure or admission policy when arrivals exceed sustainable capacity.|A queue absorbs bursts but does not create unlimited capacity.'
],[
'A queue guarantees overload can be sustained forever.|Backlogs and storage are finite.',
'Adding unlimited consumers always increases completed throughput.|The shared dependency can remain the limiting resource.',
'A small message count proves no customer has waited too long.|A few stuck messages can have high age.'
])
add('websocket-transport',5,'Real-time applications','R047,R076','specialized-systems',
'A browser maintains a WebSocket connection to receive live order updates.',[
'Validate and authorize messages after connection establishment.|A connected socket is not permission for every operation.',
'Handle disconnects and reconnects in the application protocol.|A connection does not last forever.',
'Bound message size and outbound buffering.|Long-lived connections can still exhaust memory.'
],[
'A WebSocket connection automatically makes every message trusted.|Transport establishment does not validate application content.',
'WebSocket guarantees missed updates are replayed after reconnect.|Replay requires an application-level design.',
'Using WebSocket removes all need for heartbeat or idle policy.|Connection liveness and resource retention still need handling.'
])
add('socketio-vs-ws',5,'Real-time applications','R075','specialized-systems',
'A team compares a raw WebSocket endpoint with a Socket.IO endpoint.',[
'Socket.IO uses its own application protocol on top of supported transports.|It is more than a raw WebSocket message convention.',
'A raw WebSocket client is not automatically a Socket.IO client.|Protocol framing and behavior must agree.',
'Define which reconnection and delivery features the application actually uses.|Library features do not replace the business contract.'
],[
'Every native browser WebSocket client can talk to Socket.IO without adaptation.|The protocols are not interchangeable.',
'Socket.IO guarantees exactly-once durable business processing by default.|Application persistence and duplicate policies remain relevant.',
'A room membership is sufficient proof of every resource permission.|Authorization must govern joining and sending relevant data.'
])
add('socket-recovery',5,'Real-time applications','R047,R075','specialized-systems',
'A client reconnects after being offline while several order updates were produced.',[
'Use sequence or version information when detecting gaps.|A fresh connection alone does not reveal what was missed.',
'Provide resynchronization from an authoritative state or retained event history.|Recovery needs a source of truth.',
'Deduplicate replayed operations when necessary.|Reconnection can repeat data already seen by the client.'
],[
'Reconnecting automatically recreates every lost application event.|Transport recovery is not automatic durable history.',
'The latest TCP connection ID is a durable business operation ID.|Connection identity changes independently of the operation.',
'Clients should apply every replay twice to guarantee consistency.|Duplicate application can corrupt non-idempotent state changes.'
])
add('socket-scale',5,'Real-time applications','R075,R076','specialized-systems',
'A real-time service runs in multiple processes and must broadcast updates to users connected to different replicas.',[
'Use a deliberate cross-replica distribution mechanism.|A local in-memory client list covers only one process.',
'Keep authorization consistent across replicas.|Distribution must not bypass audience restrictions.',
'Consider transport and deployment requirements when selecting affinity policy.|Load-balancing behavior must match the chosen stack.'
],[
'Broadcasting to a local Map reaches every replica automatically.|Process memory is not shared across replicas.',
'All connected users should receive every tenant’s event for simplicity.|Tenant boundaries must remain enforced.',
'Adding replicas guarantees ordering across independent publishers.|Cross-process order needs an explicit contract.'
])
add('structured-logging',5,'Logging','R022,R058','21-logging',
'A service emits production logs that will be searched across several replicas.',[
'Use stable fields for event type and correlation identity.|Structured fields support consistent queries.',
'Include useful severity and outcome context.|Operators need to distinguish normal activity from failures.',
'Redact secrets and minimize sensitive payloads.|Logs often have different access and retention from business data.'
],[
'A single interpolated string is always equivalent to structured fields for queries.|Unstructured text can make reliable aggregation harder.',
'Every request body should be logged in full by default.|Bodies can contain credentials and personal information.',
'A correlation ID replaces the need for an error message or event type.|Correlation joins related events but does not explain them.'
])
add('log-levels',5,'Logging','R022','21-logging',
'A production API logs expected invalid user input and unexpected database failures.',[
'Choose severity according to operational significance.|Not every rejected request is an infrastructure incident.',
'Keep useful context while avoiding excessive repetitive noise.|Noise can hide the failures operators need to see.',
'Make logging configuration an explicit operational choice.|Environment-specific volume and access requirements differ.'
],[
'Every validation failure must be logged as a fatal process error.|Expected client errors need a proportionate policy.',
'Debug logs are automatically safe to expose publicly.|Severity labels do not sanitize content.',
'Turning off all failure logs improves diagnosability.|It removes evidence needed during investigation.'
])
add('log-shutdown',5,'Logging','R094','21-logging',
'A logger buffers events before shipping them remotely, and the process is shutting down.',[
'Allow bounded flushing according to the logger’s contract.|Queued events can otherwise be lost on termination.',
'Handle remote logging failure without indefinite shutdown hangs.|Telemetry delivery needs a failure and deadline policy.',
'Do not assume a console call proves remote persistence.|Local enqueue and remote storage are different boundaries.'
],[
'process.exit immediately guarantees all buffered logs reached storage.|Forced exit can interrupt pending delivery.',
'Remote logging should block shutdown forever if the collector is down.|An unbounded wait prevents reliable lifecycle completion.',
'Acknowledgement from the local logger necessarily proves all external indexes updated.|Intermediate stages may still be asynchronous.'
])
add('log-correlation',5,'Logging','R094','21-logging',
'An HTTP request triggers a background job and later a downstream service call.',[
'Propagate suitable correlation context across explicit boundaries.|Separate processes do not inherit JavaScript locals.',
'Distinguish request, job and business-operation identities where useful.|Different lifecycles need not share one identifier.',
'Validate untrusted correlation values before using them in logs.|Observability input can still be attacker-controlled.'
],[
'A global variable gives correct correlation for overlapping requests.|Concurrent async flows can overwrite each other’s state.',
'A trace ID proves the caller has access to the business record.|Telemetry identity is not authorization.',
'The same process-local context automatically crosses a message broker.|Explicit message metadata or propagation is required.'
])
add('metric-types',5,'Monitoring','R095,R096','22-monitoring',
'A service tracks total completed requests and current active connections.',[
'A counter fits a cumulative completed-request count.|It represents accumulation rather than current occupancy.',
'A gauge fits active connection count.|The current value can increase and decrease.',
'Choose the metric type according to the quantity’s meaning.|Type affects valid interpretation and queries.'
],[
'Every metric must only increase, including active connections.|A current occupancy gauge can decrease.',
'A counter reset necessarily means negative business traffic occurred.|Process restart can reset an in-process counter.',
'A metric name alone guarantees the instrumentation measures the intended quantity.|The update logic and semantic contract still need review.'
])
add('label-cardinality',5,'Monitoring','R096','22-monitoring',
'A Prometheus request metric is labelled with a raw URL containing arbitrary user IDs.',[
'Unbounded labels can create too many time series.|Each distinct label combination adds storage and processing cost.',
'Use bounded route templates when they fit the measurement.|A template avoids a separate series for each user ID.',
'Put high-detail per-request evidence in appropriate logs or traces.|Metrics need bounded dimensionality rather than arbitrary payload detail.'
],[
'Every user ID is a free label value with no operational cost.|High cardinality can overwhelm the monitoring system.',
'Hashing user IDs always bounds cardinality.|Unique inputs generally still produce many unique hashes.',
'Removing labels automatically removes all need to define metric meaning.|A low-cardinality metric still needs correct semantics.'
])
add('latency-distribution',5,'Monitoring','R095,R096','22-monitoring',
'Average request time is stable, but a small number of customers report very slow responses.',[
'Inspect a latency distribution and tail measurements.|Averages can hide slow subsets of requests.',
'Choose histogram buckets that support the operational questions.|Poor bucket choices can obscure useful thresholds.',
'Correlate latency with errors and workload categories.|One aggregate can mix very different paths.'
],[
'A stable mean proves p99 cannot worsen.|Distribution tails can change while the mean stays similar.',
'Averaging arbitrary instance percentiles always gives the global percentile.|Percentiles are not generally composable by simple averaging.',
'Only the fastest requests should be recorded to reduce noise.|Biased sampling hides the behavior being investigated.'
])
add('alert-design',5,'Monitoring','R095,R096','22-monitoring',
'An on-call team gets hundreds of alerts for brief CPU spikes while actual failed requests go unnoticed.',[
'Connect alerts to actionable user-impact or capacity conditions.|Alerts should lead to meaningful investigation or action.',
'Use duration and aggregation deliberately to control noise.|Transient observations need context before paging.',
'Provide diagnostic links or runbook context.|An alert is more useful when the responder can investigate it.'
],[
'Paging on every metric change guarantees better service reliability.|Excess noise can obscure actionable incidents.',
'A quiet alert channel proves customers see no errors.|Coverage and thresholds may be wrong.',
'A dashboard automatically replaces every proactive alert.|A dashboard requires someone to look at it.'
])
add('telemetry-security',5,'Monitoring','R096,R094','22-monitoring',
'A monitoring dashboard exposes traces, logs and internal service metrics.',[
'Restrict access according to the sensitivity of the data.|Telemetry can reveal internal topology and personal information.',
'Apply retention and redaction policies.|Long-lived diagnostic data can create unnecessary exposure.',
'Protect telemetry endpoints from abuse.|Observability infrastructure is part of the production attack surface.'
],[
'Metrics and traces are never sensitive because they are diagnostic.|They can carry identifiers, payloads and internal details.',
'Publishing every dashboard anonymously is required for monitoring to work.|Authenticated access can preserve monitoring capability.',
'Redacting one logging library automatically sanitizes every trace exporter.|Different telemetry paths need consistent controls.'
])
add('wasm-boundary',5,'WebAssembly','R170,R171','specialized-systems',
'A Node application calls a WebAssembly module for a CPU-heavy operation.',[
'Measure host-to-module data conversion costs.|Crossing the boundary can offset execution benefits.',
'Calling a synchronous export can still occupy the calling thread.|WebAssembly does not automatically create parallel execution.',
'Validate input and bound resources around the module contract.|A binary module still has application-level failure concerns.'
],[
'WebAssembly automatically runs every exported function on a background worker.|The invocation context determines execution placement.',
'Using WebAssembly guarantees the operation is faster for every input.|Workload and boundary overhead determine performance.',
'WebAssembly removes the need to test numerical and data-layout assumptions.|The host and module must agree on their interface.'
])
add('wasm-memory',5,'WebAssembly','R170,R171','specialized-systems',
'A JavaScript host reads a WebAssembly linear memory through a typed-array view, and the module may grow memory.',[
'Review view validity when the underlying memory changes.|A previously created view may no longer cover the usable memory as expected.',
'Keep byte offsets and element interpretation explicit.|The host and module must agree on layout.',
'Validate boundaries before interpreting external data.|Memory-based interfaces still require input contracts.'
],[
'A typed-array view always means a deep copy of the memory.|Views generally reference an underlying buffer.',
'All numeric types have identical byte widths and interpretation.|Layout depends on the selected type.',
'An offset supplied by an untrusted caller is automatically safe.|Bounds and data-layout assumptions must be checked.'
])
add('native-abi',5,'Native modules','R170,R171','specialized-systems',
'A Node application depends on a compiled native addon and is moving between deployment platforms.',[
'Check operating-system and architecture compatibility.|Native binaries have platform requirements.',
'Consider the addon’s Node ABI or Node-API support contract.|Compatibility depends on the interface actually used.',
'Include installation and loading in deployment verification.|Passing JavaScript-only tests may miss native loading failures.'
],[
'Every compiled addon binary runs unchanged on every CPU architecture.|Native machine code is architecture-dependent.',
'A package.json entry guarantees its native binary can load.|Metadata alone does not prove binary compatibility.',
'Node-API removes every external native library dependency automatically.|The addon can still depend on other platform libraries.'
])
add('native-failure',5,'Native modules','R170,R171','specialized-systems',
'A native addon handles untrusted binary input inside the same Node process.',[
'Review validation and memory safety at the native boundary.|Native faults can affect the whole process.',
'Use process isolation when the threat and failure model require it.|A separate failure boundary can limit impact.',
'Test malformed input and resource limits.|Happy-path behavior is insufficient for a binary parser.'
],[
'JavaScript try/catch necessarily catches every native segmentation fault.|A process-level crash is not an ordinary JavaScript exception.',
'Garbage collection makes all native pointer operations safe.|Native memory management has its own correctness requirements.',
'A native module is trusted solely because npm installed it.|Package installation is not proof of implementation safety.'
])
add('native-async',5,'Native modules','R170,R171','specialized-systems',
'A native addon exposes both synchronous and asynchronous forms of an expensive operation.',[
'Evaluate which thread performs the expensive work.|An API label alone is weaker than a documented execution contract.',
'Coordinate callback and resource lifetimes across the boundary.|Native work may outlive the initiating JavaScript call.',
'Bound concurrent work to protect shared resources.|Native execution can still exhaust CPU, memory or worker capacity.'
],[
'Every native function is automatically nonblocking.|Synchronous native work can block the calling thread.',
'Returning a promise proves all native work happens off-thread.|The implementation determines where work runs.',
'Native code eliminates the need for cancellation and cleanup contracts.|Long-running operations still need lifecycle management.'
])

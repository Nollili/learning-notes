// Separate intermediate scenarios, with explicit runtime and adapter boundaries.
export function addIntermediateCases({ cases, scenario: s }) {
  cases('tick-queues', [
    s('Finish the current stack before queued callbacks',
      'At the top level of a standalone Node 24 CommonJS file, code schedules a nextTick callback and a promise reaction, then logs "tail".',
      'Which output must precede both queued callbacks?', [
        'tail|Neither queued callback interrupts the current synchronous script stack.'
      ], [
        'The nextTick output because next means before the following statement.|nextTick waits until the current operation finishes.',
        'The promise output because its promise is already fulfilled.|Even a fulfilled promise executes its reaction later.'
      ]),
    s('Apply nextTick ordering in top-level CommonJS',
      'A standalone Node 24 .cjs script schedules process.nextTick(() => log("tick")) and Promise.resolve().then(() => log("promise")) at top level. log is a synchronous logger.',
      'Which queued callback runs first in this stated context?', [
        'tick|After this CommonJS stack, Node drains nextTick before these promise reactions.'
      ], [
        'promise because it was already fulfilled.|Fulfillment does not override this top-level CommonJS nextTick priority.',
        'Either order must occur randomly on every run.|The explicitly stated context supplies an ordering guarantee.'
      ]),
    s('Recognize starvation from recursive nextTick scheduling',
      'A Node callback schedules itself again with process.nextTick on every invocation, without a stopping condition. An I/O callback is also ready.',
      'What responsiveness risk does this create?', [
        'The unbounded nextTick chain can prevent the loop from servicing I/O.|Each callback adds another tick before the runtime advances to that work.'
      ], [
        'The recursive work automatically moves onto a worker thread.|nextTick queues JavaScript on the same thread.',
        'The I/O callback must interrupt each tick callback halfway through.|Queued callbacks do not preempt a running JavaScript callback.'
      ]),
    s('Keep context-specific queue reasoning precise',
      'A standalone Node 24 CommonJS script logs start and end around registrations of one nextTick and one promise reaction. No other work is scheduled.',
      'Which statements describe this file?', [
        'Both synchronous logs finish before either queued callback.|Registration schedules rather than invokes those callbacks.',
        'Its nextTick callback runs before its promise reaction.|This is specifically top-level CommonJS, not code within an existing microtask drain.'
      ], [
        'The same ordering is automatically valid at every ES-module or microtask boundary.|The surrounding execution context can change the useful ordering rule.',
        'nextTick is a zero-delay timer in the timers phase.|It uses Node’s separate nextTick queue.'
      ]),
    s('Assess queue priority without assuming parallel work',
      'A Node 24 CommonJS startup path schedules nextTick callbacks and promise reactions. A proposal adds a self-rescheduling nextTick loop for CPU-heavy maintenance.',
      'Which facts matter to this design?', [
        'Startup’s current stack finishes before its queued callbacks.|Registration alone does not interrupt that stack.',
        'Top-level CommonJS nextTicks precede its promise reactions.|The stated context is essential to that rule.',
        'Unbounded nextTick maintenance can starve other work.|Queue priority does not provide fairness or automatic parallelism.'
      ], [
        'Moving CPU work to nextTick moves it to another core.|The callbacks still execute JavaScript on the same thread.',
        'nextTick is an ordinary timer callback with the same scheduling phase.|Its separate queue has different scheduling behavior.'
      ])
  ])
  cases('timer-immediate', [
    s('Avoid claiming a universal top-level timer-immediate order',
      'A standalone Node 24 CommonJS file schedules one setTimeout(fn, 0) and one setImmediate(fn) at top level, outside I/O callbacks.',
      'Which relative-order claim is justified without further conditions?', [
        'Do not depend on one universal winner at top level.|These two scheduling mechanisms do not provide that universal top-level ordering contract.'
      ], [
        'The timeout must always win because its delay is zero.|Zero is not an immediate execution or universal relative-order guarantee.',
        'The immediate must run inside the registration call.|setImmediate queues a callback rather than invoking it inline.'
      ]),
    s('Keep timer and immediate callbacks after the current stack',
      'A CommonJS script registers a timeout and an immediate, then performs one final synchronous log.',
      'What can it rely on regardless of their relative order?', [
        'The final synchronous log happens before either callback.|Neither registration preempts the ongoing script stack.'
      ], [
        'The immediate preempts that final log because its name says immediate.|Its callback still waits for later loop processing.',
        'The zero-delay timeout runs inline before registration returns.|A zero delay does not make setTimeout a synchronous invocation.'
      ]),
    s('Use the stated I/O scheduling context',
      'Inside an actual fs.readFile callback on Node 24, code registers setImmediate and setTimeout(..., 0). No earlier callbacks are part of the comparison.',
      'Which ordering distinction is useful here?', [
        'The immediate runs before the timeout registered in that I/O callback.|This I/O-cycle context provides a stronger relative-order guarantee than top-level registration.'
      ], [
        'The zero-delay timeout must win in every context.|That universal rule is false, including this I/O callback case.',
        'Both are promise microtasks in the same FIFO queue.|Timers and immediates use event-loop phases, not the promise reaction queue.'
      ]),
    s('Separate definite stack order from uncertain phase order',
      'A standalone CommonJS file logs A, schedules timeout B and immediate C at top level, and logs D.',
      'Which statements are safe for this program?', [
        'A and D precede B and C.|The stack completes before either scheduled callback.',
        'The file should not require one universal B/C order.|The top-level registration context alone does not supply that contract.'
      ], [
        'The order must be A, B, D, C.|B cannot interrupt the current stack before D.',
        'Both B and C execute inside the scheduling calls.|Both APIs schedule later callbacks.'
      ]),
    s('Specify context before testing timer-immediate order',
      'A test suite compares top-level CommonJS scheduling with scheduling inside an fs callback. It also checks that a current synchronous operation finishes first.',
      'Which expectations are appropriate?', [
        'Avoid a universal top-level timeout/immediate winner assertion.|That expectation overstates the top-level guarantee.',
        'Expect current synchronous statements to finish before those callbacks.|Neither callback preempts the running stack.',
        'Use the I/O callback context explicitly when asserting immediate before its newly scheduled timeout.|The ordering claim depends on where registration occurs.'
      ], [
        'Classify both APIs as promise reactions.|Their callbacks are serviced by different event-loop mechanisms.',
        'Use the timeout’s zero argument as proof it runs inline.|The argument does not remove asynchronous scheduling.'
      ])
  ])
  cases('http-status', [
    s('Represent rejected input with a defined client error',
      'POST /bookings requires a nonempty title. Authentication has succeeded, but the body contains title: "". This API specifies 400 for invalid input.',
      'Which response matches that contract?', [
        '400 with the defined validation error body.|The body violates the application’s stated input requirement.'
      ], [
        '201 because authentication succeeded.|Authentication does not establish that the submitted data is valid.',
        '500 because every rejected body is a server defect.|This is an expected invalid-input outcome under the stated contract.'
      ]),
    s('Keep authentication separate from body validation',
      'A booking API checks that title is a nonempty string. A caller supplies a valid title but no required credentials.',
      'What does successful title validation establish?', [
        'Only that this field passed its input rule; authentication is still required.|Valid content and caller identity are separate checks.'
      ], [
        'That the caller is authenticated because the body is well formed.|Data validation does not identify the sender.',
        'That the request is automatically authorized to every booking.|A field rule does not establish access to a resource.'
      ]),
    s('Stop creation after a validation response',
      'An API sends its documented validation error for an empty title, but the handler then falls through to repository.create.',
      'What control-flow repair is required?', [
        'Stop that branch before record creation.|Rejecting input must prevent the operation that requires valid input.'
      ], [
        'Only change the response status while leaving fallthrough intact.|The side effect would still occur.',
        'Rely on the client-error status to roll back repository.create.|A response status supplies no database rollback mechanism.'
      ]),
    s('Reject malformed business input without mixing identity checks',
      'An authenticated caller submits title: 17 where the API requires a string. No persistence has happened yet.',
      'Which actions fit this request?', [
        'Return the API’s deliberate input-error response.|The value fails the stated schema.',
        'Stop before the create operation.|The failed validation must gate persistence.'
      ], [
        'Treat authentication as proof title has the correct type.|Identity checking does not validate field types.',
        'Create first because a later client-error status will undo it.|Status codes do not reverse completed persistence.'
      ]),
    s('Design a validation failure path completely',
      'A service accepts booking JSON only from authenticated callers and requires a nonempty string title. Invalid titles must not create records.',
      'Which rules belong in its handler?', [
        'Use its documented client-error response for an invalid title.|Expected validation rejection needs a defined representation.',
        'Check authentication independently from input validity.|Neither check implies the other.',
        'Terminate the invalid-input branch before creation.|The response and control flow must both reflect rejection.'
      ], [
        'Trust any parseable JSON as satisfying the title schema.|Syntactically valid JSON may contain the wrong type or an empty string.',
        'Depend on a client-error response to roll back already completed writes.|The response has no automatic rollback effect.'
      ])
  ])
  cases('middleware-next', [
    s('Recognize fallthrough after responding',
      'Express middleware sends 401 when req.user is absent, then unconditionally calls next(). The downstream handler has a side effect.',
      'What control-flow risk remains?', [
        'The downstream handler can still run.|Sending a response does not return from this middleware or prevent its explicit next call.'
      ], [
        'No downstream code can run after any res.send.|Response delivery and JavaScript return are separate operations.',
        'next automatically verifies that the earlier response was successful.|next advances control; it does not apply the application’s acceptance policy.'
      ]),
    s('Stop a rejected middleware branch explicitly',
      'A user-check middleware must reject unauthenticated requests and allow only authenticated requests to reach next().',
      'Which branch structure enforces that requirement?', [
        'Return after sending the rejection, and call next only on the accepted path.|The return prevents the rejected path from reaching the continuation.'
      ], [
        'Send the rejection and always call next afterward.|That still passes rejected requests downstream.',
        'Call next before checking req.user.|The downstream work can begin before the required check.'
      ]),
    s('Assign response ownership on a forwarded error',
      'An Express route forwards an unexpected error with next(error). A configured central error handler owns the error response. The route has not sent any response yet.',
      'What should the route do after forwarding?', [
        'Stop its normal success path and leave the error response to the central handler.|One defined owner avoids a second response from the route.'
      ], [
        'Send a normal success response immediately after forwarding.|That conflicts with the assigned error-response owner.',
        'Assume next(error) proves the request passed business checks.|The supplied error explicitly selects a failure path.'
      ]),
    s('Keep response completion and middleware continuation distinct',
      'A middleware sends 403 on a denied request, then reaches an unconditional next. The requirement is that denied requests perform no downstream work.',
      'Which facts guide the repair?', [
        'The existing next can advance the chain despite the response.|The framework call still occurs unless control flow stops it.',
        'The denied branch must terminate before next.|A return or equivalent branch separation enforces the requirement.'
      ], [
        'res.send implicitly returns from all containing functions.|It completes a response operation, not every JavaScript call frame.',
        'Calling next means the denial has been reversed safely.|next does not revoke a response or reevaluate authorization.'
      ]),
    s('Preserve deliberate response ownership across middleware paths',
      'A pipeline has authentication middleware, a route, and a central error handler. Rejected authentication must stop; forwarded route errors are owned by the central handler.',
      'Which rules keep these paths consistent?', [
        'Call the downstream continuation only when the middleware intends to advance.|An explicit next can run later work.',
        'End a responding rejection branch deliberately.|Sending alone does not stop following statements.',
        'Leave forwarded errors to their assigned response owner.|The route should not race its error handler with a success send.'
      ], [
        'Rely on the framework to cancel all post-response side effects.|That is not a substitute for correct application control flow.',
        'Treat every next call as proof of business acceptance.|Continuation carries no such universal meaning, especially with an error argument.'
      ])
  ])
  cases('error-boundaries', [
    s('Locate the stack on which a later callback throws',
      'A try block only schedules setTimeout(() => { throw new Error("later"); }, 0). Its catch belongs to that scheduling call; no callback-local handling exists.',
      'Does this outer catch handle the later throw?', [
        'No; the callback runs after that try block has finished.|Textual nesting does not extend a synchronous catch across a later callback stack.'
      ], [
        'Yes; the callback appears inside the try in the source.|The catch surrounds execution of the scheduling call, not all future callbacks it creates.',
        'Yes; setTimeout converts callback throws into the caller’s caught exception.|The timer does not supply that conversion.'
      ]),
    s('Handle a failure at the asynchronous callback boundary',
      'A scheduled callback calls a supplied synchronous parser that may throw. The application must report the failure through reportError, which returns normally.',
      'Which repair can handle that parser throw?', [
        'Wrap the parser call inside the callback in try/catch and report there.|That catch is active on the stack where the parser actually executes.'
      ], [
        'Put try/catch only around setTimeout registration.|That stack has completed before the parser runs.',
        'Add async to the scheduling function without observing any returned promise.|The keyword alone does not connect this later callback failure to a handled result.'
      ]),
    s('Catch an awaited rejection in its active async boundary',
      'load() returns a promise that rejects with an Error. handle() must turn that failure into a defined fallback result.',
      'Which boundary can catch this rejection?', [
        'A try/catch around await load() inside handle.|Await rethrows the rejection in that function’s resumed execution.'
      ], [
        'A try/catch that calls load without await or a rejection handler.|A later rejection is not a synchronous throw from that call.',
        'An unrelated timer callback’s catch block.|That catch is not active where this rejection is observed.'
      ]),
    s('Adapt callback failure into an observable promise',
      'A timer callback invokes work(), which can throw. The caller needs an awaited promise that rejects when this callback fails.',
      'Which parts does a correct adapter need?', [
        'Catch the throw inside the later callback.|That is the stack on which work executes.',
        'Reject the returned promise with the caught error.|The caller’s await can then observe the failure.'
      ], [
        'Rely only on the Promise constructor catching throws from all future callbacks.|The constructor catches executor-time throws, not arbitrary later timer throws.',
        'Return success immediately and discard the later error.|That would violate the caller’s failure contract.'
      ]),
    s('Choose error handling that matches execution boundaries',
      'A service combines promise-returning operations and separately scheduled callbacks. Each failure must reach a deliberate application failure path.',
      'Which rules apply?', [
        'A synchronous catch around scheduling does not catch later callback throws.|The callback runs on a later stack.',
        'Handle throws within a callback or explicitly reject a handled promise.|The failure must cross a defined boundary.',
        'Use await inside try/catch to observe returned promise rejection.|That connects the rejection to the async function’s catch.'
      ], [
        'Adding async automatically catches every callback it schedules.|Callback work must still be connected to an observed result.',
        'Ignoring failures guarantees safe recovery of the original operation.|An unobserved failure supplies neither repair nor a truthful response.'
      ])
  ])
  cases('custom-errors', [
    s('Use a stable machine-readable error category',
      'Two versions of a service use different wording for the same booking conflict. Both expose code: BOOKING_CONFLICT as a documented stable field.',
      'Which value should a caller use for category-based handling?', [
        'The documented code BOOKING_CONFLICT.|Its contract stays stable across the stated message wording changes.'
      ], [
        'An exact comparison of the current human-readable message.|The scenario explicitly permits that wording to change.',
        'The fact that it is any Error at all, mapping every failure identically.|A generic Error check cannot distinguish the intended business category from an outage.'
      ]),
    s('Retain a diagnostic cause without leaking it to clients',
      'A repository failure contains internal connection details. A service wraps it as a public operation failure and supports the Error cause option.',
      'How should this information be handled?', [
        'Retain the cause for controlled diagnostics and return the approved public error.|The original failure helps diagnosis without becoming the client response body.'
      ], [
        'Send the entire cause and connection details to every caller.|Diagnostic usefulness does not establish that internal data is safe to disclose.',
        'Discard all diagnostic ancestry merely because the public message is generic.|A safe public response does not require losing controlled internal evidence.'
      ]),
    s('Treat an expected conflict as an operation outcome',
      'A valid request tries to cancel a booking already finalized. The service reports its documented BookingConflict and leaves the process healthy.',
      'What handling fits that failure?', [
        'Translate the expected rejection into the defined client response.|A business refusal does not require terminating a healthy process.'
      ], [
        'Exit the process whenever any Error object is created.|Creating or handling an expected error is not proof of process corruption.',
        'Report success because the exception is an expected category.|Expected rejection is still rejection of this requested operation.'
      ]),
    s('Separate error categories from completed side effects',
      'A service logs a documented conflict or an unexpected outage, then rethrows it. Earlier remote work may already have completed.',
      'Which statements are valid?', [
        'Stable categories can drive different response handling.|Conflict and outage have different application meanings.',
        'Rethrowing preserves failure propagation without proving rollback.|Logging and throwing do not undo completed remote effects.'
      ], [
        'Logging makes every error suitable for the same success response.|Diagnostic recording does not change the operation outcome.',
        'Rethrowing automatically reverses the earlier remote work.|No such rollback mechanism is stated.'
      ]),
    s('Design error information for handling and diagnosis',
      'An API must distinguish expected booking conflicts from infrastructure failures, preserve useful internal evidence, and avoid returning secrets.',
      'Which choices support that design?', [
        'Use stable error categories for deliberate mappings.|Callers can distinguish kinds of failure without relying on changing prose.',
        'Retain useful causes in controlled diagnostics.|The public response can remain appropriately limited.',
        'Handle expected business rejection without automatically terminating the process.|The request may fail while the service remains healthy.'
      ], [
        'Compare only arbitrary message strings as a permanent API.|Those strings have no stated stability contract.',
        'Treat rethrowing as an automatic rollback of previous effects.|Propagation and compensation are different mechanisms.'
      ])
  ])
  cases('unit-boundaries', [
    s('Control a service’s clock in an isolated test',
      'createBooking uses Date.now for createdAt and calls a repository. A test must assert an exact timestamp without depending on wall-clock timing.',
      'Which boundary makes that assertion deterministic?', [
        'Supply a clock returning a fixed time along with a test repository.|The test controls the external time input while exercising booking construction.'
      ], [
        'Assert that Date.now happens to equal a hard-coded past timestamp.|The live clock is not controlled by the test.',
        'Mock createBooking itself to return the expected record.|That skips the service behavior the test is meant to exercise.'
      ]),
    s('Assert the service contract rather than a vacuous mock result',
      'A service adds createdAt and saves the booking. Its repository is replaced with a recording fake, and the clock is fixed.',
      'What provides useful evidence for the service’s behavior?', [
        'Assert the returned booking and the record passed to save.|Those observations check the service’s construction and persistence boundary.'
      ], [
        'Assert only that the fake was created.|That does not establish what the service did.',
        'Replace the service with a stub and assert the stub’s chosen return.|That checks the test arrangement instead of the maintained service.'
      ]),
    s('Exercise an awaited failure path',
      'repository.save rejects. The service must propagate that rejection rather than report a created booking. The test runner supports async tests.',
      'Which test shape observes that requirement?', [
        'Await or return the rejection assertion for createBooking.|The runner must wait for the service failure and its assertion.'
      ], [
        'Start the assertion but end the test without awaiting or returning it.|The runner may finish before the asynchronous assertion settles.',
        'Only count that the rejecting mock was called.|Invocation alone does not prove the service reported the failure correctly.'
      ]),
    s('Keep controlled dependencies separate from real integration claims',
      'A service unit test supplies an in-memory repository and fixed clock. It verifies the returned record and captured save arguments.',
      'What evidence does this controlled test provide?', [
        'The controlled dependencies isolate this service test.|It does not depend on the real clock or database.',
        'The assertions exercise the service’s observable record behavior.|They compare meaningful results at its boundary.'
      ], [
        'The fake proves the production database schema accepts the record.|No real database is exercised.',
        'High coverage alone proves these assertions are meaningful.|Coverage measures execution, not whether the expectations detect defects.'
      ]),
    s('Cover isolated success and failure behavior',
      'A booking service builds a timestamped record and awaits repository.save. Tests must remain repeatable and verify what callers observe.',
      'Which practices belong in this unit suite?', [
        'Control the clock and repository at their dependency boundaries.|That removes nondeterministic time and external storage.',
        'Assert returned and saved record values relevant to the contract.|These are observable service outcomes.',
        'Await both successful calls and rejection checks.|The runner must observe completion of the asynchronous behavior.'
      ], [
        'Assume mocked persistence proves the real database integration.|The fake cannot validate an unexecuted production adapter.',
        'Use coverage percentage as the sole correctness assertion.|Executing lines does not establish that their behavior is right.'
      ])
  ])
  cases('integration-contract', [
    s('Detect a query-schema mismatch with actual integration',
      'The real bookings table has customer_id, but the query filters on customer. A unit mock returns a canned row without parsing SQL.',
      'Which check can expose the mismatch at the intended boundary?', [
        'Execute the query against a controlled database with the actual schema.|The database can reject the nonexistent column that the canned mock ignores.'
      ], [
        'Repeat the same canned mock test many more times.|Repetition does not add schema execution.',
        'Assert only that the mock returned its prewritten row.|That result says nothing about whether the database accepts the SQL.'
      ]),
    s('State the limits of an isolated database mock',
      'A unit test replaces db.query with a function that always resolves rows: [{ id: "B1" }]. The production SQL has not been run.',
      'What can this passing test establish?', [
        'Behavior against the supplied mock result, rather than actual schema compatibility.|The test never asks the real database to parse or execute the query.'
      ], [
        'That every referenced production column exists.|The mock does not inspect the actual schema.',
        'That the production credentials and network path work.|Those dependencies were replaced, so the test cannot establish their behavior.'
      ]),
    s('Own integration fixtures and cleanup',
      'Two integration tests create bookings. They may execute independently or in a different order, and neither is allowed to depend on a previous run’s leftovers.',
      'How should each test obtain its required rows?', [
        'Create controlled fixtures and clean up its owned data.|Each test then has an explicit data lifecycle instead of an ordering dependency.'
      ], [
        'Read whichever booking the preceding test happened to leave.|That violates independent execution and makes ordering part of correctness.',
        'Use a permanently shared mutable booking for every assertion.|Concurrent or reordered mutations can change what later tests observe.'
      ]),
    s('Combine focused unit checks with schema execution',
      'A repository query changed its column name. A unit test verifies parameter values with a mock, while a separate database test executes the query on controlled fixtures.',
      'Which statements describe their different evidence?', [
        'The database test can reveal actual SQL-schema mismatches.|It exercises the engine’s schema rules.',
        'The unit test can still verify the repository’s parameter construction.|Its controlled mock makes that narrower behavior observable.'
      ], [
        'The mock’s passing result makes the database check redundant by definition.|Parameter construction and engine acceptance are different boundaries.',
        'A failed database check should be repaired by changing only the canned mock row.|The production query or schema contract must be reconciled.'
      ]),
    s('Design repeatable integration evidence',
      'A team wants confidence that loadBookings works with its deployed schema, while retaining fast isolated service tests.',
      'Which practices support that goal?', [
        'Run integration checks against the actual intended schema.|This exercises compatibility missing from a canned mock.',
        'Keep mock-based unit evidence distinct from integration evidence.|Each can support different conclusions.',
        'Own fixture setup and cleanup without cross-test leftovers.|Repeatability requires known data and resource lifetimes.'
      ], [
        'Treat repeated mock execution as equivalent to running real SQL.|The engine and schema remain untested.',
        'Require a prior test to create all records implicitly.|That makes this check depend on another test’s order and success.'
      ])
  ])
  cases('jsdoc-contract', [
    s('Document the promise returned by an async helper',
      'async loadSettings(path) awaits a UTF-8 read and returns JSON.parse(text). Callers must know how to obtain the parsed value.',
      'What return behavior should its documentation describe?', [
        'A promise fulfilled with the parsed settings value.|The async function returns a promise even though JSON.parse returns an ordinary value.'
      ], [
        'A synchronously returned settings object.|Callers must observe the promise before using the parsed result.',
        'A callback parameter that the implementation never accepts.|The documented calling convention must match the shown async interface.'
      ]),
    s('Document distinct failure sources',
      'loadSettings first awaits readFile and then calls JSON.parse. A missing file and malformed JSON are both meaningful failures for its callers.',
      'Which failure information belongs in the helper’s contract?', [
        'Its promise can reject for read failures or malformed JSON.|The caller needs both I/O and parsing failure conditions.'
      ], [
        'Only successful return values because promises cannot reject after awaiting.|Await can propagate a read rejection and JSON.parse can throw.',
        'Only filesystem failure because JSON syntax is enforced by the filename.|A filename does not establish that its contents are valid JSON.'
      ]),
    s('Keep documentation aligned after a behavioral change',
      'A helper formerly returned null for missing settings. It now rejects on that condition, but its comment still promises null.',
      'What should the maintenance change include?', [
        'Update the documented failure behavior and relevant checks.|Callers otherwise receive a promise rejection where the contract told them to expect null.'
      ], [
        'Leave the comment because it remains syntactically valid JSDoc.|Syntactic validity does not make the behavioral promise accurate.',
        'Assume the old comment forces runtime behavior back to null.|Documentation does not execute or override the implementation.'
      ]),
    s('Separate annotations from runtime validation',
      'A JSDoc comment declares a promise of Settings and describes parse rejection. The implementation uses JSON.parse without checking the resulting object’s fields.',
      'Which statements are valid?', [
        'Callers should be told the return is asynchronous.|They receive a promise rather than a bare object.',
        'The annotation alone does not validate parsed fields at runtime.|An explicit schema check is needed if the helper promises validated settings.'
      ], [
        'The comment automatically rejects every wrong field type.|JSDoc alone does not insert runtime validation.',
        'Successful JSON parsing establishes every required Settings field.|Syntax parsing does not check the application-specific shape of the result.'
      ]),
    s('Describe a helper’s complete asynchronous contract',
      'A settings helper reads text, parses JSON, and rejects on read or parse failure. Its implementation changes over time while other modules depend on it.',
      'Which documentation practices serve these callers?', [
        'State the asynchronous return contract.|Callers need to await or otherwise observe the promise.',
        'Describe meaningful read and parse failure conditions.|Success-only information omits relevant caller behavior.',
        'Update the description when the actual behavior changes.|A stale promise can mislead even if its annotation parses.'
      ], [
        'Rely on JSDoc alone to enforce valid input at runtime.|Documentation does not replace executable validation.',
        'Omit every failure because a return type is present.|A type annotation alone does not describe when the operation rejects.'
      ])
  ])
  cases('lint-role', [
    s('Use static rules for the patterns they actually inspect',
      'A project enables a rule that reports unused variables. A function declares a local value that is never read.',
      'What assurance can this enabled rule provide?', [
        'It can report this selected static code pattern.|The rule analyzes variable usage without needing a behavioral test for that pattern.'
      ], [
        'It proves every endpoint returns the correct business data.|Unused-variable analysis does not execute all business cases.',
        'It can only find the unused variable if a test executes that function.|This rule analyzes the code statically; executing a runtime case is not required for that pattern.'
      ]),
    s('Make conventions repeatable with a shared configuration',
      'Two developers disagree about import ordering. The project already specifies one ordering policy and wants the same check locally and in CI.',
      'What makes enforcement repeatable?', [
        'Commit and use a shared lint configuration implementing that policy.|Both environments can apply the same explicit rules.'
      ], [
        'Rely on whichever editor defaults each developer has.|Different defaults do not establish the project’s shared rule.',
        'Apply unrelated formatting rules and assume imports will match.|A rule must actually express the policy being checked.'
      ]),
    s('Retain behavior tests for lint-clean code',
      'A booking endpoint passes all enabled lint rules but returns another customer’s booking due to incorrect lookup logic.',
      'Which evidence is still required?', [
        'Behavior checks for the lookup and access contract.|Lint success does not establish that the returned record is correct for the request.'
      ], [
        'Only rerun the same unchanged lint rules.|Those rules already passed without detecting the behavior defect.',
        'Assume static cleanliness proves the reported behavior is impossible.|The observed defect lies outside what those checks established.'
      ]),
    s('Keep automated conventions separate from correctness claims',
      'A team shares one lint configuration and runs it alongside service tests.',
      'Which statements describe their roles?', [
        'Enabled static rules can catch the patterns they inspect.|Their assurance is limited to their actual analysis.',
        'Service tests still need assertions about runtime behavior.|Linting is not a substitute for checking business results.'
      ], [
        'Passing lint makes every runtime assertion unnecessary.|Code can obey static rules and still compute the wrong result.',
        'A shared lint configuration guarantees the tests use meaningful assertions.|Configuring static rules does not establish what behavioral assertions prove.'
      ]),
    s('Verify automated fixes within the broader check workflow',
      'A maintenance change applies linter autofixes under a shared configuration. The service must still preserve its business behavior.',
      'Which practices belong in review?', [
        'Use the shared rules for repeatable static checks.|The configuration expresses the agreed code patterns.',
        'Inspect the fixes rather than assuming every change matches intent.|Automated edits still need review appropriate to their effect.',
        'Retain relevant runtime behavior checks.|A lint-clean diff can still have an application regression.'
      ], [
        'Treat autofix success as proof of all business semantics.|The fix tool does not establish every contract.',
        'Skip checks of changed runtime behavior after autofix because formatting completed.|A successful automated edit does not establish the affected application behavior.'
      ])
  ])
  cases('service-boundary', [
    s('Share cancellation policy between entry points',
      'An HTTP route and an expiry job must apply the same booking-cancellation rules and request the same applicable refund. Only the route currently implements that behavior.',
      'Where should the shared coordination live?', [
        'In an application operation called by both entry points.|One operation can own the cancellation policy and coordinate its dependencies.'
      ], [
        'In two copied implementations that are expected to stay identical manually.|Copies can diverge when the policy changes.',
        'Only in an HTTP handler that requires the job to fabricate a response object.|That couples shared behavior to an unrelated transport interface.'
      ]),
    s('Keep HTTP translation outside a reusable operation',
      'cancelBooking(id) is used by a job and a web route. It returns an application result or a documented rejection.',
      'Which responsibility belongs in the HTTP adapter?', [
        'Translate request data and operation results into HTTP status and body.|HTTP representation is specific to this entry point.'
      ], [
        'Require the shared operation to send an Express response for every caller.|The job has no HTTP response to send.',
        'Make the repository choose every HTTP response code.|Persistence does not own the transport response policy.'
      ]),
    s('Adapt scheduled work without manufacturing HTTP requests',
      'An expiry job discovers booking ids and must invoke the same cancellation behavior as an HTTP endpoint. The shared operation accepts an id.',
      'How should the job reuse that behavior?', [
        'Call the shared operation with each intended id and handle its outcomes.|The job can translate its own input without going through HTTP objects.'
      ], [
        'Construct fake req/res objects just to call the route.|That adds transport coupling not required by the shared operation.',
        'Copy the route’s full business rules into the job.|Separate copies can disagree after later policy changes.'
      ]),
    s('Separate shared policy from its transport representation',
      'A route and a queue consumer now call one cancellation operation. Each receives the same documented application outcomes.',
      'Which design properties follow?', [
        'Cancellation policy can be maintained in one operation.|Both entry points reuse the same behavior.',
        'The HTTP route can independently map outcomes to response status.|Transport translation need not be embedded in the shared policy.'
      ], [
        'The queue consumer must invent an HTTP response to use the operation.|Its interface is application-level, not req/res-based.',
        'The repository should decide the queue acknowledgment and HTTP status together.|Those entry-point policies do not belong to persistence alone.'
      ]),
    s('Define adapter responsibilities around reusable business behavior',
      'Cancellation is triggered by HTTP and scheduled expiry. It validates policy, updates state, and requests a refund when applicable.',
      'Which responsibilities form a coherent separation?', [
        'Share the cancellation coordination in one application operation.|Both triggers then apply the same rules.',
        'Let the HTTP adapter translate request and response data.|That representation belongs to its transport.',
        'Let the job translate its discovered ids into operation calls.|The scheduled trigger has its own input and outcome handling.'
      ], [
        'Duplicate all business rules in both adapters to guarantee consistency.|Duplication creates an additional drift risk instead of a guarantee.',
        'Force the repository to define every HTTP status.|The repository’s storage interface does not own all transport policy.'
      ])
  ])
  cases('dependency-injection', [
    s('Supply a gateway capability for an isolated service test',
      'PaymentService constructs a real gateway inside pay. A unit test must verify service behavior without making a real charge.',
      'Which change creates an explicit test boundary?', [
        'Pass a gateway capability into the service and provide a fake in the test.|The service can exercise its behavior against a controlled dependency.'
      ], [
        'Keep constructing the real gateway and merely rename the test unit.|The external effect remains reachable.',
        'Require a framework container before passing any dependency is possible.|Explicit constructor or function parameters already support injection.'
      ]),
    s('Depend on the operation’s required capability',
      'A payment service needs only gateway.charge(id, amount). Production and test implementations can both provide that method.',
      'What should the service’s dependency express?', [
        'The charge behavior it requires, rather than a particular constructor.|Either adapter can satisfy the same capability boundary.'
      ], [
        'Every internal field of the production gateway implementation.|That couples the service to details unnecessary for its work.',
        'A guarantee that a fake also contacted the real provider.|Using the fake intentionally replaces that external integration.'
      ]),
    s('Choose concrete dependencies at composition time',
      'A service accepts its gateway explicitly. Production must use the real adapter; unit tests must use an in-memory fake.',
      'Where can the real-versus-fake choice be made?', [
        'In the composition code that constructs the service.|Business behavior can receive the chosen adapter without creating it internally.'
      ], [
        'Inside every pay call by always constructing the real adapter.|That removes the supplied test boundary.',
        'Only in a globally mutable singleton shared across all tests.|Explicit per-instance selection avoids that required shared state.'
      ]),
    s('Separate injection from proof of the real gateway',
      'A unit test injects a fake charge method, records its arguments, and returns a controlled receipt.',
      'What evidence does this controlled test provide?', [
        'The service can be exercised without a real charge.|The explicit fake replaces that side-effecting boundary.',
        'Assertions can verify how the service uses the required charge capability.|The recorded calls expose that interaction.'
      ], [
        'The test proves the live provider accepts the production credentials.|The provider and credentials were not exercised.',
        'A particular framework container is required for this setup.|Passing the capability directly is sufficient.'
      ]),
    s('Arrange explicit dependencies without shared mutable test state',
      'A service must work with a real gateway in production and several independent fake outcomes in tests.',
      'Which choices support that design?', [
        'Accept the required gateway capability explicitly.|Each service instance can receive the implementation it needs.',
        'Keep the service focused on the capability’s behavior.|It need not construct a particular client class during each operation.',
        'Select the production adapter in composition code.|Concrete wiring remains outside the business operation.'
      ], [
        'Assume an injected fake proves the remote payment integration works.|It only establishes behavior under the fake’s contract.',
        'Put all fake state in one mutable global to guarantee isolation.|Shared mutations can make otherwise separate tests affect one another.'
      ])
  ])
  cases('stream-backpressure', [
    s('Pause production on writable backpressure',
      'A writable accepts the current chunk, but write returns false because its buffer reached the threshold. No error or closure occurs.',
      'When should the producer resume additional writes?', [
        'After the writable signals drain.|The false result requests that the producer stop adding data until buffer pressure eases.'
      ], [
        'Immediately, repeatedly resending the same chunk until write returns true.|The chunk was already accepted; resending can duplicate data.',
        'After manually emitting drain on the writable.|A fabricated event does not change the destination’s actual buffer state.'
      ]),
    s('Distinguish accepted data from permission to keep producing',
      'A healthy writable’s write(chunk) returns false. Its contract accepts that chunk but asks the producer to pause.',
      'What does false mean for this chunk?', [
        'It is accepted; do not retry it solely because of backpressure.|The boolean indicates buffering pressure, rather than automatic data rejection.'
      ], [
        'It was discarded and must be submitted again.|That contradicts the stated accepted-write contract.',
        'The destination has finished processing it already.|A pressure signal is not a completion acknowledgment.'
      ]),
    s('Bound buffering when a destination is slower',
      'A fast producer ignores every false write result and keeps queuing data to a slower writable without limits.',
      'What resource risk follows?', [
        'Buffered memory can grow substantially.|Nonblocking write calls do not remove queued data or the need for flow control.'
      ], [
        'No memory can be retained because write returns immediately.|Returning control does not mean the bytes have already been processed.',
        'The runtime always drops all extra chunks to enforce the high-water mark as a hard cap.|The threshold signals pressure; ignoring it does not supply that hard-limit guarantee.'
      ]),
    s('Respect backpressure without duplicating an accepted chunk',
      'A producer writes chunk A successfully but receives false. It has B and C waiting and the destination has not failed.',
      'Which actions are correct?', [
        'Wait for actual drain before producing B and C.|The destination is asking for a pause in additional writes.',
        'Keep A recorded as already submitted.|The false result does not require replaying A.'
      ], [
        'Immediately replay A until the return is true.|That can write A multiple times.',
        'Emit drain manually and continue regardless of the buffer.|Only the destination’s actual readiness should release the pause.'
      ]),
    s('Preserve bounded flow under sustained pressure',
      'A service streams a long export to a healthy slow destination. Some writes return false; no error or close interrupts this scenario.',
      'Which rules should its producer follow?', [
        'Pause additional production until drain when write returns false.|This respects the destination’s pressure signal.',
        'Do not resubmit an accepted chunk merely because write returned false.|Backpressure and rejection are different outcomes.',
        'Treat ignored pressure as a memory-growth risk.|Queued chunks still occupy resources.'
      ], [
        'Assume the high-water mark automatically discards excess data.|It is a buffering threshold, not a general discard policy.',
        'Fabricate drain events to make the destination process data faster.|Emitting an event does not speed its underlying work.'
      ])
  ])
  cases('stream-errors', [
    s('Observe a coordinated pipeline failure',
      'A promise-based pipeline connects an in-memory source, a transform and a sink. The transform reports an Error for its second input.',
      'How should the caller determine whether this export succeeded?', [
        'Observe the pipeline promise and handle its rejection.|pipeline coordinates the chain and reports its failure rather than making transformation errors impossible.'
      ], [
        'Report success as soon as the source emits its last input.|Source completion alone does not establish successful downstream processing.',
        'Ignore the promise because streams cannot reject once started.|Stream stages can fail during processing.'
      ]),
    s('Assign ownership beyond stream forwarding',
      'A function creates pipeline-owned streams using an already-open database client supplied by its caller. The contract says the caller retains ownership of that client.',
      'What cleanup policy is needed?', [
        'Keep client ownership explicit rather than assume pipeline closes every external resource.|pipeline coordinates streams; the separately owned client follows its stated owner’s lifecycle.'
      ], [
        'Always close the caller’s client as soon as any source chunk is read.|That violates ownership and can disrupt ongoing or later use.',
        'Forget the client because using streams eliminates resource lifetimes.|The external client still exists outside the stream abstraction.'
      ]),
    s('Avoid reporting a failed transform as export success',
      'The sink has received one transformed record when the next transform fails. The application promises success only for a completed export.',
      'What result should the caller report?', [
        'Failure from the observed pipeline result.|Partial output does not satisfy this contract’s completed-export requirement.'
      ], [
        'Success because at least one record reached the sink.|That is partial progress, not the promised completion.',
        'Success because the source iterator existed without throwing during construction.|Construction says nothing about later transform completion.'
      ]),
    s('Distinguish readable exhaustion from destination completion',
      'A source has emitted all its data, but the writable is still processing buffered chunks. The application uses promise-based pipeline.',
      'Which lifecycle statements are correct?', [
        'The source ending alone does not prove the sink finished.|Readable and writable completion are distinct.',
        'The caller should observe the pipeline result for coordinated completion or failure.|That result covers more than just the source’s end event.'
      ], [
        'Source end guarantees every buffered write has completed.|The sink is explicitly still working.',
        'A rejected pipeline can be ignored without losing failure information.|The caller needs an observed failure path.'
      ]),
    s('Coordinate stream results and resource ownership',
      'An export has a source, a fallible transform, a writable and a separately acquired application resource.',
      'Which responsibilities belong in its lifecycle?', [
        'Use and observe coordination such as pipeline for forwarding and failure.|Its result must reach the caller’s success or failure decision.',
        'Define who owns and releases each resource.|External resources are not automatically disposed merely because streams are used.',
        'Report a transform failure as failure of the required complete export.|Partial output is not equivalent to completion.'
      ], [
        'Declare success solely on source end.|The destination may still be writing or may fail.',
        'Discard a rejected pipeline promise because errors are handled by buffering.|Buffering is not an application failure-reporting policy.'
      ])
  ])
  cases('url-parsing', [
    s('Preserve an encoded query delimiter as data',
      'A request URL is https://example.test/search?q=a%26b&tag=node. The API uses the WHATWG URL parser.',
      'What is searchParams.get("q")?', [
        'a&b|The encoded ampersand belongs to q’s value; the unencoded delimiter separates tag.'
      ], [
        'a|Splitting the decoded string at every ampersand would incorrectly split this value.',
        'a%26b|searchParams provides the decoded parameter value, rather than the original percent-encoded text.'
      ]),
    s('Validate parsed query strings semantically',
      'URL parsing returns page as the string "-2". This API permits only positive integer page numbers.',
      'What remains necessary before using page?', [
        'Convert and validate it against the positive-integer rule.|Successful structural parsing does not establish application validity.'
      ], [
        'Trust it as a valid positive integer because the URL parsed.|The parsed value explicitly violates the stated range.',
        'Assume searchParams already returned a number.|URL parameter values remain strings unless explicitly converted.'
      ]),
    s('Choose a deliberate repeated-parameter policy',
      'A search endpoint permits multiple tag values and receives ?tag=node&tag=js. It must retain both in input order.',
      'Which API operation matches that contract?', [
        'searchParams.getAll("tag")|It retrieves all values for the repeated key, rather than just the first.'
      ], [
        'searchParams.get("tag") alone.|That returns only one value and loses the second under this contract.',
        'Number(searchParams.get("tag"))|Numeric conversion neither collects tags nor fits their string-valued contract.'
      ]),
    s('Separate URL structure from allowed application values',
      'A parsed search request contains q=a%26b and limit=abc. The contract permits q as text but requires limit to be a positive integer.',
      'Which actions are correct?', [
        'Use the URL parser to recover q as a&b.|The encoded delimiter is data inside that field.',
        'Reject limit under the API’s validation rule.|The parser returning a string does not certify it as a numeric limit.'
      ], [
        'Treat the ampersand inside decoded q as a new query boundary.|It originated as encoded field data.',
        'Assume parsing alone makes abc a valid numeric limit.|Semantic validation remains the application’s responsibility.'
      ]),
    s('Interpret query structure and policy independently',
      'An API receives encoded text, numeric-looking strings and possibly repeated tag keys. It has explicit rules for allowed limits and multi-tag searches.',
      'Which practices belong in its query handling?', [
        'Use structured URL parsing for encoded components.|Manual delimiter splitting can misinterpret encoded data.',
        'Validate converted values against the application contract.|Parsing does not establish numeric ranges or other semantic rules.',
        'Handle repeated keys according to the endpoint’s policy.|Selecting one or all values must be deliberate.'
      ], [
        'Assume every query value is already a number.|searchParams returns strings.',
        'Treat successful parsing as automatic authorization.|Access control requires its own application checks.'
      ])
  ])
  cases('http-body', [
    s('Reconstruct a document across arbitrary byte chunks',
      'A request’s one JSON document arrives in three chunks: {"na, me":" and Ada"}. None is a complete JSON document alone.',
      'How should a bounded JSON-body reader parse it?', [
        'Assemble the permitted bytes, decode correctly, then parse the complete document.|Transport chunks are not independent application messages.'
      ], [
        'JSON.parse each chunk and combine the three parsed objects.|The partial fragments are not independently valid JSON objects.',
        'Parse only the first chunk because data means the full body.|A data event supplies a chunk, not a complete-body guarantee.'
      ]),
    s('Enforce a body limit during accumulation',
      'A handler buffers request chunks for JSON parsing. Its maximum permitted body is 64 KiB, and the sender can continue sending data.',
      'When should the size bound be enforced?', [
        'While reading, rejecting according to policy when accumulated bytes exceed the limit.|Waiting until unlimited buffering is complete defeats the memory bound.'
      ], [
        'Only after every chunk has been retained without a limit.|The process can consume excessive memory before that check.',
        'Only by trusting the declared Content-Length without counting bytes.|The actual received stream still needs enforcement of the stated bound.'
      ]),
    s('Represent malformed JSON as a request failure',
      'A complete body has arrived within the size limit, but JSON.parse throws SyntaxError. No application write has started.',
      'What should the handler do?', [
        'Return the API’s defined malformed-input error and stop processing.|Valid delivery and size do not imply valid JSON syntax.'
      ], [
        'Continue using an assumed object because delivery succeeded.|There is no parsed object after the syntax failure.',
        'Report success solely because the declared length matched.|Length agreement does not validate JSON structure.'
      ]),
    s('Keep document assembly and resource limits together',
      'A body reader accepts one JSON document split at arbitrary boundaries and buffers before parsing.',
      'Which design requirements apply?', [
        'Treat the chunks as parts of the document rather than complete documents.|Chunk boundaries do not determine JSON boundaries.',
        'Apply a size bound during the read.|Client-controlled input must not cause unlimited accumulation.'
      ], [
        'Assume the first data event contains all properties.|The delivery contract allows arbitrary boundaries.',
        'Independently parse every chunk as the reconstruction algorithm.|Partial fragments generally do not parse as complete JSON.'
      ]),
    s('Define complete bounded request-body handling',
      'An HTTP endpoint accepts one bounded JSON body. Delivery may split syntax or UTF-8 sequences, and input can be malformed.',
      'Which responsibilities belong in the handler?', [
        'Assemble or stream-decode the body deliberately across chunks.|Transport boundaries need not match documents or characters.',
        'Enforce the chosen byte limit while reading.|A bound must constrain resource use before accumulation becomes excessive.',
        'Handle parse failure as a defined request error.|Successful transport does not certify JSON validity.'
      ], [
        'Treat Content-Length as proof the content is trustworthy.|Length metadata does not validate syntax or business fields.',
        'Assume JSON.parse on each raw chunk always reconstructs the document.|The chunks can split tokens and encoded characters.'
      ])
  ])
  cases('abort-work', [
    s('Pass cancellation to an API that supports it',
      'A handler starts node:timers/promises setTimeout with an AbortSignal. A simulated client disconnect calls that signal’s controller.abort before the timer completes.',
      'What cancellation boundary does this use?', [
        'The timer’s documented cooperative AbortSignal support.|The operation observes the supplied signal and rejects when aborted.'
      ], [
        'Automatic interruption of arbitrary JavaScript instructions.|AbortController does not preempt arbitrary synchronous code.',
        'A guarantee that every unrelated remote operation is rolled back.|This signal contract applies to the participating timer, not all external effects.'
      ]),
    s('Classify an intentional abort separately from an unexpected fault',
      'A handler’s supported operation rejects with AbortError after its own controller is deliberately aborted on disconnect.',
      'How should its failure path interpret that evidence?', [
        'As the expected cancellation path, with the appropriate cleanup and reporting.|The name and explicit abort connect this failure to deliberate cancellation.'
      ], [
        'As proof of an unrelated programming defect in every case.|The scenario supplies a direct intentional cancellation cause.',
        'As success because no completion result was needed by the disconnected caller.|The operation was cancelled rather than successfully completed.'
      ]),
    s('Retain cleanup ownership after abort',
      'A handler owns an independently acquired temporary resource. It aborts a supported pending operation, whose contract says nothing about disposing that separate resource.',
      'What must its lifecycle still ensure?', [
        'Release the separately owned resource through a defined cleanup path.|Cancelling one operation does not dispose every other acquired resource.'
      ], [
        'Assume abort automatically closes the unrelated resource.|No such ownership or disposal contract is stated.',
        'Skip cleanup because cancellation is not an unexpected error.|Expected cancellation can still leave resources requiring release.'
      ]),
    s('Observe cancellation without overclaiming remote rollback',
      'A local supported request rejects after its AbortSignal is aborted. The remote service might have committed a side effect before the disconnect.',
      'Which statements remain valid?', [
        'The signal can cancel the participating local operation under its API contract.|Cooperative support provides that specific cancellation boundary.',
        'The local rejection does not establish remote rollback.|A remote effect may have completed before cancellation was observed.'
      ], [
        'Every completed remote write is reversed by controller.abort.|The stated contract supplies no distributed rollback.',
        'The aborted promise can be discarded because it cannot reject.|This operation explicitly reports cancellation as rejection.'
      ]),
    s('Design cancellation as an observed lifecycle path',
      'A handler passes a signal to supported I/O and owns an additional resource. Disconnect should stop unnecessary work without pretending to undo remote commits.',
      'Which rules belong in the implementation?', [
        'Propagate cancellation through APIs that support the signal.|Cancellation requires cooperative participation.',
        'Handle deliberate abort distinctly from unexpected server failure.|Its cause and reporting requirements differ.',
        'Run the cleanup required for owned resources.|Abort does not replace the rest of the lifecycle.'
      ], [
        'Assume the signal interrupts any synchronous loop immediately.|Arbitrary JavaScript must cooperate or yield; the signal does not preempt it.',
        'Ignore every rejected operation once abort was requested.|The cancellation rejection still needs an observed failure path.'
      ])
  ])
}

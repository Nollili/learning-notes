// Independently authored foundation situations. No statement rotation is used.
export function addFoundationCases({ cases, scenario: s }) {
  cases('cli-arguments', [
    s('Locate application arguments after the executable and script',
      'A standalone CommonJS file app.cjs is launched as node app.cjs --mode preview. No wrapper changes argv.',
      'Which slice contains just the two application arguments?', [
        'process.argv.slice(2)|The executable and script occupy the first two positions; the remaining entries are --mode and preview.'
      ], [
        'process.argv.slice(1)|This also includes the script path, which is not an application argument.',
        'process.argv.slice(0, 2)|These positions identify Node and the script, rather than the supplied options.'
      ]),
    s('Distinguish a script option token from environment configuration',
      'Run node app.cjs --mode production with no environment variable named mode. The script has no option parser.',
      'What does Node supply for --mode?', [
        'A string token in process.argv after the script path.|Arguments after app.cjs reach the application as strings, including the literal --mode token.'
      ], [
        'An automatically created process.env.mode value.|Passing a script argument does not assign an environment variable.',
        'A Node runtime mode that removes the token from argv.|--mode appears after the script name, so it is application input, not a consumed Node flag.'
      ]),
    s('Validate the semantic meaning of raw argument strings',
      'An export CLI accepts --format followed by csv or json. It receives node export.cjs --format yaml, and currently only reads argv.',
      'Where must rejection of yaml be implemented?', [
        'In the application or its chosen argument parser.|argv supplies the strings; the CLI must apply its csv/json allowlist.'
      ], [
        'In Node automatically because the flag is named --format.|Node has no knowledge of this application-specific allowlist.',
        'In process.env because argument values are validated there.|No environment assignment occurs, and environment storage would not enforce this schema either.'
      ]),
    s('Identify tokens without treating them as parsed configuration',
      'Run node task.cjs --limit 20. The environment has no limit entry. No parsing library is installed.',
      'Which statements describe the received arguments?', [
        'slice(2) contains --limit and 20.|Both tokens follow the executable and script entries.',
        'The token 20 is initially a string.|Reading argv does not convert numeric-looking text.'
      ], [
        'argv[0] is --limit.|Index zero identifies the Node executable.',
        'process.env.limit is automatically the number 20.|Arguments neither populate that environment entry nor perform numeric conversion.'
      ]),
    s('Separate argument extraction from option validation',
      'A CLI requires --retries followed by an integer from 0 to 5. It is launched as node retry.cjs --retries -1 with retries absent from the environment.',
      'Which facts must its argument-handling design account for?', [
        'Application tokens are available after argv index 1.|The executable and script occupy the first two entries.',
        '--retries is passed as a literal string token.|It follows the script name and is not interpreted as a Node flag.',
        'The application must reject -1 under its own schema.|Node does not enforce the CLI-specific allowed range.'
      ], [
        'Node rejects -1 before starting this script.|This application value appears after the script path; its range belongs to the CLI.',
        'An environment read automatically provides the supplied retry count.|argv and env are separate sources of configuration.'
      ])
  ])
  cases('esm-bindings', [
    s('Observe exporter updates through a live import',
      'counter.mjs exports let count = 0 and increment(), which adds one to that binding. A consumer imports both and calls increment once; no other writes occur.',
      'What does a later read of the imported count see?', [
        '1, because the import observes the updated binding.|An ES-module import is linked to the exported binding rather than copied at import time.'
      ], [
        '0, because importing copies the initial number permanently.|Live imports observe subsequent writes made by the exporter.',
        'undefined, because changing the export disconnects the import.|Updating an exported let does not remove or disconnect its named import.'
      ]),
    s('Respect the read-only imported binding in the consumer',
      'settings.mjs exports let mode = "preview". app.mjs imports mode and attempts mode = "live" without calling any exporter function.',
      'What happens to that assignment?', [
        'It throws a TypeError; the consumer cannot reassign the import.|The binding can be read by the consumer, but only the exporter can write its exported let.'
      ], [
        'It updates settings.mjs because the import is live.|Live observation does not grant the importing module write access.',
        'It creates an independent local mode automatically.|An imported binding cannot be reassigned to create a shadow copy.'
      ]),
    s('Allow the exporter to mutate its own exported let',
      'state.mjs exports let status = "idle" and a start() function that assigns status = "running". Another module imports both.',
      'Can start update status for those consumers?', [
        'Yes; the exporter owns the writable let binding.|Exporting a binding does not freeze it, and imports observe the exporter’s later value.'
      ], [
        'No; export makes every declared let a const.|Export controls module visibility, not the declaration’s mutability inside its owner.',
        'Only if every consumer reimports the module.|The existing imports are live; reimporting is unnecessary.'
      ]),
    s('Distinguish live observation from import reassignment',
      'A module exports let total = 2 and add(), which increments total. Its consumer imports both and invokes add twice.',
      'Which statements hold after those calls?', [
        'Reading the import yields 4.|Both exporter-owned updates are visible through the live binding.',
        'The consumer still cannot assign total directly.|Observing updates does not make the imported binding writable.'
      ], [
        'The consumer keeps the original value 2.|ES-module named imports are not permanent value snapshots.',
        'The consumer may now reassign total because add was called.|Calling an exported function does not change import write permissions.'
      ]),
    s('Keep binding ownership separate from object freezing',
      'model.mjs exports let model = { count: 0 } and replace(), which assigns a new object with count: 5. A consumer imports both and calls replace.',
      'Which statements describe this module boundary?', [
        'The consumer’s model read observes the replacement object.|The import follows the exported binding, including object replacement.',
        'The consumer cannot assign a different object to its model import.|The import binding is read-only from the importing module.',
        'replace may update the exporter’s own let.|The owner’s declaration remains writable.'
      ], [
        'Importing recursively freezes every object the exporter creates.|Module linking does not deep-freeze exported data.',
        'The importer keeps the old object simply because replacement occurred later.|Reading the live import follows the replacement; a separately saved local reference would be different.'
      ])
  ])
  cases('package-lock', [
    s('Choose a clean lockfile-based installation',
      'CI checks out a committed, matching package.json and package-lock.json. It must install the recorded dependency tree without updating either file.',
      'Which npm command is designed for this?', [
        'npm ci|It performs a clean installation from the lockfile and requires the manifest to agree.'
      ], [
        'Delete package-lock.json and run npm install.|Removing the recorded resolution allows a new dependency tree instead of reproducing it.',
        'Edit package-lock.json to whichever versions are already cached.|The cache is not the project’s dependency specification.'
      ]),
    s('Separate requested ranges from resolved versions',
      'package.json requests tool: ^2.4.0, while package-lock.json records tool 2.4.3. The two files agree under npm’s range rules.',
      'What does the manifest entry describe?', [
        'A requested version range, rather than only 2.4.3.|The lock records a concrete resolution while the manifest permits a compatible set.'
      ], [
        'An instruction to install exactly 2.4.0 in every install mode.|A caret range permits versions beyond that exact release.',
        'Evidence that npm ci must choose the latest 2.x release.|A matching lockfile supplies the recorded resolution rather than asking ci to update it.'
      ]),
    s('Review resolved changes produced by an intentional upgrade',
      'A developer deliberately updates a dependency. npm changes both the manifest and lock, including several transitive versions.',
      'What should the dependency review include?', [
        'Review the generated lock changes alongside the manifest and relevant checks.|Transitive resolutions are part of what the application will install.'
      ], [
        'Keep only package.json because transitive versions cannot affect runtime.|The lock’s transitive changes can alter installed code and behavior.',
        'Manually restore old version strings without resolving dependencies.|Hand-edited strings can contradict actual resolved packages and integrity information.'
      ]),
    s('Handle a manifest-lock mismatch explicitly',
      'A branch raises the minimum tool version to 3.0.0, but its lock still resolves 2.4.3. CI uses npm ci.',
      'Which statements correctly guide the repair?', [
        'Expect npm ci to fail rather than silently reconcile this mismatch.|The recorded resolution no longer satisfies the manifest.',
        'Resolve the intended upgrade and review the resulting lock before rerunning CI.|The committed files must describe one consistent installation.'
      ], [
        'Rely on npm ci to rewrite the lock to 3.0.0.|ci is not the update command for fixing a conflicting manifest.',
        'Delete the lock to preserve the same resolved dependency tree.|Deleting the record loses the exact tree that was supposed to be reproduced.'
      ]),
    s('Distinguish reproducibility from dependency assurance',
      'A service commits its matching lockfile, uses npm ci, and receives a report that one locked package is vulnerable.',
      'Which responses follow from that evidence?', [
        'Keep the lock as the record of installed resolutions.|A reproducible vulnerable tree is still useful evidence, even though it needs repair.',
        'Assess and deliberately update the affected dependency tree.|The finding requires a dependency decision, not an assumption that locking removes risk.',
        'Review and test the resulting manifest and lock changes.|A security-driven update can also affect compatibility.'
      ], [
        'Treat the lock’s presence as proof the vulnerability is impossible.|A lock records versions and integrity data, not a guarantee of harmless code.',
        'Hide the version change by editing only the lock’s visible text.|That does not establish a correct, verified dependency installation.'
      ])
  ])
  cases('npm-scripts', [
    s('Resolve a locally installed test executable',
      'The package declares jest as a devDependency and test: jest. CI has installed development dependencies; no global Jest is installed.',
      'Why can npm test find Jest?', [
        'npm adds local dependency executables to the script PATH.|The installed node_modules/.bin entry makes the declared runner available.'
      ], [
        'npm test requires a global Jest installation first.|The local executable is sufficient under the stated installation.',
        'The script name test provides an embedded Jest implementation.|npm invokes the configured command; Jest still comes from the installed package.'
      ]),
    s('Make failed checks visible through exit status',
      'CI fails a stage only when its command exits nonzero. A Node check prints "failed" but reaches process exit code 0.',
      'What must the check change when it detects failure?', [
        'Return a nonzero process exit status.|Printed text alone does not satisfy this CI stage’s failure contract.'
      ], [
        'Print the same message to stdout twice.|The stage observes status, not message repetition.',
        'Rename the npm script to test without changing its exit status.|A script name does not override the command’s reported success.'
      ]),
    s('Declare the runner needed by a clean CI environment',
      'test invokes a formatter-check binary that exists only on one developer’s global PATH. A clean CI image has no such binary.',
      'How should this project make that script reproducible?', [
        'Declare and install the required runner in the project’s CI dependency set.|The clean environment then obtains the executable from the project rather than one machine’s global setup.'
      ], [
        'Commit the npm script alone and assume npm bundles every named binary.|npm does not supply arbitrary commands just because scripts mention them.',
        'Require each CI run to reuse the developer’s shell session.|A clean CI environment must not depend on that session’s global tools.'
      ]),
    s('Combine local executable resolution with truthful failures',
      'CI installs the declared test runner locally. The test script is runner, and the runner exits 1 on a failed assertion.',
      'Which parts of this setup support a useful CI check?', [
        'npm can resolve the local runner executable.|Script PATH includes installed dependency binaries.',
        'The nonzero runner exit can fail the stage.|The command communicates assertion failure through the status CI observes.'
      ], [
        'A global runner is still mandatory for npm to find the local one.|The installed project binary already provides the command.',
        'Changing the runner to exit 0 on failure preserves the same gate.|That would report success under this stage’s exit-status contract.'
      ]),
    s('Keep install mode consistent with the script’s tool requirements',
      'A project lists its test runner only in devDependencies. Its separate test stage starts from a clean checkout and must run npm test.',
      'Which design choices support that stage?', [
        'Ensure the stage installs the dependencies containing its runner.|Omitting development packages would omit this executable.',
        'Run the configured check through the project script.|The script supplies the shared command and local executable lookup.',
        'Preserve nonzero failures from the runner.|CI needs the runner’s result to distinguish passing from failing tests.'
      ], [
        'Use an install omitting all devDependencies and assume the test runner remains available.|A clean environment has no prior local copy of that dev-only package.',
        'Wrap every test failure in a handler that exits successfully.|That hides the failure from an exit-status-based stage.'
      ])
  ])
  cases('semver', [
    s('Interpret a stable-major caret range',
      'Under normal npm semver rules, a manifest requests ^2.4.0. Consider stable releases 2.3.9, 2.7.1 and 3.0.0, with no lockfile determining selection.',
      'Which listed release satisfies the range?', [
        '2.7.1|It is at least 2.4.0 and below the next major version 3.0.0.'
      ], [
        '2.3.9|This is below the range’s minimum version 2.4.0.',
        '3.0.0|The caret range for a nonzero major stops before the next major.'
      ]),
    s('Keep an allowed range separate from its locked resolution',
      'A manifest requests ^2.4.0 and its matching lock records 2.4.2. Version 2.8.0 is later published; CI uses npm ci.',
      'Which version is represented by this unchanged lock-based installation?', [
        'The recorded 2.4.2 resolution.|Publishing another allowed version does not update an unchanged matching lock used by ci.'
      ], [
        '2.8.0, because every install must choose the newest allowed version.|A permitted candidate and the recorded install resolution are different things.',
        'Exactly 2.4.0, because the caret makes that version exact.|The caret expresses a range, not an exact pin.'
      ]),
    s('Review a major upgrade rather than infer compatibility from numbering',
      'A service currently uses ^2.4.0. A maintainer proposes ^3.0.0 and notes that version 3 intentionally changes the client API.',
      'What review is needed before adopting the change?', [
        'Review the changed API usage and run relevant compatibility checks.|The new major is outside the old range and explicitly changes the consumed interface.'
      ], [
        'Accept it solely because a higher version guarantees identical behavior.|Version ordering is not proof of compatibility, especially with stated API changes.',
        'Expect ^2.4.0 already to permit the same major upgrade.|That range excludes 3.0.0 and later 3.x releases.'
      ]),
    s('Distinguish permitted candidates from installed versions',
      'A dependency request is ^4.1.0; the committed matching lock records 4.1.3. A stable release 4.2.0 is available.',
      'Which statements describe these two files?', [
        '4.2.0 satisfies the manifest range.|It lies within the same nonzero major and above the minimum.',
        'The lock can still record 4.1.3 for a reproducible installation.|An allowed newer candidate does not itself rewrite the committed resolution.'
      ], [
        'The caret permits 5.0.0 without a manifest change.|The next major lies outside this caret range.',
        'A caret range and the exact version 4.1.0 permit identical sets.|The range permits later compatible-major candidates; an exact version does not.'
      ]),
    s('Use version constraints without treating them as proof of correctness',
      'A team deliberately updates a locked 2.4.1 dependency to 2.5.0 under ^2.4.0. The package claims semver compatibility, but the service depends on specific runtime behavior.',
      'Which facts and checks apply to this dependency update?', [
        '2.5.0 is allowed by the stated range.|It is above the minimum and below 3.0.0.',
        'The lock can record the chosen new resolution.|The range and concrete installation record have different roles.',
        'Relevant behavior checks are still needed.|A versioning promise is not proof that the release contains no defects.'
      ], [
        'The allowed range proves the new release cannot regress behavior.|A semver-compatible release can still contain mistakes.',
        'The same range automatically authorizes a later 3.0.0 release.|The caret boundary excludes the next major.'
      ])
  ])
  cases('promise-executor', [
    s('Recognize synchronous executor entry',
      'A standalone CommonJS file constructs new Promise(resolve => { console.log("executor"); resolve(1); }) and immediately logs "caller" afterward.',
      'When is the executor body entered?', [
        'During construction, before caller is logged.|The Promise constructor invokes its executor synchronously.'
      ], [
        'In a later timer phase after caller.|The constructor does not schedule its executor as a timer.',
        'Only when a then handler is eventually attached.|Executor entry is independent of whether the promise has observers.'
      ]),
    s('Separate fulfillment from handler execution',
      'A CommonJS script creates an already fulfilled promise with Promise.resolve("ready"), attaches a then logger, and then logs "sync" on the same stack.',
      'When does the then logger run?', [
        'After the current stack finishes, so sync is printed first.|An already settled promise still queues its reaction rather than invoking it inline.'
      ], [
        'Inside then registration before sync.|Registration on a fulfilled promise does not make the callback synchronous.',
        'Only after a timer explicitly resolves that promise again.|The promise is already fulfilled and needs no additional settlement attempt.'
      ]),
    s('Keep the first primitive settlement outcome',
      'An executor calls resolve("ok"), then reject("bad"), and returns normally. Both arguments are plain strings; handlers are attached immediately.',
      'Which outcome can those handlers observe?', [
        'Fulfillment with ok.|The first resolve fixes this promise’s outcome; the later reject cannot replace it.'
      ], [
        'Rejection with bad because it was attempted last.|Promise outcomes are not last-write-wins.',
        'One fulfillment followed by one rejection for the same promise.|A single promise cannot change from fulfilled to rejected.'
      ]),
    s('Keep executor control flow distinct from reaction scheduling',
      'A CommonJS program constructs a promise whose executor logs "start", resolves with 7, and logs "tail". It then attaches a fulfillment logger and logs "caller".',
      'Which statements explain this sequence?', [
        'Both executor logs happen during construction.|resolve is not a return and does not skip tail.',
        'The fulfillment handler waits until after caller.|Recording the outcome does not execute reactions on the constructor’s stack.'
      ], [
        'resolve immediately returns from the executor before tail.|Calling the supplied resolve function does not return from its caller.',
        'The fulfillment handler runs between start and tail.|It is attached after construction and always executes as a later reaction.'
      ]),
    s('Track construction, deferred observation and immutable outcome together',
      'A standalone CommonJS executor logs "build", resolves "first", logs "tail", then calls reject("later"). The caller attaches both outcome handlers and logs "sync".',
      'Which facts govern the observed behavior?', [
        'build and tail execute before sync.|The executor runs during construction and continues after resolve.',
        'The fulfillment handler runs after sync.|Reactions wait until the current synchronous work finishes.',
        'The handler receives first rather than later.|Resolving this primitive first prevents the later reject from changing the outcome.'
      ], [
        'The rejection callback must also run because reject was called.|Only the promise’s fixed outcome selects the handler path.',
        'Resolving the promise skips the remaining executor statements.|resolve does not act as a return statement.'
      ])
  ])
  cases('await-control', [
    s('Find the synchronous prefix of an async call',
      'An async function logs "start", awaits Promise.resolve(), then logs "resume". Its caller invokes it and immediately logs "caller".',
      'Which part runs before caller?', [
        'The start log, before the first await suspends the function.|Invoking async enters its body immediately; the continuation resumes later.'
      ], [
        'Neither log, because async defers the entire body.|async does not defer ordinary statements before the first suspension.',
        'Both logs, because the awaited promise is already fulfilled.|Even a fulfilled promise makes await suspend before the continuation.'
      ]),
    s('Allow the caller to progress during await',
      'A CommonJS function awaits the plain value 0 before setting ready = true. Its caller invokes it without awaiting and immediately reads ready, initially false.',
      'What does that immediate read observe?', [
        'false; the post-await assignment has not run yet.|Awaiting a plain value still suspends the function and lets its caller continue.'
      ], [
        'true; a non-promise operand prevents suspension.|await still schedules the continuation for a plain value.',
        'No read can occur because await blocks all JavaScript.|It suspends this async function, not the caller’s remaining stack.'
      ]),
    s('Identify the return contract of async',
      'async function answer() { return 42; } is called without await. The returned value is stored in result.',
      'What is result?', [
        'A promise fulfilled with 42.|async wraps a normal returned value in its promise contract.'
      ], [
        'The bare number 42 because the body has no await.|The lack of suspension does not remove async’s promise return type.',
        'undefined until a timer changes the result variable.|The call returns a promise immediately; no timer rebinding occurs.'
      ]),
    s('Distinguish local suspension from event-loop blocking',
      'An async handler logs "begin", awaits a pending I/O promise, and later logs "end". Other ready callbacks may run while that I/O is pending.',
      'Which statements describe its execution?', [
        'begin runs before the handler suspends.|It is in the synchronous prefix before await.',
        'Other work can run while this handler waits.|Awaiting I/O yields rather than blocking the JavaScript thread until completion.'
      ], [
        'Every request must stop until end is logged.|One suspended async function does not freeze unrelated callbacks.',
        'The synchronous prefix automatically runs on a worker thread.|async by itself does not move JavaScript work to another thread.'
      ]),
    s('Combine async return and continuation guarantees',
      'run() is async, performs a small synchronous setup, awaits an already fulfilled promise, then returns "done". The caller saves its return value and continues on the same stack.',
      'Which facts can the caller rely on?', [
        'Setup runs during the call before the first await.|The body starts immediately.',
        'The post-await portion resumes after the current stack.|Fulfillment does not make await’s continuation inline.',
        'The saved return value is a promise.|The eventual done string is the promise’s fulfillment value.'
      ], [
        'Making setup CPU-heavy would automatically offload it.|async does not provide parallel execution for that synchronous work.',
        'The caller receives the bare done string before run returns.|The function returns its promise before its continuation produces that value.'
      ])
  ])
  cases('buffer-bytes', [
    s('Distinguish UTF-8 byte length from string length',
      'A standalone Node program creates Buffer.from("é", "utf8"). The corresponding JavaScript string contains one UTF-16 code unit.',
      'What does the Buffer length measure here?', [
        'Two encoded bytes.|The UTF-8 representation of this character occupies two bytes, unlike the string’s one code unit.'
      ], [
        'One byte because the string length is one.|String length and encoded byte length measure different units.',
        'The number of separately received network chunks.|Buffer length counts stored bytes, independent of how delivery was chunked.'
      ]),
    s('Permit a multibyte character to span delivery chunks',
      'A UTF-8 stream contains the two bytes of é. The transport delivers the first byte in one chunk and the second in the next.',
      'Is this chunk split valid input delivery?', [
        'Yes; chunk boundaries need not match character boundaries.|The decoder must preserve incomplete sequences across chunks when reconstructing text.'
      ], [
        'No; every transport chunk must end after a complete Unicode character.|Transport chunking has no such character-level contract.',
        'No; a two-byte character must become two application characters.|Byte count does not determine the number of decoded characters.'
      ]),
    s('Preserve incomplete UTF-8 sequences during decoding',
      'The byte sequence for é arrives split across two chunks. A handler independently calls chunk.toString("utf8") on each chunk and concatenates the results.',
      'Which change preserves the intended character?', [
        'Use a streaming UTF-8 decoder or combine the bytes before decoding.|Independent decoding can replace incomplete sequences; retained decoder state or complete bytes preserve them.'
      ], [
        'Treat every decoded chunk as a complete character by definition.|The input explicitly splits one character across chunks.',
        'Compare each chunk’s byte length with the original string length.|Comparing lengths does not repair or preserve the split sequence.'
      ]),
    s('Explain byte-oriented slicing without assuming complete text',
      'A buffer encodes é in UTF-8. subarray(0, 1) and subarray(1) split its two bytes into separate views.',
      'Which facts describe those views?', [
        'Each view has one byte.|The subarray bounds refer to byte positions.',
        'Neither view alone contains the whole UTF-8 character.|The valid encoded character spans both bytes.'
      ], [
        'Each view must decode independently to the original é.|Each lacks part of the multibyte sequence.',
        'The second view is empty because the source string has length one.|The buffer has two byte positions even though the source string has one code unit.'
      ]),
    s('Design decoding around bytes rather than chunk folklore',
      'A server receives arbitrary Buffer chunks carrying UTF-8 text. Its input contract permits multibyte characters and arbitrary delivery boundaries.',
      'Which assumptions belong in its decoder?', [
        'Buffer lengths represent bytes.|The transport supplies byte sequences rather than JavaScript character counts.',
        'A character may span adjacent chunks.|Delivery boundaries do not guarantee complete encoded characters.',
        'Decoding must retain incomplete sequences or first assemble complete bytes.|Otherwise per-chunk conversion can corrupt valid text.'
      ], [
        'Every byte is one complete Unicode character.|Multibyte UTF-8 characters directly violate this assumption.',
        'Every incoming chunk ends on a character boundary.|The stated delivery contract provides no such guarantee.'
      ])
  ])
  cases('timer-delay', [
    s('Treat a timeout delay as a scheduling threshold',
      'A Node process schedules a callback with setTimeout(fn, 10). Synchronous JavaScript then occupies the thread for substantially longer than 10 milliseconds.',
      'What timing can the callback rely on?', [
        'It runs when eligible and the event loop can execute it, rather than at exactly 10 ms.|The timer cannot interrupt the busy JavaScript stack.'
      ], [
        'It interrupts the loop precisely 10 ms after scheduling.|Timers do not preempt the current JavaScript execution.',
        'The runtime discards it automatically if it misses the requested millisecond.|The delay is not an expiry rule that cancels a late callback.'
      ]),
    s('Keep zero-delay callbacks outside the current stack',
      'A CommonJS file calls setTimeout(() => console.log("timer"), 0) and then synchronously logs "tail".',
      'Can timer appear before tail in this program?', [
        'No; the current stack reaches tail before the timer callback.|Zero does not make the timer call invoke its callback inline.'
      ], [
        'Yes; zero requests immediate stack preemption.|The timer still uses later event-loop scheduling.',
        'Yes; console.log automatically yields to every pending timer.|This synchronous sequence contains no such yield.'
      ]),
    s('Distinguish referenced timer lifetime from callback cancellation',
      'A standalone script creates one normal setTimeout callback for a future time. It does not call unref or clearTimeout and owns no other handles.',
      'How does the timer affect process lifetime?', [
        'The active referenced timer can keep the process alive for its callback.|Normal timers are referenced unless explicitly unreferenced.'
      ], [
        'The process must exit immediately because the script’s top-level code ended.|The active referenced timer is still work keeping the event loop alive.',
        'The timer callback is cancelled automatically when top-level execution ends.|Finishing the initial stack does not clear active timers.'
      ]),
    s('Separate timer eligibility from stack execution',
      'A handler schedules a 5 ms timeout and continues a 30 ms synchronous calculation before returning.',
      'Which statements explain the delayed callback?', [
        'The requested delay does not promise an exact start time.|Eligibility and actual execution are different under load.',
        'The current calculation must yield before the callback runs.|Timers cannot interrupt that JavaScript stack.'
      ], [
        'The timer moves the calculation onto a worker thread.|Scheduling a callback does not change where the existing calculation runs.',
        'Missing the 5 ms point means the callback can never run.|An overdue timer can run later when the loop can service it.'
      ]),
    s('Interpret unref without inventing a cancellation guarantee',
      'A CLI creates a housekeeping timeout, calls timer.unref(), and may otherwise finish. Consider both a run with another active handle and a run without one.',
      'Which statements describe this timer?', [
        'Its requested delay is not an exact callback-time guarantee.|Other work and scheduling still affect execution time.',
        'Its callback cannot interrupt an ongoing synchronous stack.|unref changes lifetime accounting, not preemption.',
        'After unref, this timer alone no longer keeps the process alive.|It can still run if some other work keeps the process active.'
      ], [
        'unref cancels the callback in every run.|Unreferencing is different from clearTimeout.',
        'The callback must run before process exit even if nothing else is active.|An unreferenced timer supplies no such lifetime guarantee.'
      ])
  ])
  cases('filesystem-async', [
    s('Avoid synchronous file waiting in a request handler',
      'A handler currently uses readFileSync for each request. The file is slow to read; the proposed replacement uses callback-based fs.readFile and handles its result later.',
      'What does that replacement improve?', [
        'JavaScript can service other work while waiting for the asynchronous read.|The callback-based API avoids blocking the JavaScript thread on that file read.'
      ], [
        'It guarantees the entire file consumes no memory.|readFile still collects the file contents in memory.',
        'It makes readFileSync nonblocking without changing that call.|The synchronous API remains blocking; the replacement API matters.'
      ]),
    s('Observe the failure path of an asynchronous read',
      'fs.readFile invokes its callback with an Error and no contents because the requested file does not exist. The response has not yet been sent.',
      'What should the handler do with that result?', [
        'Take its defined error path and stop before using contents.|Asynchronous completion may fail; absent contents must not be sent as successful data.'
      ], [
        'Send contents because asynchronous reads cannot fail.|The callback explicitly reports a failure.',
        'Treat callback invocation alone as proof the file was read.|Invocation means completion, which includes error outcomes.'
      ]),
    s('Bound concurrent whole-file buffering',
      'Each successful readFile buffers a 100 MB export. Traffic can start hundreds of reads at once, and the process has a fixed memory budget.',
      'What resource policy addresses this risk?', [
        'Bound concurrent reads or choose a suitably controlled streaming design.|Nonblocking waiting does not remove per-read buffering or aggregate resource use.'
      ], [
        'Remove concurrency limits because asynchronous means zero memory.|Each read still buffers file contents.',
        'Add async to a readFileSync wrapper and assume the blocking is gone.|async does not change the synchronous read’s execution.'
      ]),
    s('Keep asynchronous waiting and error handling separate',
      'A route uses fs.readFile with an error-first callback. It returns control while the read is pending, then receives an Error for that read.',
      'Which statements describe the handler’s obligations?', [
        'The asynchronous wait can leave JavaScript available for other work.|The API does not hold the current stack waiting for file completion.',
        'The callback still needs a deliberate error response or forwarding path.|Nonblocking behavior does not turn failures into successful reads.'
      ], [
        'Returning from the route cancels the pending read automatically.|The callback-style operation continues independently of that return.',
        'The callback must receive valid contents simply because it ran.|The error-first contract explicitly allows unsuccessful completion.'
      ]),
    s('Plan a large-file endpoint without equating async with safety',
      'A service reads large exports using fs.readFile. It must handle read failures and remain within a memory budget under concurrent requests.',
      'Which controls fit those requirements?', [
        'Use asynchronous I/O to avoid blocking JavaScript while waiting.|This addresses waiting behavior rather than all resource costs.',
        'Handle each read’s failure before treating its contents as a success.|The callback may report missing files or other I/O errors.',
        'Bound concurrent work or adopt a controlled streaming approach.|Whole-file buffers can accumulate across requests.'
      ], [
        'Use unlimited concurrent reads because each is nonblocking.|Nonblocking work can still exhaust memory and other resources.',
        'Make a synchronous read function async without changing its I/O API.|The synchronous read would still occupy the JavaScript thread.'
      ])
  ])
  cases('basic-routing', [
    s('Validate a matched path parameter',
      'GET /bookings/:id matches /bookings/abc. This API requires a positive decimal integer id, and matching performs no application validation.',
      'What must happen before using id as a validated booking identifier?', [
        'Validate and convert it according to the API’s identifier contract.|Path matching supplies client-controlled text; abc does not satisfy this contract.'
      ], [
        'Trust it because matching :id already enforces a positive integer.|The stated route matcher has no such validation rule.',
        'Treat successful JSON serialization as identifier validation.|Serializing a response says nothing about whether the incoming id is valid.'
      ]),
    s('Keep HTTP translation at the route boundary',
      'An existing findBooking(id) operation accepts a validated application id and returns a booking or null. A new HTTP route calls it.',
      'Which responsibility belongs in the route adapter?', [
        'Translate request input and the operation’s result into the API’s HTTP response.|The route connects transport representation to application behavior.'
      ], [
        'Change findBooking so every caller must fabricate req and res.|This makes transport-independent work depend on HTTP objects.',
        'Return every result as success without interpreting null.|The route must apply its response contract, including absence.'
      ]),
    s('Stop the missing-record response path deliberately',
      'A route’s repository returns null. The API contract is 404 for absence, and success serialization must happen only for an existing booking.',
      'What should the missing-record branch do?', [
        'Send 404 and stop before the success branch.|A deliberate return or equivalent control flow prevents the later success response.'
      ], [
        'Send 404 and continue to the unconditional success send.|Sending a response does not itself return from the handler.',
        'Use a success response because the repository call completed.|Completion with null represents absence under this contract, not a found booking.'
      ]),
    s('Apply input checks before translating an application result',
      'A route receives an unvalidated id string and calls a service that requires a validated id. The service returns a booking or null; the API maps null to 404.',
      'Which responsibilities belong at this boundary?', [
        'Reject ids that violate the input contract before trusted use.|A matched string has not automatically passed validation.',
        'Translate a null result into the defined missing-record response.|The adapter maps application outcomes to transport status.'
      ], [
        'Assume the matched path automatically authenticates the caller.|Routing does not establish identity.',
        'Interpret sending JSON as proof the id was valid.|Output formatting does not validate the input.'
      ]),
    s('Define complete route success and failure behavior',
      'An HTTP lookup accepts a decimal booking id. The repository can return a booking, null, or reject. Authentication is a separate middleware responsibility.',
      'Which route behaviors are needed?', [
        'Validate the client-supplied id before trusted use.|The route parameter remains untrusted input.',
        'Translate the repository outcome into the documented HTTP representation.|Found, absent and failed lookups have different meanings.',
        'Define paths for both success and failure without double sending.|A rejected lookup and a missing record need deliberate handling.'
      ], [
        'Assume res.json authenticates the caller.|Serialization does not perform the separately assigned authentication check.',
        'Send the success representation after forwarding a repository rejection.|The failure path must not also fall through to a normal success response.'
      ])
  ])
  cases('generator-control', [
    s('Separate generator creation from body execution',
      'A generator body begins with console.log("entered") before its first yield. Code calls the generator and stores its iterator without calling next.',
      'Has entered been logged?', [
        'No; the body starts when the iterator is first resumed.|Calling a generator constructs its suspended iterator.'
      ], [
        'Yes; creating the iterator eagerly runs the body to completion.|The generator body has not yet been resumed.',
        'Yes; yield automatically schedules the first step as a microtask.|Generator suspension does not create that scheduling rule.'
      ]),
    s('Advance a generator to its next suspension point',
      'A generator yields "first", then yields "second", then returns "finished". Its first next call has already returned first with done: false.',
      'What does the second next call do?', [
        'Resume after the first yield and return second with done: false.|One next advances execution to the next yield or completion.'
      ], [
        'Restart from the beginning and return first again.|The iterator retains its suspended position.',
        'Run every remaining step and return finished immediately.|The second yield suspends execution before the final return.'
      ]),
    s('Distinguish final return from an ordinary yielded value',
      'A generator yields "item" and then returns "summary". Its consumer calls next twice.',
      'How is summary reported on the second result?', [
        'As value: "summary" with done: true.|The return completes the iterator rather than creating another yielded item.'
      ], [
        'As value: "summary" with done: false.|That flag describes a yield, not the generator’s final return.',
        'As the first result’s value retroactively.|Each next call produces its own result; completion does not rewrite a prior yield.'
      ]),
    s('Control suspended execution explicitly',
      'A generator logs "begin", yields 10, logs "resume", and yields 20. The caller creates it, then calls next exactly once.',
      'Which facts explain the body’s progress?', [
        'Creating the iterator alone executes neither body log.|Its initial state is suspended before entry.',
        'The one next runs through begin and stops at yield 10.|The later resume log waits for another step.'
      ], [
        'The first next must also print resume before returning.|The first yield suspends the body before that statement.',
        'yield transfers the remaining body to a worker thread.|Generators control suspension without creating parallel execution.'
      ]),
    s('Use iterator completion without consuming it as a yield',
      'A generator yields A and B, then returns C. A consumer uses for-of to exhaustion; a separate fresh iterator is stepped manually through completion.',
      'Which statements describe those consumers?', [
        'Creating either iterator does not eagerly execute the body.|A generator begins on resumption.',
        'Manual next calls run until each yield or completion.|The iterator retains progress between calls.',
        'The final manual result has C with done: true.|for-of stops on that completion result rather than treating C as a yielded item.'
      ], [
        'for-of includes C as its third ordinary item.|It consumes yielded values and stops at done: true.',
        'Each yield automatically executes on another core.|Generator iteration has no automatic worker-thread behavior.'
      ])
  ])
}

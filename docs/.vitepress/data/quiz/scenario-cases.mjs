import { addIntermediatePresentations } from './intermediate-presentations.mjs'
import { addRevisedFoundationPresentations } from './revised-foundation-presentations.mjs'
import { addFoundationPresentations } from './foundation-presentations.mjs'
import { addRevisedFoundationCases } from './revised-foundation-cases.mjs'
import { addIntermediateCases } from './intermediate-cases.mjs'
import { addFoundationCases } from './foundation-cases.mjs'
// Each entry is a separately authored situation and task. Shared helpers assign
// format/option IDs only; they never rotate statements to invent new scenarios.
export const scenarioCases = {}
function scenario(objective, context, prompt, yes, no) {
  const claim = value => {
    const divider = value.lastIndexOf('|')
    if (divider < 1 || divider === value.length - 1) throw new Error('Missing scenario feedback')
    return { text: value.slice(0, divider), explanation: value.slice(divider + 1) }
  }
  return { objective, context, prompt, yes: yes.map(claim), no: no.map(claim) }
}
function cases(family, values) {
  if (scenarioCases[family] || values.length !== 5) throw new Error(`Invalid scenario family: ${family}`)
  scenarioCases[family] = values.map(({ yes, no, ...value }, index) => {
    const correctCount = [1, 1, 1, 2, 3][index]
    if (yes.length !== correctCount || no.length < 2 || no.length > 3) throw new Error(`Invalid scenario choices: ${family}-${index + 1}`)
    return { ...value, kind: index < 3 ? 'single' : 'multiple', options: [
      ...yes.map((option, i) => ({ id: `t${index < 3 ? index : i}`, ...option, correct: true })),
      ...no.map((option, i) => ({ id: `f${index === 4 ? i + 1 : i}`, ...option, correct: false }))
    ] }
  })
}

cases('retry-safety', [
  scenario('Distinguish a client timeout from remote completion',
    'A booking API sends a charge request. Its three-second response deadline expires. The payment provider can commit a charge before sending its response, and the API has received neither a success nor a rejection.',
    'What charge outcome can the booking API report from this timeout alone?', [
    'The outcome is unknown: the provider may have committed the charge.|The deadline measures how long the client waited, not whether the provider committed. A committed charge with a delayed or lost response fits all the stated observations.'
  ], [
    'The charge failed because the client received no success response.|A response can fail to arrive after the provider has committed. Missing the response is not evidence that the monetary effect did not happen.',
    'The charge succeeded because the request was sent before the deadline.|Sending the request establishes neither delivery nor a successful commit. The provider might also have rejected it or never received it.',
    'The provider rolled back the charge when the client stopped waiting.|The scenario gives no remote rollback or cancellation guarantee. Ending the client’s wait cannot establish what the provider already committed.'
  ]),
  scenario('Retain business identity across duplicate-safe charge attempts',
    'A provider guarantees one charge per idempotency key and rejects a different payload under the same key. A request using key booking-17 and amount 40 times out. The client must retry the same intended charge within the provider’s key-retention window.',
    'How should this retry identify the charge?', [
    'Reuse booking-17 with the same charge payload.|The provider’s deduplication contract associates this business operation with booking-17. Keeping both key and payload unchanged lets it recognize another attempt at the same charge.'
  ], [
    'Generate a new key because the first attempt did not return.|A new key identifies another operation to this provider. If the first request committed, the new key can create a second charge.',
    'Reuse booking-17 but change the amount to mark the attempt as a retry.|The stated contract rejects payload changes under the same key. An attempt marker must not change the business charge represented by that key.',
    'Omit the key because the first request already established deduplication.|The provider identifies repeated attempts through their supplied key. Omitting it does not connect this request to booking-17.'
  ]),
  scenario('Bound duplicate-safe retry load during a dependency outage',
    'A charge operation is already protected by a stable idempotency key. The provider is returning temporary-unavailable errors. The caller has a ten-second total request budget, but a proposed loop retries immediately without an attempt limit or deadline check.',
    'What retry policy fits the caller’s budget?', [
    'Use bounded attempts with backoff and stop when the total deadline is exhausted.|Idempotency protects the monetary effect, not provider capacity or caller latency. Backoff and a total deadline bound the work this outage can create.'
  ], [
    'Keep retrying immediately until one attempt succeeds because the key makes retries free.|Deduplication does not eliminate connections, requests or server work. An unlimited loop can overload the provider and exceed the caller’s ten-second budget.',
    'Give every retry a fresh ten-second budget, without a total deadline.|Per-attempt limits alone allow total waiting time to grow across attempts. The stated caller budget applies to the whole operation.',
    'Remove backoff because identical keys serialize every client’s retry traffic.|The contract prevents duplicate charges per key; it does not promise global traffic scheduling or protection against simultaneous retries by many clients.'
  ]),
  scenario('Reconcile an uncertain charge before a deduplication window expires',
    'A charge using key order-42 times out. The provider offers an authoritative lookup of the original operation by key. That lookup returns a final successful charge for order-42. The client has not created a replacement operation.',
    'How should the client resolve this charge attempt?', [
    'Record the successful charge returned by the authoritative lookup.|The lookup resolves the earlier uncertainty for order-42. The timeout does not override the provider’s final committed result.',
    'Avoid creating a new charge merely to obtain a successful response.|The intended charge is already complete. A new key would represent a separate operation rather than repair the lost response.'
  ], [
    'Mark the booking unpaid because the original HTTP request timed out.|The provider’s final lookup now supplies evidence of success. Keeping the timeout as the charge’s final result would ignore that evidence.',
    'Issue a new-key charge and treat the old one as cancelled.|No cancellation occurred. The authoritative result says the old charge succeeded, so another operation could charge the customer twice.',
    'Leave the charge unresolved because the failed original connection cannot be replayed.|Replaying the original connection is unnecessary to use an authoritative operation-status result. The lookup already supplies the successful outcome for order-42.'
  ]),
  scenario('Apply an end-to-end retry budget with stable operation identity',
    'For one intended charge, an API retry layer may make up to two provider SDK calls per incoming request. Each SDK call may make up to three network attempts. All attempts represent that charge under a stable key. A shared outage causes temporary failures, and the product requires bounded total latency.',
    'Which controls belong in this retry design?', [
    'Account for up to six network attempts when both retry layers are enabled.|Two outer calls can each trigger three SDK attempts. Counting only one layer understates the load and waiting time during the shared outage.',
    'Propagate a total deadline and stop attempts that no longer fit it.|Separate per-attempt timeouts can accumulate. An operation-wide deadline bounds the total latency promised by the API.',
    'Preserve the same charge identity across all attempts for that operation.|The two retry layers still represent one intended charge. Changing the key at either layer can bypass the provider’s deduplication contract.'
  ], [
    'Count only the outer calls because SDK attempts do not reach the provider.|The SDK’s retries are actual network attempts. They contribute to both outage traffic and the operation’s elapsed time.',
    'Let idempotency replace deadlines and backoff throughout the retry stack.|Deduplication limits repeated business effects, not resource use or total waiting time. The shared outage still needs bounded load and latency.'
  ])
])

cases('readiness-liveness', [
  scenario('Represent inability to serve traffic without equating it with process death',
    'A Node API responds to its local health handler, but its required database is unavailable and every booking request would fail. In this deployment a failed readiness probe removes an instance from routing; a failed liveness probe restarts its process.',
    'Which probe should report that this instance cannot currently serve booking traffic?', [
    'Fail readiness while keeping liveness tied to whether the process itself needs restarting.|The required database makes this instance unready for booking traffic. Removing it from routing addresses that condition without assuming that restarting a responsive process repairs the database.'
  ], [
    'Pass readiness because the health handler returned an HTTP response.|The handler’s ability to respond does not establish that booking requests can succeed. The scenario states that their required dependency is unavailable.',
    'Fail only liveness so that the router can continue using the instance until it restarts.|Liveness controls restarts here, not routing eligibility. Leaving readiness successful can continue directing booking traffic to an instance unable to serve it.',
    'Pass both probes because the TCP listener is still open.|An open listener establishes neither usable database access nor a successful booking operation. Readiness must reflect the service’s required work.'
  ]),
  scenario('Avoid restarting all responsive replicas during one shared dependency outage',
    'Five responsive API replicas use one database, which is down for maintenance. Each replica’s liveness check currently queries that database. Failed liveness checks trigger restarts, while restarts cannot change the database’s maintenance state.',
    'How should the team prevent an avoidable restart loop?', [
    'Separate local process liveness from database-dependent readiness.|The failing database is shared by every replica and cannot be repaired by restarting them. A local liveness check can detect process failure while readiness handles their inability to serve traffic.'
  ], [
    'Restart all replicas more frequently until one repairs the database connection.|The database is deliberately unavailable, so no replica restart can end that condition. More frequent restarts add churn without addressing its cause.',
    'Remove readiness checks so that restarting replicas can still receive bookings.|That leaves traffic eligible for replicas whose required database is unavailable. Avoiding restarts does not make those replicas ready to serve.',
    'Restart a replica only when all five report the database failure, treating that agreement as proof of local process failure.|All five can agree because the shared database is down while every local process remains responsive. Agreement about that dependency does not make restarting them repair it.'
  ]),
  scenario('Design probes according to the deployment actions they trigger',
    'A service needs 45 seconds to initialize its required client. Its liveness endpoint reports failure until initialization finishes. The launcher first probes at five seconds, probes every five seconds afterward, and restarts after three consecutive failures. Readiness can exclude an instance from traffic. No startup allowance is configured.',
    'What probe design allows initialization without routing traffic prematurely?', [
    'Allow the startup interval before enforcing normal liveness failures, and keep readiness false until initialization completes.|The current restart window is shorter than the stated initialization time. Startup allowance prevents premature restarts, while readiness separately keeps requests away from the uninitialized client.'
  ], [
    'Report readiness immediately and let the first booking requests finish initialization.|The client is explicitly required and not initialized yet. Passing readiness would send requests to an instance whose dependency is not usable.',
    'Increase only the readiness startup allowance while leaving the liveness restart window at 15 seconds.|Readiness changes routing, not the supervisor’s liveness restart decision. The unchanged liveness policy would still interrupt the stated 45-second initialization.',
    'Increase the booking request timeout while leaving both probe policies unchanged.|Request timeouts do not change the launcher’s restart window. The process would still be restarted before initialization finishes.'
  ]),
  scenario('Separate readiness and liveness actions during a shared outage',
    'An API’s database is temporarily unreachable, but its event loop and local health handler respond normally. The router excludes failed-readiness instances. A supervisor restarts failed-liveness instances, and restarting an API cannot restore this shared database.',
    'Which probe decisions fit these conditions?', [
    'Report unready for database-dependent API requests.|Those requests cannot meet their contract while the required database is unreachable. The router can stop assigning new traffic to this instance.',
    'Avoid treating this database outage alone as proof that the responsive process needs restarting.|The stated restart action cannot repair the shared dependency. Liveness should still be able to detect a separate local process failure.'
  ], [
    'Keep readiness successful because the process is alive.|Being responsive locally is weaker than being able to serve the database-dependent API contract.',
    'Fail liveness on every database timeout to force a new connection loop.|The supervisor would repeatedly restart healthy replicas while the same database remains unavailable. That churn does not restore the shared dependency.',
    'Treat repeated database probe failures as conclusive evidence that the local event loop is stuck.|Repeated failures can have the same shared dependency cause. The scenario separately establishes that the local event loop and handler remain responsive.'
  ]),
  scenario('Make readiness reflect a bounded graceful-drain lifecycle',
    'An instance receives a deployment shutdown signal while requests are active. Here the router stops assigning new traffic after readiness fails, and the supervisor allows 30 seconds for shutdown. The process can still complete existing requests during that interval.',
    'Which actions support the stated drain policy?', [
    'Fail readiness to remove this draining instance from new routing decisions.|The instance is leaving service. Using the router’s readiness contract prevents it from continuing to attract new work during the drain.',
    'Keep the process available to finish existing requests within the shutdown allowance.|Removing new traffic does not itself finish active requests. The running process is still needed to complete them.',
    'Bound the drain and resource cleanup by the shutdown deadline.|The supervisor’s allowance is finite. A bounded drain lets the application close deliberately rather than rely on an indefinite wait.'
  ], [
    'Pass readiness until all active requests finish, even if new requests keep arriving.|The router would keep selecting this instance. New arrivals can extend the drain and prevent it from reaching zero active work.',
    'Fail liveness to restart the process as the first draining action.|An immediate restart can interrupt the requests the policy intends to finish. Readiness withdrawal and bounded shutdown serve that purpose instead.'
  ])
])

cases('circuit-breaker', [
  scenario('Fail fast on an unhealthy dependency while a circuit is open',
    'A shipping dependency has repeatedly timed out. A configured breaker is open for the next 20 seconds and disallows normal downstream calls. No fallback is configured. The API must handle a new request that requires a live shipping quote.',
    'What should the API expect from a normal protected call during this open interval?', [
    'A local fast failure without another normal shipping request.|The open breaker’s stated policy blocks normal downstream calls. No fallback is configured, so it limits waiting and load rather than manufacturing a live quote.'
  ], [
    'A new downstream request that waits for the full shipping timeout.|That would continue the normal call path the open policy explicitly blocks. Failing fast is what limits repeated timeout waits during this interval.',
    'An automatically cached quote even though no fallback was configured.|The stated breaker policy controls whether calls are sent. It does not provide an unstated cache or response-generation contract.',
    'One full-timeout normal call before the open policy starts rejecting further requests.|The breaker is already open for the stated interval. A threshold-crossing call may belong to an earlier closed state, but it is not the normal-call behavior of this open state.'
  ]),
  scenario('Use controlled recovery probes instead of permanent rejection or a traffic surge',
    'A breaker has blocked pricing calls during an outage. Its cooldown has ended. The configured half-open policy permits two trial calls, and their outcomes determine whether normal traffic can resume.',
    'How should the client use the half-open period?', [
    'Limit trial traffic and decide recovery from the trial outcomes.|The two-call allowance provides controlled evidence of recovery. It avoids releasing all waiting callers to a dependency that may still be unhealthy.'
  ], [
    'Release every queued caller immediately because cooldown proves recovery.|Elapsed time alone does not establish dependency health. The half-open trials exist to test whether calls are succeeding again.',
    'Reject all calls permanently because an earlier outage opened the breaker.|That would prevent the configured recovery policy from ever collecting evidence. Controlled trial calls are needed to determine whether normal service can resume.',
    'Ignore failed trial results as long as one new request was allowed through.|Allowing a trial is not evidence that it succeeded. Recovery depends on its observed outcome under the stated policy.'
  ]),
  scenario('Keep a fallback within the application’s response contract',
    'A tax service is behind an open breaker. Checkout requires a current tax calculation and forbids using stale estimates to finalize an order. The API has a cached estimate but no permitted alternative calculation.',
    'Which fallback respects the checkout contract?', [
    'Return an explicit unavailable outcome instead of finalizing with the cached estimate.|The cache does not meet the stated current-calculation requirement. A fast failure preserves the contract rather than silently accepting an invalid tax result.'
  ], [
    'Finalize the order with cached tax because a successful HTTP response is always the best fallback.|HTTP success cannot make a forbidden stale estimate valid. This would violate the checkout rule the fallback must preserve.',
    'Return zero tax and reconcile later without telling the caller.|The contract supplies no permission for zero tax or delayed reconciliation. A breaker does not authorize changing those business rules.',
    'Label the cached value current because it was read after the breaker opened.|Reading an old cache entry now does not update its underlying calculation. The required freshness is still missing.'
  ]),
  scenario('Combine dependency isolation with an explicit caller outcome',
    'A quote provider is failing. The breaker is open, and the current operation has no contract-approved fallback. The API documents a temporary-unavailable response for this condition.',
    'Which behaviors should the protected quote operation have?', [
    'Stop sending its normal quote calls while the breaker is open.|Continuing those calls would defeat the configured isolation and add load to the failing provider.',
    'Return the documented temporary-unavailable result to the caller.|Failing fast limits waiting, but it does not guarantee success. The documented failure path represents the missing required quote honestly.'
  ], [
    'Keep the incoming request pending until the provider eventually recovers, without a deadline.|That reintroduces unbounded caller waiting even though the breaker blocks useful downstream work. The scenario already provides a deliberate failure response.',
    'Report a successful quote without a value to hide the outage.|A success response with no required quote does not satisfy the operation’s contract. The breaker does not create missing business data.',
    'Treat the open state as evidence that the provider has already been repaired.|Opening the circuit records or responds to failure. Recovery still needs evidence from the configured recovery policy.'
  ]),
  scenario('Retain deadlines and retry bounds around breaker-protected calls',
    'A recommendation dependency is healthy enough for the breaker to be closed. The caller has a 500 ms total budget. An in-flight dependency call may stall, and the client may retry transient failures before the breaker’s failure threshold is reached.',
    'Which protections are still needed while the breaker is closed?', [
    'Apply a deadline to each allowed call within the total request budget.|A closed breaker permits calls; it does not make a stalled in-flight call finish. Time limits still bound waiting.',
    'Bound retry attempts and account for their combined elapsed time.|Retries can occur before enough failures open the circuit. Their total load and latency must still fit the 500 ms budget.',
    'Continue observing call outcomes so the breaker can detect a developing failure.|The dependency can deteriorate after the circuit closes. New outcomes provide the evidence needed to change its state.'
  ], [
    'Remove timeouts because the breaker will automatically end any individual stalled call.|The scenario gives no per-call cancellation guarantee from the breaker. Failure thresholds and call deadlines solve different problems.',
    'Retry without limits until the breaker opens, even after the caller’s deadline.|The threshold does not replace the operation’s latency budget. Unlimited retries can consume resources and outlive the caller’s allowed wait.'
  ])
])

cases('ci-pipeline', [
  scenario('Propagate a failed required check to the job result',
    'A CI runner treats a command as successful when it exits zero. A wrapper runs required tests, observes their nonzero status, prints FAILED, and then exits zero. Deployment is gated only on that job’s reported result.',
    'What change makes this gate reflect the test failure?', [
    'Make the wrapper exit nonzero when the required tests fail.|The gate consumes the job result derived from the wrapper’s exit status. Printing FAILED while returning zero currently reports success to that gate.'
  ], [
    'Write FAILED to stderr while keeping the zero exit status.|The runner’s stated success rule uses the command’s exit status. Stderr text alone does not make this job fail under that contract.',
    'Run successful cleanup after the tests and return only the cleanup command’s status.|That can still replace the required test failure with zero. Cleanup must not hide the status the deployment gate needs.',
    'Gate deployment on the successful build alone and leave required test failures informational.|The stated gate must reflect the required tests. Switching to a narrower check would remove the requirement instead of propagating its failure.'
  ]),
  scenario('Promote the artifact that was actually validated',
    'CI builds artifact digest A, runs its required checks successfully, and stores A. The deployment job rebuilds from a mutable branch and gets digest B. No required checks have run against B.',
    'Which artifact should the deployment job promote using the existing evidence?', [
    'Promote stored artifact A, or run the required validation on B before promoting B.|The passing checks describe A. Rebuilding different contents produces B, to which that evidence does not automatically apply.'
  ], [
    'Promote B because both builds used the same branch name.|A mutable branch can identify different contents over time. The different digests already show that these artifacts are not identical.',
    'Promote B after checking only that its source commit matches A, without validating B’s differing contents.|A source commit is only part of the build input and evidence. The different digest identifies B as a different artifact from the one actually checked.',
    'Treat B’s successful build as equivalent to all checks that passed for A.|Building and behavioral validation cover different failures. B’s successful build does not reproduce the missing evidence.'
  ]),
  scenario('Scope deployment credentials to a trusted promotion boundary',
    'Pull requests can contain untrusted code. Their test jobs do not deploy. A separate protected job promotes approved artifacts and needs a production deployment token. The CI system can restrict the token to that protected job.',
    'Where should this pipeline expose the production deployment token?', [
    'Only to the protected promotion job that needs to deploy.|Untrusted test code has no deployment responsibility. Keeping the token outside those jobs avoids granting their code unnecessary production authority.'
  ], [
    'To every pull-request test job so that all jobs use identical environments.|Those jobs execute untrusted code and do not deploy. Environment similarity does not justify giving them production deployment authority.',
    'To pull-request jobs as long as the token is masked in their logs.|Masking output does not prevent executing code from reading or using a supplied credential. The unnecessary authority would still be present.',
    'Inside the tested artifact so any later job can retrieve it.|Embedding the token would distribute production authority with the artifact. The stated CI mechanism can instead supply it only at the protected boundary.'
  ]),
  scenario('Gate promotion using both required validation and artifact identity',
    'An immutable artifact C has passed its build, but its required integration job failed. A deployment job can consume either C or a later untested rebuild. Policy requires a passing integration check for the exact artifact being deployed.',
    'Which decisions follow this promotion policy?', [
    'Block promotion of C while its required integration check is failing.|A build alone does not satisfy the explicitly required integration evidence for C.',
    'Require matching validation evidence for whichever artifact is eventually promoted.|An untested rebuild is a different candidate, not an automatic escape from C’s failed check. The policy follows artifact identity.'
  ], [
    'Promote C because compilation already passed.|The stated gate also requires integration success. Compilation cannot substitute for the failed required stage.',
    'Rebuild and deploy without integration validation to avoid reusing the failed artifact.|The replacement artifact still needs its own required evidence. Changing the candidate does not remove the policy.',
    'Run integration on the latest branch but promote C regardless of which artifact that job actually checked.|A passing result for different contents does not satisfy the exact-artifact policy for C. The checked and promoted identities must agree.'
  ]),
  scenario('Keep failure propagation, tested artifact identity and deployment authority aligned',
    'A release has separate test, artifact-storage and protected deployment jobs. Test wrappers control their exit statuses. Stored artifacts have immutable digests, and only the deployment job needs production credentials.',
    'Which pipeline controls preserve the evidence and authority needed for promotion?', [
    'Propagate required test failures through nonzero job results.|A false zero exit would let a downstream gate promote an artifact whose required check actually failed.',
    'Promote the exact stored digest associated with the successful required checks.|The digest connects deployment contents to the evidence rather than relying on a mutable rebuild or branch name.',
    'Supply production credentials only at the protected deployment step.|Earlier test and storage jobs do not need deployment authority. Scoping the credential reduces exposure while preserving the necessary promotion capability.'
  ], [
    'Assign the latest passing result to every artifact produced from the same branch.|A branch can change between builds. Passing evidence for one digest does not validate all later contents under that branch name.',
    'Rely on log masking instead of restricting which jobs receive the deployment token.|Log masking does not prevent a job’s code from using the token. Access to the credential itself must fit the job’s responsibility.'
  ])
])

cases('documentation-api', [
  scenario('Describe the concrete request and success-response contract',
    'A booking endpoint accepts a required customerId string and an integer seats from 1 to 6. Success returns a generated bookingId. Its published API document currently lists only POST /bookings and a success status.',
    'Which documentation update fully specifies the required inputs and successful response?', [
    'Document the required input fields, their constraints and the bookingId response schema.|The path and status do not tell clients how to supply customerId or valid seats, or where to find the generated booking identifier.'
  ], [
    'Describe customerId and seats as optional strings because both can appear in JSON.|That contradicts the required string customerId and required constrained integer seats. JSON syntax does not supply or override their endpoint-specific contract.',
    'Add one request example without saying which fields are required or which seat counts are valid.|A single example cannot establish all required fields and allowed values. Clients need the schema and constraints represented by this endpoint’s contract.',
    'Document seats as an integer without its range and omit bookingId because the server generates it.|That leaves valid seat counts unspecified and clients unable to locate the generated identifier in the response. Both are part of the stated public contract.'
  ]),
  scenario('Document expected failures that require different client actions',
    'A client creates bookings through an API. Invalid input returns 400 with field errors; a sold-out session returns 409 with a conflict code. The client must highlight the returned invalid fields and use the conflict code to choose its next action. The document currently describes only 201 success.',
    'What failure documentation lets the client choose an appropriate response?', [
    'Describe the 400 and 409 conditions and their error payload schemas.|The client needs to distinguish correcting fields from handling a sold-out session. Statuses, conditions and payload fields jointly support those actions.'
  ], [
    'Keep both failure statuses but reuse the successful bookingId body schema for them.|The actual failure bodies contain field errors or a conflict code, not the success payload. Reusing the success schema would misdescribe what the client receives.',
    'Document both failure bodies as an unspecified error string while omitting field errors and the conflict code.|That would hide the structured information this client is expected to use. The actual field-error and conflict-code payloads need their own documented schemas.',
    'List the two status numbers without explaining conditions or body fields.|Numbers alone do not describe the field-error or conflict-code payloads needed by this client. The contract still lacks actionable response details.'
  ]),
  scenario('Detect drift between a published specification and actual responses',
    'A document promises bookingId in a successful response. A service change now returns id instead. The generated client still expects bookingId. The service builds successfully, and client generation from the unchanged document also succeeds.',
    'What check would expose this contract drift?', [
    'Compare a real or controlled service response with the published response schema.|Both successful build steps can coexist with disagreement. Checking the actual response against the promised bookingId field directly exercises the mismatched boundary.'
  ], [
    'Regenerate the client from the same unchanged document and treat success as proof of agreement.|Generation follows the supplied document, so it can reproduce the old expectation without ever inspecting the service’s changed response.',
    'Rely on compilation of the service alone to verify the published field name.|The service can compile while returning id. Compilation does not compare that behavior with an external document promising bookingId.',
    'Run only a client test whose canned mock response still contains bookingId.|That mock repeats the document’s assumption. Without comparing the real or controlled service boundary, it cannot reveal that the implementation now returns id.'
  ]),
  scenario('Document a new validation rule and its client-visible failure',
    'The booking API now requires seats to be between 1 and 6. A client generated from the document’s machine-readable schemas sends 8 and receives 400 with a field-error body. Those schemas contain neither this range nor the failure response.',
    'Which documentation updates describe this behavior?', [
    'Add the allowed seats range to the request schema.|The client currently lacks the constraint that explains why 8 is rejected. Publishing it makes the expected input explicit.',
    'Describe the 400 validation response and its field-error body.|Clients also need the failure contract to present or repair invalid input when the server rejects a request.'
  ], [
    'Keep the old unconstrained request schema because one existing example uses seats = 2.|A valid example does not state the full allowed range. Clients could still construct inputs such as 8 from the outdated schema.',
    'Replace the 400 documentation with the success payload so every response has one shape.|That would contradict the observed field-error response and leave failure handling undocumented.',
    'Change only surrounding prose while leaving the machine-readable range and error schemas unchanged.|Clients consuming those schemas would still miss the range and failure shape. The documented constraints and response definition must represent the new behavior.'
  ]),
  scenario('Keep an API contract usable and verified as behavior evolves',
    'A booking API exposes versioned request schemas, success bodies and expected errors. Multiple client teams generate code from its document. The implementation and the document can be changed independently unless CI checks their agreement.',
    'Which practices keep this contract useful to the client teams?', [
    'Describe the actual request constraints and success-response fields.|Client generation and request construction depend on those concrete schemas rather than endpoint names alone.',
    'Include expected error conditions and their response bodies.|Generated clients and application callers need deliberate failure handling, not just successful payload definitions.',
    'Check controlled implementation responses against the document when either changes.|Independent edits can create drift even when service compilation and client generation each succeed. Boundary checks supply evidence of their agreement.'
  ], [
    'Assume publishing the document automatically installs request validation in the service.|A document alone does not execute validation. Runtime enforcement requires an explicit implementation or integration.',
    'Treat successful client generation as proof that the deployed service matches every schema.|Generation reads the document, not the running service’s behavior. It cannot establish that the other side still follows the contract.'
  ])
])

cases('sql-nosql', [
  scenario('Compare storage candidates against the actual workload and invariants',
    'A booking system has evolving optional customer fields, frequent reports joining customers to bookings, and seat-allocation rules that must remain consistent under concurrent writes. The team is comparing relational and document databases; no candidate has yet been evaluated against these operations.',
    'What should determine the storage evaluation?', [
    'Test the reporting access patterns and required write guarantees against each candidate.|Optional fields alone do not describe the workload. The joins and concurrent seat-allocation invariant are concrete operations and guarantees that either candidate must support acceptably.'
  ], [
    'Choose document storage from the optional fields alone, without checking reporting or write guarantees.|Flexible record shape does not establish that the reports or concurrent allocation rules work well. Those stated requirements would remain unevaluated.',
    'Choose relational storage from the reports alone, without checking the write configuration or schema-change workflow.|Reports matter, but the stated consistency and evolution requirements also need evidence. The relational label alone does not establish their implementation.',
    'Decide from a benchmark of single-record inserts that excludes reports and concurrent allocation.|That benchmark omits two operations central to this workload. Its result cannot establish fitness for the required reporting and consistency behavior.'
  ]),
  scenario('Account for consistency work introduced by denormalized documents',
    'A document design copies a customer’s display name into every booking. Customers can change that name, and reports are required to show the current name rather than a historical snapshot. The database does not automatically update those copied fields.',
    'What consequence should the team account for in this design?', [
    'Define how copied names are updated or resolved so reports meet the current-name requirement.|The duplicated values can become stale after a customer update. Document storage has not removed the need to keep those copies consistent with the report’s contract.'
  ], [
    'Update only the customer document because the booking copies are guaranteed to change with it.|The scenario explicitly gives no automatic propagation. Independent stored copies do not track the customer document’s field by reference.',
    'Treat every stored booking name as current because it was correct when inserted.|That would satisfy a historical-snapshot contract, which is not the stated requirement. A later name change can make the copied value obsolete for these reports.',
    'Store customerId beside the copied name but leave all update and report-read paths unchanged.|The identifier can support a lookup, but does not perform it. Without a changed read or write path, reports still use the stale stored copies.'
  ]),
  scenario('Verify the scope of a database’s transaction guarantee',
    'A candidate database documents atomic transactions only within one partition. A transfer updates two accounts in different partitions. The client can fail between requests, even when it awaits the updates sequentially in one Node process.',
    'What atomicity conclusion follows for this transfer?', [
    'The documented single-partition guarantee does not make this cross-partition transfer atomic.|Both required writes must share an appropriate atomic boundary. These accounts lie outside the stated transaction scope, and sequential client requests can still leave a partial transfer.'
  ], [
    'Using an SDK method named transaction proves the two partitions share one atomic commit.|A method name cannot expand the documented scope. The stated guarantee covers one partition, while this transfer spans two.',
    'Awaiting the debit before the credit makes the two commits succeed or fail together.|Sequential waiting orders requests but does not roll back an already committed debit if the later credit or client fails.',
    'One Node process provides the missing atomicity because it issues both requests.|The client process is not the database’s commit boundary. It can fail between requests, leaving one committed update without the other.'
  ]),
  scenario('Evaluate data boundaries using both reads and updates',
    'A proposed order document embeds line items and duplicates product descriptions. Checkout reads the whole order, but a product-description change must appear in all current-order reports. The database provides no automatic synchronization of duplicated descriptions.',
    'Which aspects of this data boundary need evaluation?', [
    'Measure whether whole-order reads benefit from embedding the line items.|The stated checkout operation consumes the whole order. That is a concrete read pattern to evaluate rather than assuming either normalized or embedded data is always faster.',
    'Define how duplicated descriptions satisfy the current-report requirement after product changes.|Embedding or copying does not remove update propagation. The reports require current descriptions, so the design needs a way to resolve or refresh copies.'
  ], [
    'Evaluate only checkout read latency because copied descriptions remain linked to the product automatically.|The scenario explicitly provides no such linkage. A fast read can still return descriptions that violate the reporting requirement.',
    'Add productId beside each embedded description but leave description writes and report reads unchanged.|A reference identifier does not itself refresh a copied field. The design still needs a read or update path that obtains the current description.',
    'Treat old descriptions as acceptable historical snapshots without changing the report contract.|Historical snapshots are a possible design, but the stated contract requires current descriptions. That assumption would silently change the requirement.'
  ]),
  scenario('Choose storage using workload evidence and concrete guarantees',
    'A team compares two storage products for evolving booking records. Both claim transaction support. The application needs relationship-heavy reports, controlled field evolution and atomic allocation across the records touched by one booking.',
    'What evidence should the comparison include?', [
    'Representative reporting queries and their resource costs.|The relationship-heavy reports are a stated access pattern. Generic product labels or isolated insert timings do not establish their performance.',
    'The update and field-evolution workflow for the chosen record boundaries.|Changing record shape and maintaining related data are application operations. Their cost and consistency work depend on the selected boundaries.',
    'The actual scope and configuration of transactions used by seat allocation.|Both products saying transactions does not establish that their guarantee covers every record this booking operation must update together.'
  ], [
    'Treat both transaction claims as equivalent without checking their scopes.|The same feature label can describe different boundaries. Allocation needs evidence that its particular multi-record invariant is covered.',
    'Select from one single-record insert benchmark and extrapolate to every required operation.|That measurement excludes the reports, evolution workflow and atomic allocation behavior that distinguish this workload.'
  ])
])

cases('microservice-cost', [
  scenario('Evaluate a service boundary using a concrete deployment-autonomy benefit',
    'Two teams share one deployable application. The reporting team releases weekly, while the booking team needs daily changes and independent rollback. They are considering a reporting service with a documented API between the teams.',
    'What benefit could justify evaluating this service boundary?', [
    'Independent deployment and rollback of reporting and booking changes.|Separate deployable units can address the stated release-coupling problem if their API remains compatible. The benefit is operational autonomy, not merely having more processes.'
  ], [
    'The new boundary would guarantee that existing clients need no compatibility planning.|Independent releases make the contract important: either side may run a different version. The documented API still needs compatible evolution.',
    'Moving reporting behind a network call would by itself guarantee lower booking latency.|The split can change contention, but it also adds network and serialization costs. No latency measurements in the scenario establish an automatic improvement.'
  ]),
  scenario('Account for partial failure at a new remote boundary',
    'A booking operation used to call a local inventory function. After a split it calls an inventory service over the network. Inventory may reserve seats successfully while its response to booking is lost.',
    'What new failure handling must this booking path address?', [
    'Treat the timeout as an uncertain remote outcome and reconcile or retry under a duplicate-safe contract.|The inventory effect and the response now cross a network boundary. A lost response can coexist with a completed reservation, unlike assuming the operation simply did nothing.'
  ], [
    'Treat every timeout as proof that inventory reserved no seats.|The scenario explicitly permits successful reservation before response loss. A timeout alone cannot resolve that remote state.',
    'Repeat the reservation as a fresh operation whenever a response is missing.|If the first reservation succeeded, a fresh operation can reserve twice. The split needs an explicit identity and recovery contract.',
    'Rely on a synchronous HTTP client to make the reservation and response one atomic action.|Waiting synchronously does not combine remote commit and network delivery into one indivisible operation. The response can still be lost after the effect.'
  ]),
  scenario('Include the operational cost of additional deployable services',
    'A three-person team proposes splitting one application into six services. It currently has one deployment pipeline, one on-call rotation and limited experience investigating failures across processes. The split has not yet been tied to a measured scaling problem.',
    'What should be evaluated before committing to all six services?', [
    'Whether the team can operate the additional deployment, monitoring and incident boundaries for a concrete benefit.|Six independent services add operational responsibilities. The stated limited capacity must be weighed against an identified autonomy or scaling benefit.'
  ], [
    'Count the smaller repositories as sufficient evidence that operational work will decrease.|Repository size does not remove deployment, health, compatibility or incident responsibilities. The proposed six operational boundaries still need owners.',
    'Assume the existing one-service dashboard will reveal every cross-service failure without added correlation.|Independent processes introduce separate events and boundaries. The team needs a way to connect evidence when a request crosses them.',
    'Postpone ownership and deployment planning until after all six services are running.|Those are costs of the decision, not optional follow-up details. Deferring them prevents the team from assessing whether it can operate the proposed split.'
  ]),
  scenario('Preserve independent releases through a compatible inter-service contract',
    'Orders and fulfillment are separately deployed. A proposed fulfillment change renames a required response field. The orders team wants to keep releasing on its own schedule, and old orders instances may remain active during rollout.',
    'Which release decisions preserve that independence?', [
    'Evolve the fulfillment contract so active orders versions can still interpret responses during migration.|Separate deployment only works when one side does not require the other to change simultaneously. Compatibility must cover the old instances still serving requests.',
    'Check the inter-service behavior using the consumer versions that can overlap in deployment.|The overlap is the concrete risk. Verifying only the newest pair would miss whether existing orders instances can handle the changed response.'
  ], [
    'Require every future orders and fulfillment change to ship in one inseparable release.|That can coordinate a breaking change, but it gives up the stated goal of independent releases rather than preserving it.',
    'Assume different processes make the renamed response field compatible automatically.|A process boundary does not translate response fields. Existing consumers can still fail when their required field disappears.',
    'Check only that the new fulfillment process starts successfully.|Startup does not establish that old orders instances can consume its responses. The contract boundary remains untested.'
  ]),
  scenario('Evaluate a split against autonomy, distributed failures and operating capacity',
    'A growing application has candidate booking and reporting services. Separate teams want independent releases. The proposed API introduces network calls, and each team would own deployment and incident response for its service.',
    'What should the decision evaluate?', [
    'Whether the boundary gives the teams useful deployment autonomy.|Independent ownership and releases are a concrete potential benefit, provided the shared contract can evolve compatibly.',
    'How timeouts, retries and incompatible API changes are handled across the boundary.|The local interaction becomes a distributed one. Response loss and version overlap require explicit behavior.',
    'Whether the teams can maintain the additional deployment and diagnostic responsibilities.|The proposed ownership creates operational work. The benefits must justify that work rather than assuming process separation is free.'
  ], [
    'Use separate process count as proof that the business responsibilities are well separated.|A process layout does not establish a coherent domain boundary. Responsibilities and their interactions still need evaluation.',
    'Ignore network and serialization costs because the new API is internal.|An internal call still crosses the described network boundary. Its latency and failures affect the operation just as other remote calls do.'
  ])
])

cases('load-balancing', [
  scenario('Keep durable shared state independent of one replica’s heap',
    'Three API replicas run on separate hosts without shared local filesystems. The balancer may choose a different healthy replica per request. A cart is stored only in A’s JavaScript Map, and its next request reaches B. The cart must also survive replacement of A.',
    'What state design lets B retrieve the same durable cart?', [
    'Store the cart in shared durable storage that each authorized replica can access.|B does not share A’s JavaScript heap. A common durable store makes the cart available despite the load balancer selecting a different process.'
  ], [
    'Move the cart to A’s local disk and have B read the same path on its own host.|The hosts explicitly have no shared local filesystem. Matching paths do not make A’s stored file available to B or survive replacing the only host that holds it.',
    'Use affinity as the only durability mechanism and assume the cart survives losing A.|Affinity can prefer an existing target but does not preserve that target’s only in-memory copy when the process is replaced.',
    'Give A’s process-local module cache a longer retention period and rely on it for B’s request.|Keeping data longer in A does not give B access to A’s heap or make it survive losing A. Retention and shared durability are different properties.'
  ]),
  scenario('Use readiness rather than listener availability for traffic eligibility',
    'A load balancer probes only the API port. Replica B still accepts TCP connections but cannot use its required database client, so booking requests on B fail. The balancer can instead consume an application readiness endpoint.',
    'What eligibility policy can exclude B until it can serve booking requests?', [
    'Base eligibility on readiness that reflects whether B can serve the required booking operation.|A listening port does not reveal the unusable database client. An appropriate readiness result lets the balancer exclude B while the other usable replicas serve traffic.'
  ], [
    'Keep the TCP-only probe and reduce B to a lower but nonzero routing weight.|That still leaves B eligible and sends it some booking traffic. It does not exclude the target while its required database client is unusable.',
    'Retry every failed booking on B itself without changing target eligibility.|Keeping B eligible does not restore its database client. Repeatedly choosing the same broken target fails to use the healthy replicas.',
    'Treat the balancer’s ability to open TCP as a complete substitute for application health.|Opening the connection checks a narrower boundary than the booking contract. The required client can fail after that connection succeeds.'
  ]),
  scenario('Understand the limits of affinity for process-local sessions',
    'A deployment uses session affinity to route one browser to replica A, which keeps login-session data only in memory. A is then removed. The balancer can route the browser to B, but there is no shared session store or session transfer.',
    'What can the deployment rely on for this session after losing A?', [
    'Affinity alone cannot make A’s in-memory session available on B.|Affinity controls target selection while the target exists. It does not copy session data or make that process’s heap durable after the target is removed.'
  ], [
    'B can recover the session from the affinity cookie because that cookie necessarily contains A’s full session data.|The scenario gives routing affinity, not a self-contained session-token contract. A routing identifier does not establish that the server-side session is stored in the cookie.',
    'The balancer will transfer A’s JavaScript session Map before routing to B.|No state-transfer mechanism is configured. A routing decision cannot be treated as evidence that B received another process’s heap.',
    'Keeping the browser’s old target preference guarantees A remains available to serve it.|The scenario explicitly removes A. An affinity preference cannot keep a removed process alive or reconstruct its data.'
  ]),
  scenario('Combine shared request state with routing away from unusable replicas',
    'An API serves carts through three replicas with separate local filesystems. The balancer can change targets between requests, and a replica may be unready while required dependencies reconnect. Carts must remain available when a single replica is replaced.',
    'Which design choices address these conditions?', [
    'Keep durable cart state in a store accessible to the serving replicas.|A later request or replacement instance cannot depend on the heap of a previous target. The cart’s lifetime exceeds one process’s routing assignment.',
    'Exclude unready replicas from new routing decisions.|An instance reconnecting to required dependencies cannot necessarily serve the cart contract yet. Readiness prevents assigning it new requests too early.'
  ], [
    'Keep carts on each replica’s local disk and treat matching file paths as a shared store.|The scenario gives separate local filesystems. Those independent copies do not automatically provide the same cart to a different or replacement target.',
    'Treat every open listening port as proof that required dependencies have reconnected.|The listener and its dependencies are separate states. A replica can accept connections before it can serve useful cart traffic.',
    'Rely on affinity alone to make carts durable when their target process is removed.|Affinity does not preserve the sole in-memory copy after that process disappears. Durability requires a state mechanism beyond routing preference.'
  ]),
  scenario('Coordinate replica routing, session policy and a shared dependency limit',
    'An HTTP service has three independently running replicas and one shared database. The balancer distributes requests and can use readiness. Sessions currently live in local memory, and adding replicas will not increase the database’s fixed capacity.',
    'Which design concerns still need explicit treatment?', [
    'Make shared durable business state accessible across target changes.|Each replica has its own heap. Routing distribution does not provide a common durable state store.',
    'Choose a session policy that accounts for target changes and target loss.|Local sessions need deliberate affinity, shared storage or another suitable mechanism; affinity by itself does not recover state from a lost process.',
    'Plan aggregate database load as replica count grows.|The replicas still contend for the same fixed-capacity database. More API targets do not remove that shared bottleneck.'
  ], [
    'Assume the balancer copies all session objects to every healthy target.|No state-copy mechanism is provided. Request distribution is not heap replication.',
    'Size each replica’s database traffic as though the other replicas did not exist.|The shared database sees their combined demand. Ignoring the other callers can overload the same fixed capacity.'
  ])
])

cases('scaling-limits', [
  scenario('Locate a shared bottleneck before scaling idle API replicas',
    'Doubling API replicas leaves completed throughput unchanged. API CPU stays low, while the shared database runs at its stated capacity and database wait time rises. The workload and database resources are unchanged.',
    'Where should the team investigate before adding more API replicas?', [
    'The saturated database and the demand the APIs place on it.|Low API CPU is consistent with waiting on this dependency. The unchanged throughput and rising database wait point to a shared limit that extra callers do not remove.'
  ], [
    'Only API CPU, because low utilization proves the database is not limiting requests.|A request waiting on the database need not consume much API CPU. The stated saturation and wait measurements directly contradict ruling the database out.',
    'Only the number of API replicas, expecting another doubling to force throughput to double.|The last doubling did not change database capacity. More replicas alone do not address the observed shared constraint.',
    'Only the load balancer’s target count, without inspecting database waits.|The observed wait time is at the saturated shared database. Target count alone does not explain or remove that measured limit.'
  ]),
  scenario('Bound offered concurrency to protect a saturated shared resource',
    'Twenty API replicas each permit 100 concurrent database operations. The database sustains 200 operations efficiently; beyond that, queues and timeouts rise sharply. Requests continue arriving faster than the database can complete them.',
    'Which application policy addresses this overload?', [
    'Bound aggregate database concurrency and use explicit queueing or admission limits.|The replicas can offer up to 2,000 concurrent operations against a much lower efficient capacity. A useful limit must account for their combined demand, not just one replica.'
  ], [
    'Give every replica its own 200-operation allowance and assume the database sees only 200.|Separate per-replica allowances add together at the shared database. Twenty such allowances can offer 4,000 concurrent operations.',
    'Remove acquisition timeouts and allow the waiting request queue to grow indefinitely.|That does not increase completion capacity. It retains more waiting work and can turn overload into unbounded resource consumption.',
    'Add more API replicas without changing their concurrency allowances or the database.|The database is already the stated limit. More callers at the same allowance increase offered load rather than expand its efficient capacity.'
  ]),
  scenario('Select an optimization from a representative measured workload',
    'Under a representative load, profiling shows most request time is spent waiting for one expensive database query. The API’s CPU-heavy formatter accounts for 2% of elapsed time. The team has capacity for one optimization experiment.',
    'Which experiment targets the observed limit most directly?', [
    'Investigate the query’s execution plan and measure a query or index change under the same workload.|The dominant measured cost is the database query. An execution-plan-based experiment targets that path and can be evaluated against the current workload.'
  ], [
    'Rewrite only the formatter and assume eliminating its entire 2% removes the database wait.|Even removing that measured formatting cost leaves the dominant query unchanged. It does not explain how the bottleneck would be relieved.',
    'Add API replicas as the sole experiment even though database capacity and query cost remain fixed.|The measured delay is at the shared database. More API processes alone do not reduce that query’s work or add database capacity.',
    'Replace the representative benchmark with a cache-hit-only test and use it to claim this query improved.|A test that skips the expensive query does not measure a change to that query. It answers a different workload question.'
  ]),
  scenario('Interpret throughput and waiting time after unsuccessful horizontal scaling',
    'An experiment increases API replicas from four to eight. Accepted requests rise, but completed requests per second stay constant, database queueing doubles, and API CPU remains low. No database capacity or query changes were made.',
    'How should the team interpret this scaling result and choose its next action?', [
    'More API replicas alone have not increased completed throughput in this experiment.|The measured completion rate stayed constant. A higher process count is not evidence that more useful work finished.',
    'Investigate and bound demand on the shared database before adding more callers.|Rising queueing with unchanged capacity suggests additional waiting work rather than a relieved bottleneck. More callers can amplify that pressure.'
  ], [
    'Report improved completed throughput from the higher accepted-request rate alone.|Accepted requests can remain in the growing queue. Their increased rate does not override the measured unchanged completion rate.',
    'Low API CPU rules out the database as a limiting resource.|Waiting on a busy dependency can leave API CPU idle. The increased database queue is directly relevant evidence.',
    'Removing request deadlines will make the database finish more work per second by itself.|Longer waiting does not add database execution capacity. It may retain more queued work without increasing completions.'
  ]),
  scenario('Plan scaling changes against the measured constraint',
    'API demand is growing. The shared database is saturated, API CPU is low, and increased replica count has raised queueing without raising completions. A proposed change would double the callers again while leaving database resources unchanged.',
    'What should the team include in its next scaling decision?', [
    'Identify the expensive database work and whether it can be reduced or served differently.|The current measurements point to the shared dependency. Reducing the work per useful request can target that actual constraint.',
    'Limit aggregate in-flight work to a capacity the shared dependency can sustain.|A larger caller fleet can otherwise add queues and timeouts without increasing database throughput.',
    'Compare completed throughput, latency and failures under the same representative load.|A useful scaling result must show more successful work or a better service outcome, not merely more processes or requests waiting.'
  ], [
    'Treat low API CPU as evidence that adding callers cannot overload the database.|Idle API CPU can reflect waiting. The shared database can be saturated even while the API processes themselves are not CPU-bound.',
    'Judge the doubling only by how quickly the API accepts queued work.|Fast admission can coexist with unchanged completion capacity and rising end-to-end delay. It does not establish a better outcome for the operations waiting on the saturated database.'
  ])
])

cases('cloud-model', [
  scenario('Compare retained responsibilities under an explicit hosting contract',
    'A VM option leaves OS patching to the team. A managed application option patches its host OS, but its contract leaves application dependencies, credentials and access policy to the team. Both can run the service’s HTTP workload.',
    'How does the managed option change the team’s responsibilities?', [
    'It removes the stated host-OS patching task while retaining the stated application and access responsibilities.|The two contracts allocate different work. Managed host patching does not also transfer dependency maintenance, credentials or application access policy when those explicitly remain with the team.'
  ], [
    'It transfers application dependency patching automatically because the host OS is managed.|The given contract explicitly leaves application dependencies to the team. Host and application maintenance are separate responsibilities.',
    'It transfers credential and application access policy automatically along with host patching.|The managed contract says those remain the team’s responsibility. A compute label cannot override that stated allocation.',
    'It leaves every task unchanged because both options run the same HTTP code.|Running the same code does not imply identical operational ownership. Host-OS patching is explicitly allocated differently between these options.'
  ]),
  scenario('Match a workload’s execution lifetime to a stated runtime limit',
    'A report takes 20 minutes in one uninterrupted execution. Candidate A supports continuously running application processes. Candidate B terminates each function invocation after at most five minutes. No checkpointing or job-splitting design exists yet.',
    'What does the report’s current execution model imply?', [
    'It does not fit one invocation on B without redesign; A is compatible with the stated execution lifetime.|The report needs a continuous 20-minute run, while B ends an invocation after five minutes. Splitting or checkpointing could change the design, but is not part of the current one.'
  ], [
    'B’s automatic scaling lets one invocation exceed its five-minute limit.|Adding separate invocations does not extend the lifetime of the single uninterrupted invocation required by the current report.',
    'Four independent invocations automatically continue the same in-memory computation without a handoff design.|The scenario provides no checkpoint or split mechanism. Separate executions do not inherit one unfinished JavaScript stack automatically.',
    'Increasing the HTTP client timeout alone lets B keep the invocation running for 20 minutes.|The stated limit belongs to the function runtime. A client timeout cannot override the platform’s termination boundary.'
  ]),
  scenario('Separate durable application data from temporary instance storage',
    'A hosting option replaces instances during scaling. Its local filesystem is explicitly temporary and is not copied to replacements. The API accepts uploaded documents that must remain retrievable after any single instance is replaced.',
    'What storage dependency does this workload require?', [
    'A durable storage mechanism whose data survives the instance replacement boundary.|The required upload lifetime exceeds the host’s temporary local-filesystem contract. Replacements need a data source that does not disappear with one instance.'
  ], [
    'Only a local upload directory, because replacement instances use the same directory path.|The same path name does not copy the files. The stated platform contract explicitly excludes copying local storage to replacements.',
    'Only a larger temporary disk on the current instance.|More capacity changes how much that instance can hold, not whether the data survives its replacement.',
    'Only session affinity to keep later requests on the uploader instance after it is removed.|Routing preference cannot keep a removed instance’s filesystem available. It does not supply the required durable storage boundary.'
  ]),
  scenario('Evaluate operational ownership and execution fit together',
    'A team compares a VM it patches itself with a managed HTTP platform whose provider patches the host. The service needs long-running HTTP processes. Both candidates support that lifetime, and the managed contract leaves application dependencies and access policy to the team.',
    'Which considerations follow from these contracts?', [
    'Compare the host-maintenance work the managed platform removes.|The provider’s host-patching responsibility is a concrete operational difference even though both candidates can run the HTTP workload.',
    'Keep application dependency and access-policy work in the team’s plan for the managed option.|Those responsibilities explicitly remain with the team. Managed hosting does not make them disappear.'
  ], [
    'Reject the managed option solely because all managed compute must use short-lived function invocations.|The scenario explicitly provides a managed platform supporting long-running HTTP processes. A different compute model’s limit cannot be applied to this contract.',
    'Remove application dependency updates from the plan once the provider patches the host OS.|The contract separates those layers and leaves dependencies with the team. Host patching does not validate or upgrade the application’s packages.',
    'Treat identical JavaScript code as proof that host-maintenance ownership is identical.|The scenario assigns host patching differently. Source-code similarity does not determine operational ownership.'
  ]),
  scenario('Evaluate compute, data lifetime and access under a workload contract',
    'A service needs background jobs longer than ten minutes, durable uploaded files and authenticated database access. A candidate host has a five-minute per-invocation limit and temporary local disk, but offers external job, storage and identity integrations. Their fit has not been evaluated.',
    'What must the hosting evaluation establish?', [
    'How the long jobs execute or resume within a suitable execution model.|The current job duration exceeds one invocation’s limit. A job service, checkpointing or another design needs an explicit contract rather than assuming scaling extends one invocation.',
    'Where uploads are durably stored beyond individual host instances.|Temporary local disk cannot alone satisfy the upload lifetime. The proposed storage integration needs to cover that persistence boundary.',
    'How the service obtains permitted network access and credentials for the database.|Running the compute does not establish reachability or authority to use its required database. The integration must supply those dependencies deliberately.'
  ], [
    'Approve the host from its compute label alone without evaluating the three required integrations.|The label does not establish that job lifetime, upload durability or database access requirements are satisfied.',
    'Assume provider-managed compute automatically makes its temporary local disk durable.|The stated disk contract is temporary. Managed execution does not change that separate storage guarantee.'
  ])
])


cases('docker-image', [
  scenario('Distinguish a built image from a running container’s writable state',
    'Two containers start from image digest A without shared volumes. An operator changes a file only in the first running container. No new image is committed or built, and a third container is then created from digest A.',
    'What does the third container receive from the image?', [
    'The original image contents, not the first container’s uncommitted file change.|Digest A identifies the built image. The first container’s separate writable state was not committed to a new image or shared through a volume.'
  ], [
    'The first container’s modified file because all containers from one digest share a writable filesystem.|The scenario explicitly gives separate containers without shared volumes. Their writable changes do not become changes to the common image.',
    'Whichever file version belongs to the most recently started container.|Starting or editing a container does not update digest A. A new container’s image contents do not follow a latest-running-instance rule.'
  ]),
  scenario('Recognize that deleting a later-layer file does not erase the earlier image layer',
    'This standard layered Docker build copies a live credential into the image and removes the visible file in a later instruction. The build completes and the resulting image is shared with another team. No other instruction copies or prints the credential.',
    'What credential-exposure conclusion follows from this build?', [
    'The earlier COPY layer can still contain the credential despite the later removal.|The later layer removes the file from the final merged view. It does not erase the bytes already committed to the earlier image layer that is distributed with the image.'
  ], [
    'The credential is erased from every image layer because the final filesystem has no visible copy.|The final filesystem view and earlier immutable layers are different boundaries. Removing the visible file later does not rewrite the COPY layer.',
    'The deletion is sufficient as long as the application never opens the credential file at runtime.|Exposure through the distributed image does not require the application to read the file. The earlier layer already holds its contents.',
    'Only the removed build container could retain it; the resulting image cannot include the earlier COPY layer.|The COPY instruction contributes an image layer. Removing the build container does not establish that the published image’s layers omit that layer.'
  ]),
  scenario('Balance base-image reproducibility with deliberate patch updates',
    'A team pins its base image to digest A to make rebuild inputs reproducible. The publisher later releases a patched image at digest B and moves a mutable tag to B. The team’s Dockerfile still names A.',
    'How should the team obtain the patched base while keeping the change reviewable?', [
    'Review the update to B, rebuild and verify the application, then promote the resulting artifact deliberately.|Pinning keeps A selected until the reference changes. That provides control over the input, but patch adoption still requires an explicit update and validation.'
  ], [
    'Keep A unchanged and assume the publisher’s tag movement updates the pinned digest automatically.|The digest pin selects A independently of the mutable tag. It does not silently follow B when the tag changes.',
    'Treat the successful original build on A as complete validation of a later build on B.|A different base is a changed build input. The original build cannot establish that the application still works with B.',
    'Remove the pin and treat every later resolution of the mutable tag as the same tested input.|A mutable tag can resolve to different image contents. Removing the pin gives up that fixed input rather than proving each future result was tested.'
  ]),
  scenario('Contain exposure after a credential-bearing image has been distributed',
    'An image was distributed with a credential in an earlier layer. A corrected build will omit it, but previously distributed copies may remain accessible. The credential itself is still valid at the upstream service.',
    'Which actions address this exposure?', [
    'Stop distributing the credential-bearing image and build a replacement without embedding the secret.|Correcting future artifacts prevents repeating the exposure. Removing a visible file in a later layer of the old image is not equivalent to excluding it from the build.',
    'Revoke or rotate the exposed credential under the upstream service’s policy.|Existing copies may still disclose a valid credential. Publishing a corrected image alone does not invalidate that credential at the service that accepts it.'
  ], [
    'Retag the old image and assume its embedded credential becomes invalid.|A registry tag is an artifact reference. Changing it does not revoke a credential accepted by the upstream service.',
    'Delete one running container and treat all distributed image copies as sanitized.|That container is not the only copy of the image layers. Deleting it does not remove the earlier layer from other stored artifacts.',
    'Add a later deletion instruction and continue distributing the same credential in an earlier layer.|The later filesystem view can hide the file while the earlier layer retains it. The replacement needs to exclude the secret from the artifact itself.'
  ]),
  scenario('Separate reproducible artifacts, runtime credentials and base-image maintenance',
    'A team wants one tested image digest for a release. Database credentials are required only when the application runs. The base image is pinned, and new security patches will require an intentional base update.',
    'Which practices fit this release design?', [
    'Promote the exact tested image digest as the release artifact.|An immutable reference ties deployment contents to the artifact that was verified rather than a mutable tag’s later contents.',
    'Supply database credentials through the runtime deployment mechanism instead of embedding them in image layers.|The credentials are needed at execution time, not as permanent build contents. Keeping them outside the image avoids distributing them with that artifact.',
    'Plan reviewed base-digest updates with rebuilding and verification.|Pinning supplies a fixed input, not automatic future patches. Maintenance must deliberately move to a patched base and validate the resulting image.'
  ], [
    'Assume a pinned digest incorporates future publisher patches without a rebuild.|A fixed digest still identifies the original image contents. New publisher patches require a changed input and a new application artifact.',
    'Copy the runtime password during the build and delete it in a later layer to keep the released image secret-free.|A later removal does not erase an earlier credential-bearing layer. The runtime-only secret should not enter the distributed artifact.'
  ])
])

cases('docker-network', [
  scenario('Use the service hostname and container port on a Compose bridge network',
    'The api and db services use a Compose bridge network with separate network namespaces. The database is reachable on service name db and listens on container port 5432. Its host mapping is 15432:5432. The API needs a direct connection over their shared network.',
    'Which endpoint should the API use for that direct service connection?', [
    'db:5432|The service name identifies the database on the shared network, and internal service traffic uses its listening container port. The 15432 mapping belongs to access through the host.'
  ], [
    'localhost:5432|With the separate network namespaces stated here, loopback inside api refers to api itself. It does not identify the db container.',
    'db:15432|15432 is the published host port, not the database’s listening port on the shared bridge network. Naming db does not turn its container port into the host mapping.'
  ]),
  scenario('Distinguish container-start ordering from database readiness',
    'A Compose API uses ordinary service-start ordering for db. The database process starts but needs another ten seconds before it accepts queries. Its readiness health check can detect that state, and the API has a 30-second startup budget.',
    'What startup policy addresses this readiness gap?', [
    'Use a meaningful dependency-readiness condition and keep connection retries within the API’s startup budget.|Starting the database process is not the same as being query-ready. Readiness-based startup and a bounded failure path address the actual gap without an endless wait.'
  ], [
    'Add a fixed one-second sleep and treat process-start ordering as proof that the database is then query-ready.|The stated database initialization takes ten seconds. A shorter fixed sleep does not establish readiness, and process start alone supplies no query guarantee.',
    'Retry forever after process start so that the API’s startup budget can never expire.|An unlimited wait violates the stated 30-second budget. Dependency recovery still needs a bounded policy and an explicit failure outcome.'
  ]),
  scenario('Separate network reachability from database authentication',
    'The API resolves the intended db service and establishes TCP to db:5432. The database then rejects its configured username and password with an authentication error. The services already share the required bridge network.',
    'Which configuration boundary should be checked next?', [
    'The database role, credential value and granted access for the intended application identity.|The TCP connection establishes reachability, not valid database credentials. The observed rejection occurs at the database’s authentication boundary.'
  ], [
    'Rely on shared network membership to replace the database’s credential checks.|Being able to reach the database does not supply an authenticated database role. The explicit authentication rejection still needs a credential/access fix.',
    'Publish the database on another host port and assume that bypasses authentication for the same API role.|Port publication changes an access path, not whether the supplied database credentials are accepted. It does not repair the stated authentication failure.'
  ]),
  scenario('Reconnect by stable service name after a container is replaced',
    'Compose replaces db with a new container. The service name remains db, but its internal address changes and connections to the old container close. The API has cached the old numeric IP indefinitely and has no reconnect policy.',
    'Which connection behaviors should be added?', [
    'Resolve the stable service name when establishing a replacement connection.|The name can identify the new container even though the old numeric address no longer does. Keeping only the old address defeats that discovery boundary.',
    'Detect broken connections and reconnect within a bounded policy.|The old TCP connection does not move to a new container. The API must handle its closure and establish a new connection deliberately.'
  ], [
    'Keep using the cached old IP because service-name stability guarantees address stability.|The scenario explicitly changes the numeric address. A stable discovery name is not a permanent-address guarantee.',
    'Expect the old TCP session to retarget the replacement automatically when DNS changes.|Name resolution for a new connection does not transfer an existing TCP session to a different endpoint. The closed session must be replaced.'
  ]),
  scenario('Connect internal services using discovery, readiness and database authority',
    'An API and database share a Compose bridge network. The database has service name db and container port 5432, with no published host port. It needs initialization time and enforces a configured application role and password.',
    'Which parts belong in the API’s connection design?', [
    'Use the db service name and its container port for internal traffic.|A shared network provides a direct service path. Host-port publication is not required for this internal connection.',
    'Handle database readiness and transient connection failure within a bounded policy.|Container start does not prove that the initialized database already accepts useful queries.',
    'Supply the intended database credentials and required role permissions.|Network reachability does not replace the database’s authentication and authorization checks.'
  ], [
    'Use the host’s unpublished mapping as the required endpoint for every internal request.|There is no published mapping here, and internal service communication uses the shared network and container port instead.',
    'Treat successful container startup as proof of both query readiness and valid database credentials.|Those are distinct conditions. A started process can still be initializing or reject the supplied application identity.'
  ])
])

cases('configuration-secrets', [
  scenario('Deliver runtime credentials without committing them into the application artifact',
    'An application reads its database password from a deployment-supplied secret file. The platform can mount that file for the application identity at startup. The password is not needed to build the image or compile the source.',
    'Which delivery design fits this runtime requirement?', [
    'Mount the approved secret for the application at runtime and keep its value out of committed source and image contents.|The stated platform mechanism supplies the credential where it is needed without making it part of every source checkout or built artifact.'
  ], [
    'Commit the password in an environment file because it will only be read at startup.|A startup read does not remove the credential from repository history or copies. Runtime need does not justify embedding its value in committed source.',
    'Add it to an image build argument and rely on a private registry to make the value non-sensitive.|Private distribution does not change the credential’s authority, and build inputs can persist in artifacts or metadata. The platform already provides a runtime-only delivery mechanism.'
  ]),
  scenario('Scope secret access to the identity that actually needs it',
    'A deployment has separate identities for the booking API, a report job and a build job. Only the API connects to the booking database at runtime. Secret access can be granted independently to each identity.',
    'Which access policy fits this separation?', [
    'Grant the booking credential only to the API identity and the narrowly authorized administration path.|The other jobs have no stated need for this credential. Limiting who can retrieve it avoids giving unrelated executing code the API’s database authority.'
  ], [
    'Grant every job the credential so that configuration is identical across the deployment.|Matching configurations do not create a need for the same authority. The report and build jobs do not use this runtime database connection.',
    'Give every job retrieval access and rely only on log masking to restrict use.|Masking output does not stop a job’s code from reading or using a credential it can retrieve. Access must be scoped at the retrieval boundary.'
  ]),
  scenario('Rotate a credential that running processes copy only at startup',
    'The secret store now contains a new database password. Existing API processes copied the old value at startup and do not refresh it automatically. Both passwords work during a 15-minute rollover window. Diagnostic logs are retained in a shared system.',
    'What rollout avoids relying on the stale startup copy?', [
    'Refresh or replace the processes and their connection configuration within the rollover window, verifying access without printing either password.|Changing the store does not mutate an already copied process value. The running clients must adopt the new credential before the old one is revoked, without creating another secret copy in logs.'
  ], [
    'Leave the processes unchanged because updating the secret store rewrites their copied startup values automatically.|The scenario explicitly excludes automatic refresh. Those processes continue using their old copy until something updates or replaces them.',
    'Extend only the pool’s idle-connection timeout and assume new connections will discover the new password.|Connection lifetime does not change the credential value the process supplies. A new connection can still be created with the stale startup copy.'
  ]),
  scenario('Respond to a live credential exposed through diagnostic output',
    'A debug path printed a live database password into shared retained logs. A patch now masks that field in one formatter, but other logging paths have not been checked. The database still accepts the exposed credential.',
    'Which actions address the known exposure and its recurrence?', [
    'Revoke or rotate the exposed credential according to the deployment’s access policy.|Masking future output does not invalidate the value already present in retained logs. The database must stop accepting that exposed authority under a controlled rotation.',
    'Review the other diagnostic paths that can receive the credential and remove or redact their secret values.|Fixing one formatter does not establish that errors, traces or other logging paths are safe. The same credential can flow through more than one output boundary.'
  ], [
    'Treat the formatter patch as proof that previously retained logs no longer contain the password.|A code change does not rewrite all existing copies of emitted log data. The known exposed value remains a credential-risk boundary.',
    'Redeploy the unchanged password and assume restarting the API revokes it at the database.|A process restart does not change which password the database accepts. The credential itself is still valid until the relevant authority changes it.'
  ]),
  scenario('Manage a runtime secret across delivery, privilege and rotation',
    'A booking API needs a database credential. The deployment offers runtime secret injection, identity-scoped retrieval and controlled rollover. The same credential could otherwise be included in build configuration or application diagnostics.',
    'Which policies cover this credential’s lifecycle?', [
    'Use runtime delivery instead of placing the credential in committed source or image layers.|The deployment can supply it without distributing it as permanent application artifact contents.',
    'Restrict retrieval and database privileges to the identities and operations that need them.|Delivery does not itself enforce least privilege. Both obtaining the secret and using its database authority need deliberate boundaries.',
    'Plan refresh and revocation while preventing secret values from entering diagnostic output.|Rotation must reach running clients, and diagnostics must not create additional retained copies of credentials.'
  ], [
    'Treat a password as non-sensitive once it is injected as an environment value.|A delivery mechanism does not remove the password’s authority. Printing or sharing that environment value can still expose the credential.',
    'Assume masking one log field establishes that every error and trace path is sanitized.|Different paths may format or forward the value independently. One redaction rule does not prove coverage of all outputs.'
  ])
])

cases('ssh-operations', [
  scenario('Use individually attributable remote access with the authority needed for diagnosis',
    'An engineer needs only to inspect a deployed Node service’s status and approved redacted logs. A personal audited SSH role permits those reads. A shared administrator account can also restart services and change application data.',
    'Which access path fits this diagnostic task?', [
    'Use the personal audited role with the permitted read capabilities.|It supplies the operations needed for the task while retaining individual attribution and avoiding unnecessary restart or data-changing authority.',
  ], [
    'Use the shared administrator account solely to avoid arranging the personal read role.|The stated personal role already supports the diagnosis. Sharing broader authority loses useful attribution and grants capabilities this task does not need.',
    'Require administrator authority merely because the service runs remotely.|Remote location does not make these permitted reads require broader rights. The scenario explicitly provides a narrower role capable of doing them.'
  ]),
  scenario('Collect useful diagnostic evidence without putting secrets in recorded shell activity',
    'An engineer investigates a database login failure over SSH. Shell commands are audited and their output may be copied into an incident record. The useful evidence is the database role name, target endpoint and error category; the password value is not needed.',
    'What evidence should the engineer collect for the incident?', [
    'Record the permitted endpoint, role and error category with secret values excluded.|Those fields address the stated login failure without adding the live password to shell audit, output or the incident record.'
  ], [
    'Print the entire environment so that the password is included with the endpoint.|The needed fields can be collected without the password. Dumping the environment adds secret material to the recorded output boundary.',
    'Pass the live password as literal command text and assume hiding it from terminal output keeps it out of the audit.|The scenario records shell command text as well as output. A secret can be captured there even if the command does not print it.'
  ]),
  scenario('Carry a temporary live repair into the versioned deployment source',
    'An emergency file change on one running replica fixes a configuration error. Other replicas and future replacements still come from the old versioned deployment artifact. The live edit does not update that artifact.',
    'What follow-up makes the repair reproducible for later deployments?', [
    'Apply and verify the focused fix in the versioned deployment source, then roll out the resulting approved artifact.|The live change affects one instance. Updating the source of future instances makes the repair reproducible instead of leaving replacements to restore the known faulty contents.'
  ], [
    'Copy the live file only to the other current replicas and assume future deployment artifacts now contain it.|Editing running instances does not update the artifact used for replacements. A later deployment can still recreate the old configuration.',
    'Document the changed filename in the incident but leave the deployment source unchanged.|The record helps explain the incident, but does not change what a future deployment installs. The known faulty artifact remains the source of replacement instances.'
  ]),
  scenario('Verify a changed host identity before updating SSH trust',
    'SSH warns that the saved host key differs. The infrastructure team says the VM was replaced. An approved out-of-band channel can provide the replacement host’s fingerprint; the engineer has not yet compared it with the key presented by the connection.',
    'Which steps establish the replacement host’s identity before continuing?', [
    'Obtain and compare the replacement fingerprint through the approved trusted channel.|A claimed VM replacement explains a possible change but is not itself proof that this connection reaches that replacement. The independent comparison supplies the missing identity evidence.',
    'Update the relevant saved host-key entry only after the presented replacement identity is verified.|Trust should follow the verified replacement rather than silently accepting any new key. The changed entry should correspond to the intended host.'
  ], [
    'Disable host-key verification because any changed key is expected after a VM replacement.|An expected change does not identify which new key is legitimate. Disabling the check also removes the opportunity to detect an unexpected endpoint.',
    'Treat a successful user login as a substitute for checking the server’s host key.|Client user authentication and server identity verification cover different directions of trust. Login success does not replace the stated independent host-key check.'
  ]),
  scenario('Keep remote incident access scoped, secret-safe and reproducible',
    'A production diagnosis needs approved status and log reads. Personal SSH roles are audited, command text and output are retained, and any permanent repair must enter the versioned deployment process.',
    'Which practices fit these operational boundaries?', [
    'Use the individually attributable role with only the required capabilities.|That aligns authority and audit evidence with the actual read task instead of defaulting to a shared administrator account.',
    'Keep credential values out of the retained commands and diagnostic output.|Both command text and output are data-exposure paths in this incident workflow, even when the connection itself is encrypted.',
    'Record and verify a focused repair in the versioned deployment source before relying on future rollouts.|Live observations and temporary changes do not alter the artifact used by replacements. Reproducibility requires the deployment source to carry the repair.'
  ], [
    'Use one shared administrator key for all responders so individual ownership need not be recorded.|A shared credential does not provide the personal attribution the stated workflow supports, and it can grant unnecessary authority to a read-only task.',
    'Treat successful SSH authentication as approval for any service restart or data change.|Authentication establishes an identity’s connection, not the correctness or task authorization of every command it could run.'
  ])
])

cases('event-contract', [
  scenario('Version an event payload and retain a business operation identity',
    'An order producer publishes the shown event to independently deployed consumers. Delivery may repeat, and future payload versions may change. Consumers need to distinguish event interpretation from duplicate business operations.',
    'Which contract should accompany this payload?', [
    'Define the version’s schema and the meaning and scope of operationId across redelivery.|The version identifies how to interpret the fields. A stable business operation identity gives consumers a basis for recognizing repeated delivery of the same accepted order.'
  ], [
    'Treat each newly assigned transport delivery tag as a new accepted order.|Delivery attempts can repeat one business operation. A new transport tag alone does not establish a new order acceptance.',
    'Let consumers infer future payload semantics solely from whichever fields happen to be present.|Independently deployed consumers need an agreed interpretation. Field presence alone does not define compatible meanings or changes.'
  ]),
  scenario('Account for delayed asynchronous projections',
    'The order database has committed acceptance and the producer has published OrderAccepted. A tracking projection applies events asynchronously. The shown sequence contains no acknowledgement that the projection has processed this event.',
    'What should the API assume about an immediate projection read?', [
    'It may still show the previous state until the projection processes the event.|Database commit and publication do not establish consumer completion. The asynchronous projection can lag the accepted order even after the producer returns.'
  ], [
    'It must show the accepted state because publication and projection processing are one atomic action.|The scenario explicitly separates these operations and supplies no atomic processing or consumer-completion acknowledgement.',
    'A previous projection value proves the producer’s database transaction rolled back.|The producer already committed. A delayed observer can show an older value without reversing the source-of-truth change.'
  ]),
  scenario('Distinguish a fact notification from a command to perform work',
    'The first message is emitted only after the order is committed. The second message is addressed to a fulfillment component that is expected to attempt dispatch. Neither message alone proves dispatch has completed.',
    'How do these messages differ in intent?', [
    'OrderAccepted reports a completed fact, while DispatchOrder requests work that may still succeed or fail.|The producer’s commitment establishes the accepted-order fact. The dispatch request is an instruction to perform another operation, not evidence that operation already happened.'
  ], [
    'Both messages prove the parcel has already been dispatched.|The accepted order is not dispatch completion, and a request to dispatch is not a successful dispatch result.',
    'OrderAccepted asks each consumer to decide whether the producer should commit its already completed order.|The scenario states that the commit preceded this notification. The event describes that fact rather than delegating the original commit decision.'
  ]),
  scenario('Evolve an event without breaking overlapping consumers',
    'Version 1 consumers require customerId. The producer proposes version 2 with buyerId instead. Old and new consumers will overlap during rollout, and no consumer currently understands both shapes.',
    'Which migration decisions address this overlap?', [
    'Provide an explicit compatible rollout or translation path for consumers still expecting version 1.|Renaming a required field is not transparent to the old consumers. The overlap needs a deliberate way to keep their required interpretation available.',
    'Test each supported consumer version against the payloads it can receive during the rollout.|Testing only the newest pair would miss whether active old consumers can still interpret their deliveries.'
  ], [
    'Change the field name in place and rely on JSON parsing success to prove compatibility.|A syntactically valid object can still lack the required customerId. Parsing does not establish the old consumer’s semantic contract.',
    'Use a new delivery tag as a substitute for documenting the new field meaning.|Transport-attempt identity does not define the schema or translate buyerId into what an old consumer expects.'
  ]),
  scenario('Make event interpretation, redelivery and observer lag explicit',
    'An accepted-order event feeds several independent projections. Deliveries may repeat or arrive later, and payloads may evolve. The producer’s publish result does not report completion of those projections.',
    'Which agreements belong in this event contract?', [
    'Define versioned field semantics that supported consumers can interpret.|Independent deployment requires an explicit evolution policy, rather than assuming every receiver infers a new schema.',
    'Preserve a stable operation identity and define duplicate handling.|Repeated delivery can represent the same business fact. Consumer effects need a policy for that repeated identity.',
    'Define what callers can observe while projections are still catching up.|Publication does not prove projection completion. The application must account for lag when exposing asynchronously maintained views.'
  ], [
    'Treat producer publication as proof that all projection writes have finished.|The publish result supplies no such completion acknowledgement. The consumer work remains a separate asynchronous boundary.',
    'Give every retry a new business operation identity so projections cannot detect repeated facts.|That makes repeated delivery appear unrelated and undermines duplicate handling rather than preventing duplicate effects.'
  ])
])

cases('transaction-transfer', [
  scenario('Protect two account updates from a partial autocommit transfer',
    'Both account updates must succeed together. Here db.query commits each statement independently, no transaction is configured, and the credit can fail after the debit succeeds.',
    'What boundary is missing from this transfer?', [
    'One database transaction covering both required account updates.|With separate autocommits, a successful debit can remain after a failed credit. A shared atomic commit boundary is needed to prevent that partial transfer.'
  ], [
    'Only Promise.all around the two existing independently committed queries.|Promise aggregation can combine completion results but cannot roll back a database commit. Concurrent autocommits remain separate commit boundaries.',
    'Only reversing the updates to credit before debiting.|That changes which partial state can remain if the second update fails. It does not make the pair succeed or fail together.'
  ]),
  scenario('Roll back a failed required update inside an owned transaction',
    'client owns one database session. BEGIN starts its transaction, and debit and credit write through that same session. Credit rejects but leaves this adapter’s transaction usable. The outer caller handles a rejected transfer, but the shown catch commits and returns normally. Both writes are required.',
    'How should this failure path complete the transaction?', [
    'Roll back the transaction and propagate the failure instead of committing it as success.|The credit did not complete, so committing can retain an incomplete transfer. Returning normally also misreports the failed business operation to its caller.'
  ], [
    'Commit in catch because observing the rejection makes the earlier debit harmless.|Catching an error does not reverse database changes. The transaction needs a deliberate rollback when a required step fails.',
    'Log the failed credit and commit the successful debit as a completed transfer.|That explicitly commits the partial state the transfer contract forbids. Logging does not supply the missing credit.'
  ]),
  scenario('Keep transaction statements on their owning database session',
    'All calls in this question succeed. pool.query can use any available connection; client is one separately borrowed connection. BEGIN and COMMIT run through client, but the two updates run through pool.query and may use different sessions.',
    'How should the two updates participate in the transaction?', [
    'Execute them through the same borrowed client that owns BEGIN and COMMIT.|The transaction belongs to that database session. Calls through the pool do not become part of it merely because their JavaScript statements appear between BEGIN and COMMIT.'
  ], [
    'Keep pool.query because the textual placement between BEGIN and COMMIT binds it to client automatically.|JavaScript ordering does not select a database session. The scenario explicitly allows pool.query to choose other connections.',
    'Borrow a fresh connection for each update and assume one final COMMIT covers all of them.|A commit on client does not combine transactions on unrelated sessions. Each required update must use the intended transaction’s session.'
  ]),
  scenario('Avoid treating a swallowed write failure as transaction success',
    'The adapter keeps a transaction usable after the failed credit statement. debit succeeds, credit rejects, and catch only logs that failure. Execution then reaches COMMIT. The transfer requires both writes, and no outer layer performs compensation.',
    'Which changes prevent this failed operation from being committed as success?', [
    'Make the required credit failure select a rollback path rather than the following commit.|The current catch falls through. Under the stated adapter contract the transaction remains usable, so the control flow can actually reach and execute an invalid partial commit.',
    'Propagate a failure outcome to the caller after rollback.|Logging and returning normally would still describe this incomplete transfer as successful. The caller needs an outcome consistent with the missing credit.'
  ], [
    'Keep the commit because a catch block automatically restores the debited balance.|Catch changes JavaScript control flow; it does not reverse the database update. No compensation is configured here.',
    'Propagate the error only after retaining the unconditional COMMIT.|Reporting failure afterward cannot undo a deliberately committed debit. The failure path must select rollback instead of committing the incomplete transfer first.'
  ]),
  scenario('Close an owned transaction according to the whole transfer result',
    'One borrowed client performs a two-write transfer. The debit or credit may reject. The current finally block always commits and releases the client, regardless of which required writes completed. The adapter can still commit after a statement failure.',
    'Which lifecycle decisions should replace that unconditional commit?', [
    'Commit only when both required updates have succeeded.|An unconditional finally commit ignores the operation’s success condition. The two writes need to share a successful completion decision.',
    'Roll back on a required-step failure and report the transfer as failed.|A partial transfer must not be deliberately committed. Rollback and a failure outcome preserve the operation’s atomic contract.',
    'Keep the borrowed client until its commit or rollback finishes, then release it.|Releasing ownership before the transaction outcome is finalized can let later work reuse the connection too early. The owned session must complete its transaction lifecycle first.'
  ], [
    'Release the client as soon as the credit is scheduled and let later callers decide its transaction outcome.|Scheduling a query is not completing it or closing its transaction. Another caller must not inherit responsibility for this transfer’s unfinished session.',
    'Always commit in finally so every error path closes with a successful transaction.|Closing a transaction and declaring business success are different. Committing after a missing required write preserves the forbidden partial state.'
  ])
])

cases('graceful-shutdown', [
  scenario('Stop admitting new work before completing a shutdown drain',
    'The server accepts HTTP requests and the pool supports active handlers. On the shown shutdown signal, process.exit ends the process immediately. The deployment allows a bounded grace period, but no other shutdown logic exists.',
    'What should begin before the process exits?', [
    'Stop admitting new work and allow the active handlers a bounded drain before closing their owned resources.|Immediate exit can interrupt those handlers. A drain needs both an admission boundary and time for work already accepted to complete.'
  ], [
    'Keep accepting requests until the last current handler finishes, with no admission change.|New arrivals can keep extending the set of active work. A drain cannot reliably finish while the instance continues admitting more work.',
    'Close the pool immediately and let active handlers finish using the now-closed resource.|Those handlers explicitly depend on the pool. Shutting it before their bounded completion can turn otherwise finishable requests into failures.'
  ]),
  scenario('Bound shutdown waiting and wait for actual cleanup completion',
    'server.close and pool.end are asynchronous and return promises in this adapter. In-flight work may stall. The supervisor gives the service 20 seconds to finish shutdown before termination.',
    'Which completion policy fits that allowance?', [
    'Wait for drain and cleanup completion within a total shutdown deadline, then use an explicit timeout outcome if needed.|Starting asynchronous close calls is not their completion. A total bound also prevents a stalled handler from keeping shutdown pending beyond the supervisor’s allowance.'
  ], [
    'Start both close promises and exit immediately without observing their completion.|The process can terminate before those promises finish, defeating the intended graceful cleanup.',
    'Wait indefinitely for every handler because any deadline would make shutdown less graceful.|The supervisor already supplies a finite limit. An unbounded application wait can end in forced termination rather than a deliberate timeout policy.'
  ]),
  scenario('Withdraw readiness while a responsive instance is draining',
    'The load balancer stops assigning new traffic after readiness fails. This instance has received its deployment shutdown signal, can still complete active requests, and has not yet been removed from the router.',
    'How should readiness represent this instance now?', [
    'Report unready while allowing bounded completion of already accepted work.|The instance is leaving service, so readiness should stop new routing decisions from choosing it. It can remain alive long enough to finish the work it already owns.'
  ], [
    'Keep readiness successful until the last active request ends, even while the router adds more work.|That keeps the instance eligible for new requests during its drain and can prevent active work from reaching zero.',
    'Treat unready as a command to discard every active request immediately.|In this deployment readiness controls new routing. It does not require cancelling work already accepted by the still-responsive process.'
  ]),
  scenario('Keep dependency resources available until dependent requests drain',
    'The service owns an HTTP admission adapter and a database pool. admission.stopNew rejects new work; admission.drain waits for accepted handlers; pool.end makes the pool unusable. Accepted handlers may still issue database queries.',
    'Which ordering constraints should govern shutdown?', [
    'Stop admitting requests before waiting for the accepted handlers to drain.|The set of accepted work must stop growing before the service waits for its bounded completion.',
    'Keep the pool usable during that drain and close it after dependent work completes or is deliberately timed out.|Closing it first can break handlers that still need it. Resource lifetime must cover the work that owns those database operations.'
  ], [
    'Close the pool first because HTTP admission alone keeps active queries working.|Admission and database availability are separate capabilities. The given pool.end contract makes the resource unusable to those handlers.',
    'Treat calling admission.stopNew as proof that every previously accepted handler has already finished.|Stopping new work is not completing the old work. The separate drain operation exists to observe that boundary.'
  ]),
  scenario('Share one cleanup operation and its outcome across repeated shutdown signals',
    'Two shutdown signals arrive while cleanup is pending. performCleanup is an async in-memory stand-in for an owned disposal operation; duplicate disposal is not allowed. The local driver then lets that cleanup reject and calls the signal handler again. No code resets shutdownPromise.',
    'Which properties does this cached-promise pattern provide?', [
    'The first two signals share one cleanup operation instead of starting duplicate disposal.|The first call stores the returned promise synchronously. The next call sees that non-null promise and returns it without invoking performCleanup again.',
    'Both callers observe the same cleanup failure when that shared operation rejects.|Sharing the promise shares its eventual outcome. Observing the failure from one caller does not turn it into success for another caller.',
    'A later signal does not automatically retry cleanup after that promise rejects.|The variable still holds the rejected promise. Nullish assignment tests the stored reference, not whether the operation fulfilled, so a separate retry policy would be needed.'
  ], [
    'A rejected cleanup promise makes shutdownPromise nullish, so the next signal starts a fresh disposal.|Rejection changes a promise’s state, not the variable that references it. No statement clears that reference here.',
    'The first caller consumes the rejection so the second caller must see successful cleanup.|Promise outcomes are not consumed by an observer. The two references identify the same rejected operation.'
  ])
])

cases('serverless-reuse', [
  scenario('Reuse a module-scoped client within a warm process without assuming permanent reuse',
    'The driver invokes handler twice in the same process. createClient is an in-memory mock with no open handles. The real platform may create a different process for later invocations, so this driver models warm reuse rather than guaranteeing it.',
    'What client initialization behavior does this placement provide?', [
    'The two shown invocations reuse one client, but a new process would initialize its own.|The client is created once during this module evaluation and reused by these calls. Its placement does not make the platform keep this process forever or share the instance with another process.'
  ], [
    'createClient runs separately inside each shown handler invocation.|The initialization is outside handler, so neither shown call reevaluates that statement.',
    'Every future platform invocation must reuse this same client because it is module-scoped.|Module scope belongs to one process instance. The stated platform can create a different instance with its own initialization.'
  ]),
  scenario('Distinguish instance-local state from durable cross-instance storage',
    'Each createInstance call models a separate function instance with its own memory. No shared or durable store connects them. The local driver saves an operation through the first instance and reads through both instances.',
    'What does this model show about storing business state only in instance memory?', [
    'The second instance cannot recover the first instance’s stored operation from its independent Map.|The save changes only the Map created for first. Independent instance memory does not provide a durable shared record to second.'
  ], [
    'Matching handler code makes the two Maps one shared business store.|Each createInstance call allocates a different Map. Identical code does not merge their stored entries.',
    'Keeping the first instance warm guarantees a later request routed to second sees its entry.|Warmth retains first’s own memory, not a transfer to second. A cross-instance request still needs an appropriate shared storage contract.'
  ]),
  scenario('Prevent request-specific state from leaking across warm invocations',
    'The two handler calls are sequential warm invocations, not concurrent requests. The second event has no user field and must not inherit the first caller’s identity. No other code resets currentUser.',
    'What state-lifetime problem should be fixed?', [
    'Keep identity derived from each invocation’s event local to that invocation instead of retaining the prior caller globally.|currentUser survives the first return. The second call leaves it unchanged and returns the earlier caller’s value, violating the stated request-isolation requirement.'
  ], [
    'Rely on handler return to clear all module variables before the next warm call.|Returning from a function does not reset this module-level binding. The scenario explicitly reuses one warm process.',
    'Add another await before returning currentUser so the module variable becomes invocation-local.|Await suspends execution but does not change a binding’s scope or clear the retained value. The next request can still read the previous user.'
  ]),
  scenario('Evaluate freshness separately from warm cache reuse',
    'A process-local cache is reused by two warm invocations. authoritative models the shared source of truth. It changes between invocations, and no cache invalidation or expiry is configured. The application requires current source values.',
    'Which observations follow from the shown cache behavior?', [
    'The second warm invocation can return the cached old value after the source changes.|The first call fills the cache. The second sees the existing key and does not reread authoritative, so warm reuse retains stale data.',
    'A freshness or invalidation policy is needed independently of whether this process remains warm.|Reuse can save work, but does not establish a current value. The source change must be accounted for under the stated freshness requirement.'
  ], [
    'A later invocation automatically refreshes every existing cache entry before handler runs.|The driver and helper contain no refresh step. Starting another warm invocation leaves the Map entry intact.',
    'The cached value is authoritative merely because the same process returned it twice.|Repetition establishes neither freshness nor source ownership. The scenario explicitly changes the source while the cache retains its earlier entry.'
  ]),
  scenario('Separate reusable dependencies from per-invocation data and durable state',
    'Each createInstance call represents an independent runtime instance. Within one instance its client can be reused. Request data must stay local to each event, and a later platform call may be assigned to a different instance.',
    'Which state-lifetime decisions fit this model?', [
    'Reuse the instance’s client where its API supports that reuse.|The client is initialized once per createInstance call. Reusing an appropriate dependency within that instance can avoid repeated initialization.',
    'Keep business records that must survive instance replacement in a durable external mechanism.|This model supplies separate local instances, not shared persistence. Losing one instance must not lose the only required business record.',
    'Keep the shown request object specific to the handler invocation.|A local request object derives from that event rather than retaining a previous caller’s mutable identity in module-level state.'
  ], [
    'Assume the client initialized in first is automatically the same object used by second.|Each createInstance call runs its own initialization and creates its own client. Reuse within one instance is not sharing across instances.',
    'Use a process-local invocation counter as a durable record of all platform invocations.|Different or replaced instances can have independent counters. A local count cannot establish durable cross-instance history.'
  ])
])

cases('serverless-retry', [
  scenario('Tolerate redelivery instead of assuming one invocation per event',
    'The source may redeliver the same business event. This local driver supplies it twice. payments.charge only logs and performs no deduplication; it makes no real payment.',
    'What does the handler need before this event can be safely redelivered?', [
    'A duplicate-tolerant effect contract keyed to the intended business operation.|The same operation reaches charge twice in this driver. async and a successful first invocation do not make a second delivery disappear.'
  ], [
    'No duplicate policy, because awaiting charge prevents the source from invoking handler again.|Await observes one invocation’s completion. It does not restrict a source whose contract explicitly permits redelivery.',
    'Only a longer handler timeout, because repeated delivery must mean the first invocation performed no work.|The driver explicitly calls the completed handler again. Redelivery is not proof that the first effect was absent.'
  ]),
  scenario('Deduplicate by business operation identity rather than invocation identity',
    'The two events represent operation op-17 but have different invocation IDs. chargeOnce models a provider that suppresses repeats of the key supplied to it. Its Set is a local stand-in for that provider contract, not application-wide durable storage.',
    'Which event identity should this handler supply to chargeOnce?', [
    'Use event.operationId for all attempts representing the same intended charge.|op-17 is stable across both deliveries. The shown invocationId differs, so using it makes the provider see two unrelated operations.'
  ], [
    'Keep event.invocationId because each attempt needs a unique deduplication key.|A unique key per attempt defeats matching attempts to one business effect. The shared operation is op-17, not attempt-a or attempt-b.',
    'Combine operationId with invocationId to make an even more unique key for each attempt.|The combined keys still differ between attempts. Including a stable component does not preserve deduplication when another component changes.'
  ]),
  scenario('Interpret the event source’s bounded retry and failure-destination policy',
    'The source contract allows three total attempts, including the first, and sends a still-failing event to failed-jobs afterward. The local driver models that policy. handler rejects on every attempt, and no alternate policy is configured.',
    'What should the team expect after these repeated rejections?', [
    'Three attempts followed by the configured failure destination, not an unlimited retry loop.|The driver counts total attempts and reaches failed-jobs after the third rejection. Delivery behavior comes from this explicit source policy, not from the async keyword alone.'
  ], [
    'An unlimited number of attempts because rejection always means retry forever.|The given source policy supplies a finite total. A handler rejection does not override its attempt limit.',
    'Immediate failure-destination delivery after the first rejection because a thrown error automatically cancels the configured retry policy.|The driver catches each rejection and applies the stated three-attempt rule. No permanent-failure classification or early-stop policy is supplied.'
  ]),
  scenario('Identify the gap between an external effect and a separate deduplication marker',
    'The source can redeliver after failure. applyEffect increments a local counter, then the simulated crash happens before seen.add. The effect and marker do not share an atomic commit. In the real workflow failure may occur between separate steps.',
    'Which properties does this check-then-mark pattern actually provide?', [
    'The same event can apply the effect again because the first attempt never stored its marker.|The first effect happens before the simulated failure. On redelivery the Set still lacks the operation, so the second attempt reaches the effect too.',
    'Duplicate safety needs a contract at the effect boundary or an appropriate atomic coupling of effect and marker.|A stable ID and a separate later marker are not enough to close this failure window. The actual side effect needs protection against another attempt.'
  ], [
    'The initial seen.has check alone guarantees one effect for this business operation.|Both invocations can pass that check when no marker survives the first failure. The check is not an atomic record of the effect.',
    'Moving the marker before the effect eliminates every loss and duplicate risk without further design.|That creates the opposite window: failure after marking but before the effect can make redelivery skip work that never happened. Ordering alone does not make two separate steps atomic.'
  ]),
  scenario('Tie handler success to completion of required asynchronous work',
    'The runtime contract permits freezing the instance when handler’s promise settles. applyRequiredWork is mandatory before success, but the shown handler does not return or await its promise. This local Node driver continues running and is not a guarantee of platform lifetime.',
    'How should this handler’s returned promise represent completion of its required work?', [
    'The handler can report accepted before the required work finishes.|Calling applyRequiredWork starts it but does not make handler’s returned promise wait for its later setImmediate continuation.',
    'The local driver’s eventual effect log does not prove the real runtime will allow that detached work to finish.|The stated platform may freeze at handler completion. A longer-lived local process does not extend that platform contract.',
    'Return or await required work before reporting handler success.|The completion promise must cover the operation the source relies on. Otherwise successful invocation completion can precede its mandatory effect.'
  ], [
    'Awaiting handler automatically awaits every promise created anywhere inside it.|Only returned or awaited dependencies contribute to this result. The detached work promise is not connected to handler’s successful return.',
    'Use the local process staying alive as proof that all function runtimes wait for detached continuations.|The scenario explicitly gives a platform that may freeze earlier. The local demonstration cannot replace that lifecycle guarantee.'
  ])
])

cases('cache-aside', [
  scenario('Invalidate or update a cached value after its source is changed',
    'The Map is a cache, and databasePrice is the source of truth. A successful write changes the price from 10 to 20. No expiry, invalidation or write-through update changes an existing cache entry.',
    'Why can the next read still return the old price?', [
    'The cache hit bypasses the updated source, so the write path needs an appropriate cache freshness policy.|The first read stores 10. Updating databasePrice does not mutate that cached number, and the next read returns the existing Map entry.'
  ], [
    'The source assignment was deferred until after the second read because readProduct is async.|databasePrice = 20 executes synchronously before that read starts. The async keyword on readProduct does not postpone this separate assignment.',
    'Map automatically refreshes a stored number when a separate source variable changes.|The Map holds the earlier number value. It is not a live binding to databasePrice, so that later assignment does not update the entry.'
  ]),
  scenario('Apply an explicit cache-failure fallback policy',
    'The catalog contract requires trying the available database within the request budget when its optional cache fails. cache.get rejects in this example. The current function has no cache-error handling, and database.read itself is healthy.',
    'What change makes cache failure follow the stated catalog policy?', [
    'Handle the cache error and use the database fallback within the request’s resource and time limits.|The current rejection exits readProduct before database.read is reached. The optional-cache policy needs an explicit fallback path rather than treating cache failure as catalog failure.'
  ], [
    'Treat the cache rejection as proof that the product does not exist in the database.|A failing cache operation is not a successful missing-product lookup. The available database has not yet been queried by this path.',
    'Keep propagating every cache error as a required-dependency outage without a database read.|That is a possible different product policy, but it contradicts the supplied contract allowing database reads during this optional-cache failure.'
  ]),
  scenario('Control duplicate fill work during simultaneous misses for one key',
    'The cache starts empty. Five reads of the same key start together, and each database read suspends before filling the cache. All helpers operate on local in-memory data. The real database has limited request capacity.',
    'What design addresses the duplicated fill work this burst creates?', [
    'Coalesce an in-flight fill for the same key and bound total database work across keys.|Before any fill completes, all five calls can observe a miss and start a database read. Sharing that in-flight result addresses this duplication; a global bound addresses wider load.'
  ], [
    'Only lengthen the TTL of entries that do not yet exist.|A longer lifetime after insertion does not coordinate these simultaneous initial misses. All five can still start before the first entry is present.',
    'Rely on the first completed cache.set to cancel every database read already started by the other callers.|Setting a Map entry does not cancel promises already in progress. The other reads were started while the cache was still empty.'
  ]),
  scenario('Recognize a stale-fill race after cache invalidation',
    'The pending fill captures the old source value, then waits. A write changes the source to 20 and invalidates the cache before that fill resumes. The application requires fresh reads after the write; no version or fill coordination exists.',
    'Which observations follow from the shown ordering?', [
    'The older pending fill can repopulate the cache with 10 after invalidation.|The fill holds its earlier local snapshot. Clearing the cache does not cancel that continuation or stop its later assignment.',
    'A stronger freshness guarantee needs coordination with in-flight fills, not just this unconditional invalidation.|The write and deletion happen before the stale fill resumes. A suitable version, synchronization or consistency design must prevent accepting that obsolete result.'
  ], [
    'Invalidating after the write proves no older fill can restore a stale value.|The code explicitly keeps a pending old result alive across that deletion. Its later assignment is outside the invalidation step.',
    'Adding any positive TTL alone guarantees the first subsequent cached read sees the latest source value.|A TTL can bound time spent retaining some entries, but does not stop this stale insertion from being used before it expires.'
  ]),
  scenario('Design cache freshness, failure behavior and miss pressure together',
    'This cache-aside handler serves a product catalog. Writes can change product values, the optional cache can fail, and bursts can request the same uncached key. The database is the source of truth and has bounded capacity; the product permits a controlled database fallback.',
    'Which policies are still needed around this read path?', [
    'Define how writes and expiry or invalidation affect cached values.|A hit bypasses the source. Without a freshness policy, successful database writes can leave old catalog values in the cache.',
    'Define a bounded fallback when the optional cache fails.|The current read can reject before reaching the healthy source. The product’s permitted fallback needs an explicit error and resource policy.',
    'Control concurrent miss fills so bursts do not overwhelm the source.|Nonblocking reads still consume database capacity. Same-key coalescing and appropriate concurrency bounds address duplicated or excessive fill work.'
  ], [
    'Treat every cache hit as proof that its value is the latest committed source value.|Cache presence alone supplies no freshness guarantee. Writes and pending fills can make a stored value obsolete.',
    'Let every miss start an unlimited database operation because the handler is async.|async does not create unlimited database capacity. Unbounded concurrent fills can exhaust the dependency even without blocking JavaScript.'
  ])
])

// A case owns its presentation; fixtures with expected output live under scripts.
function present(family, number, code, runtime, language = 'javascript') {
  const item = scenarioCases[family]?.[number - 1]
  if (!item || item.code) throw new Error(`Invalid case presentation: ${family}-${number}`)
  Object.assign(item, { code, runtime, language })
}
const localRuntime = 'Node.js 24 · standalone CommonJS (.cjs) · in-memory demonstration, no external services'
const transactionRuntime = 'Illustrative SQL adapter · statement failures leave its transaction usable until explicit commit or rollback'
const shutdownRuntime = 'Illustrative lifecycle adapters · methods and ownership follow the scenario contracts'

present('docker-image', 2, `FROM node:24
COPY build-token.txt /run/build-token.txt
RUN rm /run/build-token.txt`, 'Illustrative Dockerfile · build-token.txt is the credential described in the scenario', 'dockerfile')

present('event-contract', 1, `{
  "type": "OrderAccepted",
  "version": 1,
  "operationId": "accept-order-17",
  "orderId": "order-17"
}`, 'Illustrative event JSON · delivery can be delayed or repeated', 'json')
present('event-contract', 2, `async function acceptOrder(order) {
  await orders.commit(order);
  await publisher.publish({ type: 'OrderAccepted', orderId: order.id });
  return projection.read(order.id);
}`, 'Illustrative adapters · commit stores the order; publish confirms acceptance, not projection completion; read returns the current projection')
present('event-contract', 3, `[
  { "type": "OrderAccepted", "orderId": "order-17" },
  { "type": "DispatchOrder", "orderId": "order-17" }
]`, 'Illustrative JSON · two messages with the distinct intent described above', 'json')
present('event-contract', 4, `{
  "version1": { "version": 1, "customerId": "customer-17" },
  "version2": { "version": 2, "buyerId": "customer-17" }
}`, 'Illustrative JSON comparing two payload versions · not one transmitted envelope', 'json')
present('event-contract', 5, `{
  "producerResult": "accepted",
  "deliveries": [
    { "deliveryId": "attempt-a", "operationId": "op-17", "version": 1 },
    { "deliveryId": "attempt-b", "operationId": "op-17", "version": 1 }
  ]
}`, 'Illustrative JSON · two delayed deliveries of the same accepted operation', 'json')

present('transaction-transfer', 1, `async function transfer(from, to, amount) {
  await db.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amount, from]);
  await db.query('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, to]);
}`, 'Illustrative SQL adapter · each query independently autocommits; ? denotes this adapter’s bound value parameter')
present('transaction-transfer', 2, `async function transfer(client) {
  await client.query('BEGIN');
  try {
    await client.debit();
    await client.credit();
    await client.query('COMMIT');
  } catch (error) {
    await client.query('COMMIT');
  }
}`, transactionRuntime)
present('transaction-transfer', 3, `async function transfer(pool) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await pool.query('DEBIT');
    await pool.query('CREDIT');
    await client.query('COMMIT');
  } finally {
    client.release();
  }
}`, 'Illustrative pool · DEBIT/CREDIT name adapter operations; pool.query does not select the borrowed client’s transaction')
present('transaction-transfer', 4, `async function transfer(client) {
  await client.query('BEGIN');
  try {
    await client.debit();
    await client.credit();
  } catch (error) {
    console.log(error.message);
  }
  await client.query('COMMIT');
}`, transactionRuntime)
present('transaction-transfer', 5, `async function transfer(pool) {
  const client = await pool.connect();
  await client.query('BEGIN');
  try {
    await client.debit();
    await client.credit();
  } finally {
    await client.query('COMMIT');
    client.release();
  }
}`, transactionRuntime)

present('graceful-shutdown', 1, `const server = app.listen(3000);
const pool = createDatabasePool();
process.on('SIGTERM', () => {
  process.exit(0);
});`, 'Illustrative Node.js service · server and pool are application-owned; no other shutdown handler exists')
present('graceful-shutdown', 2, `async function stop() {
  const draining = server.close();
  const closingPool = pool.end();
  return Promise.all([draining, closingPool]);
}`, 'Illustrative adapter · both close calls return promises; no total deadline is implemented here')
present('graceful-shutdown', 3, `let draining = false;
function onShutdownSignal() {
  draining = true;
}
function readiness() {
  return { ready: true };
}`, 'Illustrative state and probe · router consumes readiness; active work may continue after draining begins')
present('graceful-shutdown', 4, `async function stop() {
  await pool.end();
  admission.stopNew();
  await admission.drain();
}`, shutdownRuntime)
present('graceful-shutdown', 5, `let cleanupStarts = 0;
let completeCleanup;
async function performCleanup() {
  cleanupStarts += 1;
  await new Promise(resolve => { completeCleanup = resolve; });
  throw new Error('close failed');
}
let shutdownPromise;
function onShutdownSignal() {
  shutdownPromise ??= performCleanup();
  return shutdownPromise;
}
const first = onShutdownSignal();
const second = onShutdownSignal();
console.log(first === second);
completeCleanup();
Promise.allSettled([first, second]).then(results => {
  console.log('cleanup starts', cleanupStarts);
  console.log(results.map(result => result.status).join(','));
  console.log(onShutdownSignal() === first);
});`, localRuntime)

present('serverless-reuse', 1, `function createClient() {
  console.log('create client');
  return { read: async id => id };
}
const client = createClient();
async function handler(event) {
  return client.read(event.id);
}
(async () => {
  console.log(await handler({ id: 'A' }));
  console.log(await handler({ id: 'B' }));
})();`, localRuntime)
present('serverless-reuse', 2, `function createInstance() {
  const records = new Map();
  return {
    save: (id, value) => records.set(id, value),
    load: id => records.get(id)
  };
}
const first = createInstance();
const second = createInstance();
first.save('operation', 'order-17');
console.log(second.load('operation'));
console.log(first.load('operation'));`, localRuntime)
present('serverless-reuse', 3, `let currentUser;
async function handler(event) {
  if (event.user !== undefined) currentUser = event.user;
  await 0;
  return currentUser;
}
(async () => {
  console.log(await handler({ user: 'Ada' }));
  console.log(await handler({}));
})();`, localRuntime)
present('serverless-reuse', 4, `let authoritative = 'old';
const cache = new Map();
async function handler() {
  if (!cache.has('item')) cache.set('item', authoritative);
  return cache.get('item');
}
(async () => {
  console.log(await handler());
  authoritative = 'new';
  console.log(await handler());
})();`, localRuntime)
present('serverless-reuse', 5, `function createInstance() {
  console.log('create client');
  const client = { read: async id => id };
  return async function handler(event) {
    const request = { id: event.id };
    return client.read(request.id);
  };
}
const first = createInstance();
(async () => {
  console.log(await first({ id: 'A' }));
  console.log(await first({ id: 'B' }));
  const second = createInstance();
  console.log(await second({ id: 'C' }));
})();`, localRuntime)

present('serverless-retry', 1, `const payments = {
  async charge(id) { console.log('charge', id); }
};
async function handler(event) {
  await payments.charge(event.paymentId);
}
const event = { operationId: 'op-17', paymentId: 'payment-17' };
(async () => {
  await handler(event);
  await handler(event);
})();`, localRuntime)
present('serverless-retry', 2, `const providerKeys = new Set();
async function chargeOnce(key) {
  if (providerKeys.has(key)) return console.log('duplicate', key);
  providerKeys.add(key);
  console.log('charge', key);
}
async function handler(event) {
  await chargeOnce(event.invocationId);
}
(async () => {
  await handler({ operationId: 'op-17', invocationId: 'attempt-a' });
  await handler({ operationId: 'op-17', invocationId: 'attempt-b' });
})();`, localRuntime)
present('serverless-retry', 3, `const policy = { maxAttempts: 3, failureDestination: 'failed-jobs' };
async function handler() { throw new Error('invalid payload'); }
(async () => {
  for (let attempt = 1; attempt <= policy.maxAttempts; attempt++) {
    try {
      console.log('attempt', attempt);
      await handler();
      return;
    } catch (error) {
      if (attempt === policy.maxAttempts) console.log(policy.failureDestination);
    }
  }
})();`, localRuntime)
present('serverless-retry', 4, `const seen = new Set();
let effects = 0;
async function applyEffect() { effects += 1; }
async function handler(id) {
  if (seen.has(id)) return;
  await applyEffect();
  throw new Error('crash before marker');
  seen.add(id);
}
(async () => {
  for (let attempt = 0; attempt < 2; attempt++) {
    try { await handler('op-17'); }
    catch (error) { console.log(error.message); }
  }
  console.log('effects', effects);
})();`, localRuntime)
present('serverless-retry', 5, `async function applyRequiredWork() {
  await new Promise(resolve => setImmediate(resolve));
  console.log('effect');
}
async function handler() {
  applyRequiredWork();
  return 'accepted';
}
(async () => {
  console.log(await handler());
})();`, localRuntime)

present('cache-aside', 1, `const cache = new Map();
let databasePrice = 10;
async function readProduct() {
  if (cache.has('product')) return cache.get('product');
  cache.set('product', databasePrice);
  return databasePrice;
}
(async () => {
  console.log(await readProduct());
  databasePrice = 20;
  console.log(await readProduct());
})();`, localRuntime)
present('cache-aside', 2, `const cache = { get: async () => { throw new Error('cache unavailable'); } };
const database = { read: async () => 'product exists' };
async function readProduct() {
  const hit = await cache.get('product');
  return hit ?? database.read('product');
}
readProduct().then(console.log, error => console.log(error.message));`, localRuntime)
present('cache-aside', 3, `const cache = new Map();
let databaseReads = 0;
async function databaseRead() {
  databaseReads += 1;
  await 0;
  return 'product';
}
async function readProduct() {
  if (cache.has('key')) return cache.get('key');
  const value = await databaseRead();
  cache.set('key', value);
  return value;
}
Promise.all(Array.from({ length: 5 }, () => readProduct()))
  .then(() => console.log('database reads', databaseReads));`, localRuntime)
present('cache-aside', 4, `let source = 10;
let cache;
let finishRead;
async function fill() {
  const snapshot = source;
  await new Promise(resolve => { finishRead = resolve; });
  cache = snapshot;
}
const pending = fill();
source = 20;
cache = undefined;
finishRead();
pending.then(() => console.log('source', source, 'cache', cache));`, localRuntime)
present('cache-aside', 5, `async function readProduct(id) {
  const hit = await cache.get(id);
  if (hit !== null) return hit;
  const product = await database.read(id);
  await cache.set(id, product);
  return product;
}`, 'Illustrative adapters · cache.get returns an object or null, or rejects; database.read returns source data; cache.set has no automatic write invalidation')

addFoundationCases({ cases, scenario })
addIntermediateCases({ cases, scenario })
addRevisedFoundationCases({ cases, scenario })
addFoundationPresentations(scenarioCases)
addRevisedFoundationPresentations(scenarioCases)
addIntermediatePresentations(scenarioCases)

// These slots assess materially different decisions from the old generated forms.
// Keep old IDs available for migration, but do not attribute old attempts to the
// new objective. Other cases retain their equivalent learning-objective IDs.
export const scenarioReplacements = {
  'closures-4': 'Observe a captured binding changed through a setter, rather than only independent immutable role requirements.',
  'closures-5': 'Distinguish per-call parameter bindings from a shared mutable captured policy object.',
  'object-spread-4': 'Track source nested-reference replacement after a shallow copy.',
  'object-spread-5': 'Track explicit copying of a second level while a deeper object remains shared.',
  'retry-safety-4': 'Reconcile an authoritative operation-status result, rather than only reasoning from a timeout.',
  'retry-safety-5': 'Evaluate a nested retry budget and attempt amplification.',
  'readiness-liveness-5': 'Apply readiness to bounded deployment draining.',
  'circuit-breaker-4': 'Handle an open circuit with no contract-approved fallback.',
  'circuit-breaker-5': 'Combine a closed breaker with per-call and total deadlines.',
  'cloud-model-4': 'Compare explicit host-versus-application ownership contracts.',
  'cloud-model-5': 'Check concrete job, storage and database integration requirements.',
  'docker-image-4': 'Handle a credential exposure in already distributed image layers.',
  'docker-network-4': 'Recover connections after a service replacement changes its address.',
  'configuration-secrets-4': 'Respond to a live credential exposed through retained diagnostics.',
  'ssh-operations-4': 'Verify a replacement host key independently of user authentication.',
  'event-contract-4': 'Plan a versioned event schema rollout with overlapping consumers.',
  'serverless-reuse-4': 'Evaluate freshness of a warm process-local cache after source changes.',
  'serverless-retry-4': 'Analyze the non-atomic effect-to-marker failure window.',
  'serverless-retry-5': 'Tie success to required work under a runtime freeze boundary.',
  'cache-aside-4': 'Analyze an old in-flight fill repopulating a cache after invalidation.',
  'graceful-shutdown-5': 'Share a cleanup operation and its failure outcome across repeated signals.'
}

// The draining replacement also exercises the deployment-shutdown requirements.
scenarioCases['readiness-liveness'][4].requirements = ['R143', 'R112', 'R065']

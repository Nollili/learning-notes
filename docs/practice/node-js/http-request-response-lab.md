# Standalone HTTP playground: pure Node → Express → NestJS

## Start here: one small app, three implementations

**Start from an empty directory. This lab has no dependency on the main course project, the log analyzer or any completed mentoring assignment.** You will build a tiny in-memory notes API, call it from a terminal client, deliberately break it and repair it. No frontend, database, Docker, cloud account or authentication system is needed.

First write the server using only `node:http`. Then implement the same observable behavior with Express. Finally implement it with NestJS. Keep each version runnable so you can compare them. **The API stays the same; the server implementation changes.**

This is an assignment, not a supplied solution. You write the server, client, checks and learning-log observations. Work through one checkpoint at a time; do not build all the layers before making your first request.

The linked oral-practice sections are references you can open when stuck, not prerequisites you must complete first:

- [Express routing and middleware](../../node-js/tech-check/oral-practice.md#express-routing-and-middleware)
- [Express errors](../../node-js/tech-check/oral-practice.md#express-errors)
- [Express application design](../../node-js/tech-check/oral-practice.md#express-application-design)

## Your standalone workspace

Create a new `http-playground/` directory in your study workspace. Keep it independent of other apps. Suggested structure as the lab grows:

```text
http-playground/
  native/                 # node:http implementation, .mjs files
  express/                # Express implementation, .mjs files
  nest/                   # standard Nest TypeScript project
  client/                 # shared fetch client and checks, .mjs files
  docs/learning-log.md     # your own predictions and observations
```

Use Node.js 24 and record `node --version` in your log. Record installed framework versions too. These instructions use **Express 5**; Express 4 does not automatically forward rejected route-handler promises in the same way.

Create directories only as you reach their phase. In `native/`, use `npm init -y` and create `server.mjs`; no framework dependency is needed. In `express/`, use `npm init -y` and `npm install express@5`. When you reach Nest, run the following from the playground root:

```bash
npx @nestjs/cli@11 new nest --package-manager npm --skip-git
```

Use `.mjs` for your native/Express/client files, so they do not depend on a surrounding `package.json` module setting. Keep the Nest template's TypeScript/build configuration. Do not copy the main course app, dependencies, configuration or database setup.

Run one server at a time on `127.0.0.1:3000`. Use a second terminal for curl or the client. A normal phase starts with an empty in-memory store; restarting loses notes. That is intentional.

## Your learning loop

For every checkpoint below, predict before running and add a short entry to your own `docs/learning-log.md`:

1. **Build:** What behavior did you add? Which command checks it?
2. **Why:** Why this API, middleware, boundary or framework feature?
3. **Break:** Cause one listed failure. Record the request, terminal output, status, headers and body where relevant.
4. **Repair:** Make a small fix and rerun the same check.
5. **Recall:** The next day, explain the decision without notes; then check what you forgot.

**A repaired failure you can explain is the goal.** You do not need a polished UI or a large architecture. Experiments marked “stretch” can wait until the basic version works.

## The shared API contract

Implement routes gradually. In the finished versions, successful responses must agree across all three servers.

| Request | Expected response |
| --- | --- |
| `GET /health` | 200 JSON: `{"ok":true}` |
| `GET /hello` | 200 plain text: `Hello, stranger!` |
| `GET /hello?name=Anna` | 200 plain text: `Hello, Anna!` |
| `POST /greet` with `{"name":"Anna"}` | 200 JSON: `{"message":"Hello, Anna!"}` |
| `GET /notes` | 200 JSON array, initially `[]` |
| `POST /notes` with `{"title":"First","text":"Hello"}` | 201 JSON: the created note; `Location: /notes/<id>` |
| `GET /notes/:id` | 200 JSON: the note; 404 if missing |
| `GET /notes?limit=2` | 200 JSON: the first two notes in insertion order |
| `PATCH /notes/:id` with `{"title":"Updated"}` | 200 JSON: the updated note; retain its text and id |
| `DELETE /notes/:id` | 204 with no body; 404 if missing |
| `GET /via-server` | 200 JSON: `{"upstreamOk":true}` after an internal HTTP call succeeds |
| An unknown method/path, e.g. `GET /missing` or `POST /health` | 404 JSON: `{"error":"NOT_FOUND"}` |

Generate ids on the server as strings. Their format is your choice; never hardcode a returned id in the client. A note contains exactly `id`, `title` and `text`. An existing note with unchanged data should have the same id in every later response from that running app.

### Input and error rules

Keep these rules explicit so you know what “broken” means:

- Successful JSON responses use media type `application/json`; text greetings use `text/plain`. A charset parameter is allowed. Check media types rather than requiring identical header strings. A 204 response has no body and needs no content type.
- Names and titles are non-empty strings after trimming. A title has at most 80 characters. `text` is a string with at most 500 characters and may be empty; retain its contents as supplied. For `/hello`, an absent or blank name means `stranger`.
- Body values must be non-null JSON objects, not arrays or primitives. `/greet` accepts exactly `name`; note creation accepts exactly `title` and `text`; PATCH accepts one or both note fields and must include at least one. Reject unknown fields, including client-supplied `id`, `ownerId` or `role`.
- `limit`, when supplied, must be one decimal integer from 1 to 10. Reject `0`, `-1`, `2junk`, repeated values and bracket-shaped values. An omitted limit means all notes. This lab accepts no other query keys on `/notes`.
- A JSON body is required for POST `/greet`, POST `/notes` and PATCH `/notes/:id`. Accept `application/json` with optional parameters. Reject unsupported/missing content type with 415 and `{"error":"UNSUPPORTED_MEDIA_TYPE"}`.
- Empty or malformed JSON gets 400 and `{"error":"INVALID_JSON"}`. Well-formed JSON with invalid shape or fields gets 400 and `{"error":"VALIDATION_ERROR"}`. JSON parsing does not establish that input is valid.
- A missing note or unmatched route gets 404 and `{"error":"NOT_FOUND"}`. Unexpected application failures get 500 and `{"error":"INTERNAL_ERROR"}`. Keep the detailed error and stack in server logs.
- On JSON-writing routes, check media type, JSON syntax and input shape before checking whether the note exists. The malformed-JSON checks use otherwise valid content type; the missing-note checks use otherwise valid input.

These are local teaching rules, not a complete production API specification. Only use small local bodies initially. Do the bounded-body stretch experiment before treating your reader as suitable for larger inputs.

## Phase A — Pure Node: see what a server actually does

### A1. Create, listen, request, respond

Build only `GET /health` and the fallback 404 with `createServer` from `node:http`.

Use `res.statusCode` or `res.writeHead()` to set the status, set the content type, serialize objects with `JSON.stringify()` and finish each response with `res.end()`. **Express helpers such as `res.status()` and `res.json()` are not part of native Node HTTP.**

Start with `node native/server.mjs` from the playground root. In another terminal:

```bash
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/missing
curl -i -X POST http://127.0.0.1:3000/health
```

Check status, content type and body. Predict before changing code:

- Remove `listen()`: does creating a server object make it accept requests?
- Remove `res.end()` on one branch. Use `curl --max-time 2` to observe a hanging request, then repair it.
- Send an error body but leave the default status. What status does the client actually receive?
- Finish a successful response but continue into the fallback branch. Observe the duplicate-response failure; stop that control path and repair it.

Do one failure at a time. Restart the process if an experiment crashes it.

### A2. Path and query are different inputs

Add `/hello` and `/greet`. For native routing, parse `req.url` with `new URL` and a fixed local base URL. Match the method and `pathname`, not the complete string including query parameters.

```bash
curl -i 'http://127.0.0.1:3000/hello?name=Anna'
curl -i http://127.0.0.1:3000/greet -H 'Content-Type: application/json' -d '{"name":"Anna"}'
curl -i http://127.0.0.1:3000/greet -H 'Content-Type: application/json' -d '{}'
curl -i http://127.0.0.1:3000/greet -H 'Content-Type: application/json' -d '{broken'
curl -i http://127.0.0.1:3000/greet -H 'Content-Type: text/plain' -d 'Anna'
```

Read the incoming body stream before parsing it. You may collect buffers with `for await...of`, combine them and decode UTF-8 once. Keep stream reading and parsing inside an owned error path. Do not assume one incoming chunk contains a complete body or complete multibyte character.

Break: compare `req.url` directly with `'/hello'`, then send a query. Separately, omit the JSON parse or throw a parsing error without catching it. Repair both. Explain why returning from a body callback would not return its value from the surrounding request handler.

### A3. Make an actual tiny app: notes in memory

Add create, list, lookup, patch and delete from the contract. An array or `Map` is enough. Create two notes, save their returned ids, and use those ids in later requests.

```bash
curl -i http://127.0.0.1:3000/notes -H 'Content-Type: application/json' -d '{"title":"First","text":"Hello"}'
curl -i 'http://127.0.0.1:3000/notes?limit=2'
```

Use your actual returned id in place of `ID`:

```bash
curl -i http://127.0.0.1:3000/notes/ID
curl -i -X PATCH http://127.0.0.1:3000/notes/ID -H 'Content-Type: application/json' -d '{"title":"Updated"}'
curl -i -X DELETE http://127.0.0.1:3000/notes/ID
```

Break: accept `limit=2junk` through a permissive conversion; accept `ownerId` by copying the entire body; send JSON with a 204. Restore the contract after observing each mistake. Repeat a DELETE and predict the second response.

### A4. You are also the HTTP client

Write `client/client.mjs` using `fetch`. It should accept a base URL or use the local default, print method/status/content type/body, and run the following small scenario:

1. Check health and read its JSON body.
2. Request a text greeting and read `.text()`.
3. POST a greeting with `JSON.stringify()` and the JSON request header.
4. Create two notes; save the returned ids, list them, fetch one, patch it, delete it and verify it is missing.
5. Send invalid JSON, a wrong content type, an invalid name and an unknown route. Check the expected status and safe error body.
6. Read no JSON body for the 204 response.

**Keep this client unchanged during the framework rewrites.** Add simple assertions with `node:assert/strict` as you understand each check; make failures produce a nonzero exit code. This is a tiny executable check, not a test-framework setup task.

Break: assume `fetch` throws on HTTP 404. Observe that it produces a Response with `ok === false`. Then stop the server: observe the rejected fetch and absence of an HTTP response. Distinguish the two in your client. Also try consuming the same response body twice and repair the reader.

Temporarily send JSON with a `text/html` header. Does your content-type assertion catch it even if `.json()` succeeds? Repair the server. Avoid switching off HTTPS certificate checks if you later try an external API; no external API is required here.

### A5. Separate HTTP work from application work

Refactor only after the small app works:

| Boundary | Responsibility in this app |
| --- | --- |
| Request handler / controller | Extract HTTP inputs, call the use case, choose status/headers/body |
| Service | Validate allowed note fields and apply note rules; no `req` or `res` |
| Repository | Store/find/list/update/delete notes in memory; no HTTP status decisions |
| App factory | Assemble dependencies and return a request handler without listening |
| Server entry | Validate config, start listening, handle startup errors and shutdown |

Export a factory such as `createHandler({ repository })`; the exact name is your choice. Create fresh store state for each app instance. Supply dependencies explicitly rather than importing a hidden process-wide mutable store. A service may be shared, but it must not store the current request or actor on itself.

Create `NotFoundError` and `ValidationError` classes or equivalent explicit domain errors. Map them to HTTP at the boundary. When adding context to a dependency failure, preserve the original error with `cause`; log the chain internally, return only the safe generic error. Do not identify errors by matching human-readable message text.

Check without listening: make two app/service instances with separate repositories, create a note through one and confirm the other remains empty. Inject a repository whose lookup rejects and verify the service reports a dependency failure. Invoke the service without constructing any HTTP request.

Break: move status codes into the repository or duplicate the title rule in several layers. Refactor back to one owner per rule. Explain why a request id or current user should not live on a shared service property.

### A6. One handler can be both server and client

Implement `GET /via-server`. In its handler, fetch your running server's `/health`, check `response.ok`, parse the JSON, then send `{"upstreamOk":true}` to the original caller. Use the configured port, so this still works when `PORT` changes.

If the inner request fails, returns an HTTP failure, invalid JSON or a body other than the expected `{ ok: true }`, send 502 and `{"error":"UPSTREAM_UNAVAILABLE"}`. Give the inner fetch a two-second timeout. For a failure experiment, temporarily point it at port 3999 with no server there, and separately point it at `/missing` to observe a received HTTP 404.

```text
client/client.mjs --> /via-server handler --> /health handler
                  <--                    <--
```

Label the two requests and two responses yourself. Explain why waiting for the inner fetch does not block the same process from answering `/health`. Do not point the inner request back at `/via-server`.

## Phase B — Rewrite with Express 5

Stop the native server. Create a fresh Express implementation of the same contract, using your native implementation as a behavioral reference. You may reuse framework-independent service rules; do not copy native response plumbing into Express handlers. Run it with `node express/server.mjs`, then run the unchanged shared client.

### B1. Register routes and send responses

Use `app.get`, `app.post`, `app.patch`, `app.delete`, `req.params`, `req.query`, `req.body`, `res.status`, `res.json` and `res.send`. For plain text, set the media type explicitly. Register a JSON parser before body-dependent routes. Validate the body after parsing; do not rely on syntax alone.

For this small exercise, use the JSON parser with `strict: false` so valid JSON primitives reach your shape validation and receive `VALIDATION_ERROR`, rather than the parser classifying them as invalid JSON. Distinguish an empty raw body from the non-empty JSON text `{}`; use parser verification/raw-body metadata where needed, since some parser paths normalize empty input. The first is `INVALID_JSON`, the second fails field validation. Do not silently let framework defaults change the contract.

Compare the responsibilities directly:

| Native Node | Express |
| --- | --- |
| Set `res.statusCode` or use `res.writeHead()` | `res.status()` |
| Set JSON header, stringify, end | `res.json()` |
| Set text header and end | `res.type('text/plain').send()` |
| Finish with `res.end()` | `res.send()` / `res.json()` already finish the response |

Break: add `res.end()` after `res.json()`, and separately continue executing a second send after the first response. Do not rely on a particular duplicate-end diagnostic: record what your version actually does. Repair the code so exactly one branch completes the response.

### B2. Route parameters, queries and routers

Mount an `express.Router()` at `/notes`. Define its relative note routes there. For `/notes/<id>?limit=2`, inspect `req.params`, `req.query` and `req.body` separately; explain which inputs each contains. Lookup need not use the unrelated limit.

Add a small local diagnostic route `/notes/stats` returning `{ "count": <number> }`. Define it before `/notes/:id`.

Break and repair:

- Put `/:id` before `/stats`; observe `stats` being treated as an id.
- Try `?limit=2&limit=3` and `?limit[x]=2`. Inspect the values and reject them rather than assuming a string.
- Mount the router twice by mistake or duplicate the `/notes` prefix inside it. Compare the effective paths with your intended paths.

Stretch: mount a diagnostic nested router under `/groups/:groupId/notes`, read the parent `groupId`, then remove `mergeParams: true` and compare. Keep this isolated; no group storage or authorization feature is required.

### B3. Middleware order and control flow

Add these steps in an order you can explain: request logger, JSON parser where appropriate, routers, final ordinary 404 handler, final error middleware. Add a request id for logging and return it in `X-Request-Id`; keep it on `req`/`res.locals`, not a shared service field. It need not be included in the response body.

#### Hands-on experiment: move the parser and watch the same request fail

**Do this experiment in code, not just by reading the explanation.** Start from a working version, predict each result, change one thing, restart the server and send exactly the same request. Record observations before looking up the explanation.

Add a temporary `POST /items` diagnostic route to your Express app. Its job is only to return `{ name: req.body.name }` as JSON. For this experiment, deliberately read `req.body.name` directly: do not use optional chaining, a fallback object or your normal validation helper, because those would change the failure you are investigating. Remove the diagnostic route when finished.

Use this exact request in every round:

```bash
curl --max-time 2 -i http://127.0.0.1:3000/items \
  -H 'Content-Type: application/json' \
  -d '{"name":"Notebook"}'
```

Round 1 — establish the working baseline:

1. Register one `express.json({ limit: '16kb' })` parser before `/items`.
2. Log `req.body` immediately before the parser, immediately after it, and at the start of the route. Use temporary ordinary middleware around the parser; each observer must call `next()`.
3. Before sending the request, write your prediction for all three logs, the response status and body.
4. Run the request and record what actually happened.

Round 2 — break the registration order:

1. Move the parser and its after-parser observer below the `/items` route. Keep the error middleware after both.
2. Make sure no other app-level or router-level JSON parser runs before `/items`; otherwise you are not testing the intended broken order.
3. Do not change the route or curl request. Predict `req.body` at the route, whether the after-parser observer will run, and the HTTP result.
4. Restart, send the request and inspect both terminals. Record the error type/message on the server and the actual status/content type/body on the client. A custom error handler may make the body different from Express's default response; do not infer the result from a browser screenshot alone.
5. Ask: did the client send no JSON, or did the server fail to parse it before this handler tried to use it?

Round 3 — repair and prove the cause:

1. Move the parser back before the route. Keep the request and route unchanged.
2. Restart and resend. Compare the logs and response with both previous rounds.
3. State the smallest change that fixed the problem. Explain why adding another `res.end()` or changing the JSON payload would not address the registration-order mistake.

Round 4 — distinguish parsing from validation:

1. Keep the working order and send `{}` instead of the named object. Log the parsed body and response.
2. Send malformed JSON, then send the original JSON with `Content-Type: text/plain`.
3. Explain how these differ from the wrong-order experiment. Reconnect your normal validation and media-type checks, and confirm the stable `/greet` and `/notes` routes still satisfy the contract.

Fill in your own evidence; do not copy predicted answers from the notes:

| Round | My prediction | Body at route / logs reached | Actual status and body | Why it happened |
| --- | --- | --- | --- | --- |
| Parser before route | | | | |
| Parser after route | | | | |
| Order repaired | | | | |
| Correct order, invalid/missing fields | | | | |

Recall the next day: without notes, draw the request's path through registration order and answer **“Before this line reads `req.body`, what has populated it?”** Then recreate and repair the wrong order once more.

#### More one-change experiments

Implement a small synchronous trace experiment: middleware logs `A`, calls `next()`, then logs `C`; its route logs `B` and sends a response. Predict the order before running it. Then add an awaited delay downstream and observe why the original exact log order should not be generalized to all asynchronous handlers.

Use the same predict → working baseline → single break → observe → repair process for each row. Restart where necessary and restore the working code before the next experiment:

| Deliberate change | Send/check | What to record before repairing |
| --- | --- | --- |
| Remove `next()` from the logger | `curl --max-time 2 -i http://127.0.0.1:3000/health` | Last log reached, whether the route ran, and a response versus a client timeout |
| Move the terminal 404 before the notes router | GET `/notes` | Which handler answered and whether the notes handler was reached |
| Put `/notes/:id` before `/notes/stats` | GET `/notes/stats` | The selected route and the value interpreted as `id` |
| Send a response, then call `next()` into a second responder | Call the temporary two-handler route | Client response, later logs/errors and `res.headersSent` |
| Put a second send after the first in the same handler | Call that handler before and after restoring the early return | Whether response completion stopped JavaScript execution |
| Move error middleware before a synchronously throwing route | Call the temporary failing route | Whether your custom error middleware saw the failure; compare with the correctly ordered version |

Remove temporary diagnostic routes and observers after recording the experiments. Rerun the shared client so your final app is repaired rather than a collection of intentionally broken examples.

Explain: `next()` delegates; it does not return from the current function. `res.send()` ends the HTTP response; it does not stop ordinary JavaScript execution.

### B4. Own the error path

Register four-argument error middleware `(err, req, res, next)` after the routes. Map known domain errors to the contract, normalize JSON parser errors, log unexpected detail internally and return the generic 500 body. If `res.headersSent` is true, delegate with `next(err)` rather than sending new JSON. Keep the final ordinary 404 handler separate: no matching route is not automatically an exception.

Create temporary local diagnostic routes, then remove them after the experiments:

| Experiment | What to investigate |
| --- | --- |
| Throw synchronously before sending | Does the error middleware receive it? |
| Await a rejecting service/repository promise in an async handler | Does Express 5 forward the rejection? |
| Start callback-based `readFile` on a missing file | Forward `err` with `next(err)` while you still own the unsent response. |
| Send a response, then throw from an unrelated timer | Does Express catch that detached callback? Does the process survive? |
| Start the rejecting operation but neither return nor await it | Is the failure still part of the handler's promise? |
| Write part of a response, then forward an error | Observe `headersSent`; can you still replace it with a clean JSON error? |

Run potentially crashing experiments one at a time in this disposable local app. Use a short-lived delay, not an interval. Restart afterward and fix the error ownership: return/await relevant promises, explicitly forward callback errors before responding, and avoid detached request work. Do not “repair” this by swallowing uncaught errors globally.

Test 400, 404 and 500 independently. Confirm that no internal stack is sent to the client and a subsequent `/health` still succeeds after handled errors.

### B5. Design for substitution, not more folders

Export `createApp({ repository, config })` without calling `listen()`. Put request extraction/response code in controllers, use-case rules in the service and storage in the repository. Assemble the shared dependencies at startup. Move code only when it creates a responsibility you can explain.

Use a normal memory repository and a tiny fake that rejects a lookup. Inject the fake through app creation and exercise the real HTTP error response. Do not add a public “fail database” endpoint. Create two app instances with separate stores and verify isolation. Import the app module in a short script and verify that it does not bind a port or install process signal handlers.

Break: spread the whole request body into a note so an extra field survives. Repair with field validation/allowlisting. Parsing and TypeScript types do not grant trust. If you discuss `ownerId`, explain that a client header is not authenticated identity; no real authentication is required for this app.

## Phase C — Rewrite with NestJS

Create the separate Nest project only now. Use its standard TypeScript configuration and default Express adapter. **The first version uses no Express; Nest normally uses an HTTP adapter internally.** You are learning Nest conventions, not claiming Nest removes every underlying framework.

Preserve the public contract and shared client. Start with `npm run start:dev` inside `nest/`. Translate behavior incrementally:

| Existing responsibility | Nest exercise |
| --- | --- |
| Route registration/controller | `@Controller`, `@Get`, `@Post`, `@Patch`, `@Delete` |
| Path, query, body, request metadata | `@Param`, `@Query`, `@Body`, headers/request context as needed |
| Service and repository injection | Injectable providers registered in modules; a memory repository behind an explicit provider/token |
| JSON response completion | Return objects from normal controller methods; let Nest serialize/end |
| Explicit status/header | `@HttpCode`, `@Header`; set `Location` from the generated note id |
| Logging/request id | Middleware with correct continuation |
| Domain and unexpected errors | An application-wide exception filter at the HTTP boundary |
| App construction/startup | Separate configured application creation from awaiting `listen()` |

Use normal controller returns rather than switching every route to `@Res()`. For a dynamic Location header you may use `@Res({ passthrough: true })` only to set the header while retaining Nest's normal returned-body handling. Keep HTTP objects out of the service.

Build in the same order: health → hello/greet → notes → validation/errors → via-server → lifecycle. **Nest POST defaults to 201**: set `/greet` to 200 explicitly; note creation remains 201. DELETE must return 204 without a JSON body. Declare text greetings as `text/plain`.

Nest's default parser/error bodies are not this lab's exact contract. Configure its JSON parser so primitives reach shape validation; normalize malformed/empty input and unmatched routes. Check the media type before body validation. Use runtime validation, not just a TypeScript DTO annotation. Keep the domain errors independent of Nest and let the filter map them.

Break and repair:

- Remove `/greet`'s explicit success status and observe 201.
- Remove the controller from its module and observe missing routes.
- Remove a required provider and inspect the startup dependency error.
- Use Nest's default error body temporarily and see your shared client's assertion fail.
- Forget passthrough while combining `@Res()` with a returned body; observe the incomplete or different response and restore one coherent response strategy.

Run the same curl/client checks. Build the Nest project with `npm run build`. Explain which files are Nest conventions, which rules are your application decisions, and why someone familiar with Nest might find those files faster. Do not describe the framework as allowing only one valid architecture.

## Lifecycle checkpoint — apply to all three versions

### Configuration and readiness

Read `PORT` at startup. Default to 3000 only when absent. Accept a full decimal integer from 1 to 65535; reject `0`, empty input, negative values and `3000junk`. Read/validate config before opening resources, pass it explicitly, and keep app factories from opening listeners or registering global signal handlers.

In native Node, `createServer()` creates a server; `server.listen()` starts listening. In Express, `app.listen()` starts listening and returns the server object. Assigning that result to `const server` stores it; there is no later `server()` call.

**Print your own ready message only after listening succeeds.** Native Node and Express can use the listening callback; Nest should await its listening promise. For Express 5's `app.listen` callback, handle a supplied error before declaring readiness; also account for the server error path. Report startup failure and a nonzero exit code without claiming readiness. Avoid duplicate error reporting.

Experiments:

1. Start native on 3000. While it runs, start Express or Nest on the same address/port: observe `EADDRINUSE`, no ready message from the failing app and a nonzero exit status.
2. Stop the first server and start the second successfully.
3. Print ready before successful listening temporarily and observe the false claim under the same port conflict; repair it.
4. Run with invalid config, then a different valid `PORT`; confirm both the client and `/via-server` can use that port.

Port 0 is intentionally rejected by this startup contract. A temporary port-owning check may deliberately bind to port 0 and read the actual assigned port after listening; keep that separate from configured app startup.

### Experiment: startup fails after a fake resource has opened

**A failed startup must release resources it already acquired.** Practise this without a database: build a small fake pool whose only real resource is a referenced interval timer. Do this first in the native entry file, then apply the same ownership rule to Express and Nest startup.

You write the fake resource in its own module. Suggested interface:

| Operation | Behavior you implement |
| --- | --- |
| `openFakePool()` | Log `pool opened`, start a one-second interval that logs `pool tick`, and return an object with an asynchronous `close()` method. |
| `pool.close()` | Clear that interval and log `pool closed`. Repeated calls should be harmless and should not produce duplicate close logs. |

Do not call `.unref()` on the interval: it should keep the process alive until explicitly closed. The interval stands in for an open connection pool; no actual database or network connection is involved. Keep this fake separate from the notes repository.

Round 1 — deliberately leak it:

1. Validate configuration, open the fake pool, then deliberately throw `new Error('Simulated startup failure')` before listening. Use a temporary switch such as `FAIL_AFTER_POOL=1` to enable this fault.
2. Catch and log the startup error and set `process.exitCode = 1`, but deliberately omit `pool.close()` in this round. Do not call `process.exit()`.
3. Before running, predict whether the process exits, whether a ready message appears, and whether more `pool tick` messages appear.
4. Run from the playground root with `FAIL_AFTER_POOL=1 node native/server.mjs`. Observe for a few seconds. Explain why setting a failure exit code did not itself stop the process.
5. Stop this intentionally broken run with Ctrl+C. Its signal handling may close the pool or the process may terminate by default; neither proves the startup-failure path cleaned up on its own.

Round 2 — repair the startup owner:

1. Make startup retain a reference to every successfully acquired resource. On failure, await cleanup of resources that were actually acquired, then finish with a nonzero exit code. Keep the original startup error visible in diagnostics.
2. Rerun the same fault. Confirm `pool closed` appears once, ticks stop, no ready message appears, and the process returns to the shell without a signal or forced exit.
3. Immediately run `echo $?` in that terminal to inspect its unsuccessful exit status.
4. Remove the deliberate throw and start successfully. Confirm the pool remains open while the server is running; close it during ordinary signal-driven shutdown instead. **An unconditional startup `finally` must not close a resource the running app still needs.**

Round 3 — fail at a different stage:

1. Occupy port 3000 with another server. Start this app so it opens the fake pool and then fails while attempting to listen. Confirm the same cleanup runs, with no ready message, and the first server remains usable.
2. Try invalid `PORT` input. Because validation happens first, the fake pool should never open in this case.
3. For Nest, also close any application instance successfully created before the failure. Do not assume closing the app will close a separately created fake pool unless you explicitly gave it that ownership.

Keep cleanup in one idempotent owner shared by startup rollback and normal shutdown; do not install duplicate signal handlers or run cleanup twice for one listen error. Release multiple acquired resources in reverse acquisition order. If cleanup itself fails, report that failure as well without losing the original startup error or skipping cleanup of the remaining resources. Keep the existing shutdown deadline as the upper bound for cleanup.

Record your own evidence:

| Case | Pool opened? | Pool closed? | More ticks? | Ready printed? | Exited naturally / exit code? |
| --- | --- | --- | --- | --- | --- |
| Deliberate failure, cleanup omitted | | | | | |
| Same failure, cleanup repaired | | | | | |
| Listen fails on occupied port | | | | | |
| Invalid config before acquisition | | | | | |
| Successful startup, then normal shutdown | | | | | |

Recall without notes: who owns the fake pool before listening, after successful startup, and after startup failure? Why is `process.exitCode = 1` appropriate only when the owned handles are also released? Remove the fault switch after the experiment, or leave it explicitly disabled by default; the normal shared client must still pass.

### Graceful shutdown with a deadline

Handle `SIGTERM` and local Ctrl+C (`SIGINT`) in the server entry. Stop accepting new work, allow existing work to finish, close owned resources, and cap shutdown at two seconds. Use `server.close()` for native/Express and the appropriate application close operation for Nest. Clear the deadline timer after successful cleanup. Installing a signal handler means you now own arranging process completion.

Add a temporary slow route that waits about one second before responding. Begin a request, signal the server from another terminal, and observe whether it finishes. Then make the wait five seconds and observe your deadline. Log shutdown start/completion without exposing internal data. Treat repeated signals consistently, rather than installing more cleanup work.

Prefer natural completion with `process.exitCode`; use a forced exit only for the exceeded deadline. Explain why a plain `process.exit()` at signal receipt could interrupt the in-flight response. Remember that closing the HTTP listener does not automatically cancel every timer or unrelated operation you created. Remove the slow diagnostic route afterward.

## Small comparison drills after the basic app works

These are short experiments, not extra product features. Keep them out of the stable API contract.

| Drill | Build, break and explain |
| --- | --- |
| PUT versus PATCH | Add PUT replacement for an existing note requiring both fields. Omit `text`: compare it with PATCH, which retains omitted fields. Repeat a create and explain why POST may create another note. |
| Body-size bound | Cap JSON bodies at 16 KiB in all versions; return 413 with `{"error":"BODY_TOO_LARGE"}` and do not process/store the oversized value. Check one small and one oversized request. In native code, count bytes rather than characters and own the remaining stream/error lifecycle. |
| Nested router | Try the parent-param/`mergeParams` experiment from B2. Explain why inherited parameters are different from query parameters. |
| Express 5 wildcard | Try named `/*rest` versus `/{*rest}` in a separate scratch route and compare root-path matching. Keep a plain terminal `app.use` for the final 404. |
| Per-request state | Send two overlapping requests with different `X-Demo-Actor` values and a short awaited delay. Compare a shared mutable service property with explicit operation arguments. This header is demo input, not authentication. Repair the shared-state leak, then remove the diagnostic route. |
| MVC vocabulary | Point to your controllers and note model. Explain why returning JSON does not itself make this a server-rendered MVC app, and why no HTML view layer is needed here. |

## A repeatable check run

Against each implementation, start from an empty store and run `node client/client.mjs`. Extend the checks as routes are introduced. Keep a small evidence table with pass/fail for:

- Text and JSON success responses: method, path, status, content type and body.
- Created note: generated id and Location refer to the same retrievable resource.
- PATCH preserves omitted fields; DELETE has no body; deleted/missing note returns 404.
- Empty/malformed JSON, invalid shapes, unknown fields, repeated queries and invalid limit values.
- Missing/wrong media type and a successful JSON body with a deliberately wrong response media type.
- Safe 500 for an injected dependency failure; subsequent health request still works.
- Both failure modes of `/via-server`: no connection and a received HTTP error.
- App imports without a listener; fresh repositories produce independent state.
- Ready only after successful listening, port conflict, invalid config and bounded shutdown.
- Startup failure after opening the fake pool closes it and exits unsuccessfully without a signal or immediate `process.exit()`.

Inspect headers with curl rather than inferring them from a parsed body. Use the returned ids, avoid timing assertions about exact milliseconds, and restart/reset the store between independent runs.

## Final recall: explain without looking

Explain the following with one example from your own experiments:

1. Sending a request versus registering a route versus sending a response.
2. Node `statusCode`/`writeHead`/`end` versus Express `status`/`json`/`send`.
3. Path parameter, query parameter and body; parsing versus validation.
4. Middleware registration order; `next()` versus `return`; a response ending versus a function returning.
5. Synchronous throw, awaited rejection and detached callback failure.
6. Terminal 404 versus error middleware; safe client error versus internal diagnostics and `cause`.
7. Controller, service and repository; why explicit dependency injection helps you substitute a fake.
8. App construction versus listening; why `const server = app.listen(...)` already starts it.
9. Why the app can be server and client in the same handler.
10. What Nest standardizes and what it still leaves you responsible for.

**You are finished when all three small versions behave consistently and you can explain your repaired failures.** A passing command alone does not replace the explanations. You do not need to complete any other course app to finish this lab.

## References when stuck

- [Express routing and middleware oral practice](../../node-js/tech-check/oral-practice.md#express-routing-and-middleware)
- [Express errors oral practice](../../node-js/tech-check/oral-practice.md#express-errors)
- [Express application design oral practice](../../node-js/tech-check/oral-practice.md#express-application-design)
- [Node HTTP API](https://nodejs.org/api/http.html)
- [Express routing](https://expressjs.com/en/guide/routing.html) and [error handling](https://expressjs.com/en/guide/error-handling.html)
- [Nest first steps](https://docs.nestjs.com/first-steps), [controllers](https://docs.nestjs.com/controllers) and [exception filters](https://docs.nestjs.com/exception-filters)

This is a local learning exercise, not an Autocode submission template. For a separate Autocode task, preserve its scripts and configuration, never modify `src/tests`, and run its required build, test and applicable coverage commands. Do not push repository changes from the mentoring workflow.

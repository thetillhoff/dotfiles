---
name: microservice-architecture
description: >
  Architecture principles for building and evolving a fleet of cooperating
  backend services (ML workers, job processors, API services) around a
  message broker. Use whenever the user is designing a new service,
  splitting a monolith, adding a service to a docker-compose/k8s cluster,
  deciding how services should communicate or share code, wiring up a
  job/queue pipeline, choosing transport between co-located services, or
  building status/health/load reporting for a service fleet. Also use when
  the user complains about services that don't report progress, silent
  failures, duplicated code across services, or idle services wasting
  resources. Triggers on: "microservice", "service architecture", "split
  this service", "add a service", "how should these services talk",
  "shared library vs service", "queue/worker", "service status/health",
  "self-contained service". Also use when checking the stack config of
  each environment for missing or unused keys ("config check"). Also use
  for retry or backoff logic, scrapers, and cron schedules. Also use for any
  authentication or user account design, also in a single app: login,
  passkeys, sessions, tokens, invites, sign-up, roles, locking or disabling
  users.
---

# Microservice Architecture

Principles for a fleet of cooperating backend services behind a broker. Distilled from a real ML-pipeline landscape; written to generalize. Each principle leads with the *why* - apply judgement, don't cargo-cult.

A small serverless app (a few Lambdas, one table, a sweep) is not a fleet. Only the sections "Config check per environment", "Fail loud, fail durably", "Spec discipline", "Operational hygiene" and "Authentication lives in the backend" apply to it. The broker, transport and fleet-status sections do not.

## The two load-bearing rules

**Self-contained services.** A service owns everything it needs to run: its Dockerfile, its dependencies (pinned), its model/assets, its worker loop, and its slice of state. It talks to the rest of the world *only* through explicit contracts - a queue message, an HTTP endpoint, a broker key - never by importing another service's internals or reaching into another service's database. A row in a shared table is not a message either: never signal "do X now" between two services through the database. Use a request to the owner (A calls B, B answers, A uses the answer) or a queue. The test: you can delete every other service, hand this one its inputs, and it still runs and is testable in isolation. Self-containment is what lets you rebuild, redeploy, scale, and reason about one service without holding the whole fleet in your head.

**Shared library for strong overlap, not a shared service.** When 3+ services repeat the same *mechanism* - the queue/poll protocol, wire framing, DB access, status snapshotting - extract it into a shared component they are all **built on** (vendored/copied into each image at build time), not a runtime service they call. This keeps them self-contained (no new network dependency, no new failure mode) while killing duplication. Extract *after* the third copy, not before (YAGNI): two copies are cheaper to maintain than the wrong abstraction. When the shared piece changes, every service rebuilds - that's the cost, and it's acceptable because the alternative (drift between hand-maintained copies) is worse.

These two pull against each other on purpose. Self-containment resists coupling; the shared library resists duplication. The line between them is "is this the same *mechanism* (share it) or the same *idea implemented differently* (leave it)?"

## Uniform contract

Every service exposes the **same surface**: the same job protocol (e.g. `enqueue` → returns id; `poll(id)` → status+result) and the same `status` shape. Uniformity is leverage - the orchestrator, the status UI, and the retry logic treat every service identically, and a new service costs near-zero integration. Resist per-service special-case endpoints; when one service needs a bespoke call, ask whether the uniform contract can carry it instead (a payload field, a batch variant of the standard call).

## Broker-mediated pull, not a call graph

Producers fan work onto per-service queues; each service **pulls from its own queue** autonomously. There is no service-to-service call graph to reason about - the broker holds the queue, the in-flight/running set, and the passed-downstream results. This decouples producers from consumers (add replicas, restart a service, no producer changes), gives natural backpressure (bounded queues), and makes the whole system's load legible in one place (the broker). A stage's result is keyed by `(work-item-id, stage)` so downstream stages read predecessors without re-doing work.

Reserve synchronous service-to-service HTTP for the rare case where a stage genuinely needs another service's answer *inline* - and route it through the same tracked queue path so it still shows up as work (see Observability), rather than a raw call that's invisible to the fleet's status.

## Idempotency and at-least-once

Assume every job can be delivered more than once and retried. Make stage execution **idempotent**: re-firing a completed stage is a no-op; results are keyed so a re-run overwrites cleanly; a successor fires exactly once even under a race. This is what makes retries, restarts, and crash recovery safe instead of corrupting.

## Fail loud, fail durably

The worst failure mode is the **silent degrade**: a stage hits an error, returns an empty result, and the work-item finishes looking successful with missing data. Ban it. On failure:

- **Hard-fail the unit of work** - don't swallow-and-continue. A stalled/errored/timed-out consumer fails the item.
- **Persist the error durably**, not only in ephemeral broker state that expires (a TTL'd job hash is gone by the time the operator looks). Write the failure reason somewhere with the lifetime of the failed state itself, and carry it to where the operator sees the item.
- **Reprocess from a clean state** - a failed item re-enters as if fresh, no half-written partial.

Corollary: distinguish "genuinely no result" (0 detections is a valid answer) from "failed to produce a result" (an error). Encode which one it is; never let them look the same.

## Reconcile un-TTL'd claim markers

Any dedup/claim key - an `enqueued:*` / `locked:*` / `in-flight:*` flag - that has **no TTL** and is cleared only on success will strand work forever when a job is lost: the process dies between claiming and enqueueing, or a worker dies and crash-recovery misses it. The marker lingers, the item shows "in progress" forever, and nothing re-fires it.

Add a **reconciler**: each service periodically re-checks the work *it owns* and resolves stranded markers.

- **Liveness, not timeout.** A marker is stranded iff its result is absent AND no live job will deliver it (not in any queue, not running on a live instance). Correct at any job duration - a legitimately slow job is never falsely reaped, unlike a time-based guess.
- **Grace against races.** A just-created job can momentarily look marker-set-but-not-yet-enqueued. Require the stranded condition to hold across two consecutive passes before acting.
- **Surface as failed**, don't silently retry - the operator sees it and it re-enters cleanly.
- **Deploy fleet-wide.** A reconciler in a shared library only runs in instances actually rebuilt with it; the fix isn't live until the whole fleet is redeployed.

## Backpressure and liveness

Bounded queues + a **liveness deadline** measured as *no progress*, not *slowness*. A slow-but-progressing consumer on a slow machine must never be killed; a genuinely stuck one must be. Reset the timer on any unit of progress; trip only when a consumer makes zero progress against a full buffer for a long, generous interval. Pace each consumer independently so one slow consumer stalls only itself, not the whole pipeline.

For a multi-stage or multi-consumer pass, attribute wall-clock with **per-phase accumulators** so "unaccounted" time gets a name; measure backpressure concretely as **time blocked pushing to a bounded queue**, which pins the bottleneck to the specific downstream consumer that can't keep up.

## Release shared resources on every exit path

A producer that streams to co-located consumers (open sockets, tracked jobs, claimed slots) must release **every** consumer connection on **all** exit paths - success, handled error, and unexpected exception (`try/finally`). Skip it and a crash leaves consumers holding phantom work (a stuck "busy"/running marker) until something else notices. Because a hard kill (SIGKILL/OOM) skips the `finally` too, the **consumer** also needs an idle/liveness timeout to self-release a connection gone silent. Belt (producer `finally`) + suspenders (consumer timeout) - neither alone covers every death.

## Co-location and transport

Let the *deployment topology* pick the transport. If the deployment co-locates a producer and its consumers on the same node (e.g. a daemonset running one full stack per node, one work-item per node at a time), then a network codec (JSON/protobuf over TCP, JPEG-encoding frames) is pure overhead - use a **local transport**: in-process for same-process consumers, a Unix-domain socket or shared memory for same-host separate processes. Don't build cross-node machinery for data that never crosses a node (YAGNI). **Name the invariant** ("consumers are always co-located") in the design so the choice is justified and the reader knows what would have to change to break it.

Match the transport to the data rate, not the fear: at a few frames/second a raw-bytes copy over a local socket is free, and shared memory's slot-pool + cross-process refcount + cleanup complexity buys nothing. Reach for zero-copy only when throughput actually demands it.

## Lazy resources, cheap idle

Expensive resources (models, big caches, connections) load **lazily as singletons** - on first real use, cached thereafter. Do not eagerly warm them at boot on every node: in a fleet where every node runs every service, eager warmup means every model is resident in RAM everywhere forever, even on services that a given node never exercises. An idle service should cost ~nothing. Keep eager warmup only where first-request latency is genuinely critical, and gate it behind a flag so it's a deliberate per-deployment choice, not a default tax. (The loaders are lazy singletons already; "warmup" is just pre-triggering them - so *not* warming is usually a deletion, not new code.)

## Observability: pull is fragile, prefer central state

Status/load reporting is where fleets quietly rot. The naive design - the UI HTTP-polls each service's `/status`, and each service reports its own busyness - has three structural flaws, all of which this landscape hit:

1. **A busy single-threaded service can't answer its own `/status`.** Under a CPU-bound (GIL-holding) burst it misses the poll timeout and shows *unreachable* exactly when it's working hardest.
2. **Sequential probing with per-service timeouts** makes the whole refresh slow and stale; one hung service delays all.
3. **Instantaneous "is the running-set non-empty" misses sub-poll bursts** - a job that starts and finishes between two 2s polls is invisible even though CPU spiked.

Remedies, in order of value:

- **Read fleet state centrally from the broker, not by probing each service.** Queue depth, running set, and activity all already live in the always-responsive broker - read them there in one shot. This eliminates the can't-report-while-busy failure entirely. Use the per-service HTTP call only for what only the service knows (cpu%, memory, version), and degrade gracefully when it times out.
- **"Did something since the last refresh."** Keep a monotonic activity counter per service in the broker (incremented on each job start) and highlight if it changed since the previous poll. This catches sub-poll bursts that an instantaneous running-count misses - and, unlike a fixed TTL "active for N seconds" window, it's keyed to the actual refresh interval instead of a guessed constant. Prefer this counter-diff over a magic-number window.
- **Show load, not just a binary.** CPU% as an interval average (it captures bursts a point sample drops) is a cheap, honest load signal alongside the did-something flag.
- **Probe concurrently** if you must probe at all; bound the cycle by the slowest, not the sum.
- Prefer **push/heartbeat** (`last_active_at`) over pull where you can - "active 3s ago" is more honest than a binary sampled at the wrong instant.

The through-line: **the broker is always up and cheap to query; the busy worker is not.** Derive fleet status from the former.

## HTTP edge alarms (API Gateway in front of a function)

- The built-in `5xx` metric has no status split and no path. A 5xx that the function returns on purpose (a 503 in maintenance mode) leaves `Errors` and `Throttles` at 0 and still alarms.
- Turn on the access log of the stage (path, status, client IP, user agent, integration error). Keep the retention short, because it holds client IPs.
- Alarm on a metric filter of the access log. While maintenance mode is on, the filter ignores 503 and keeps every other 5xx.
- An alarm mail from CloudWatch has no path. For one mail with the cause, a function that reads the log of the alarm window and sends the mail needs a fallback to the plain alarm text, or its own failure silences every alarm.

## `www` redirect for an apex domain

A CNAME alone does not redirect: the browser stays on `www`. Use a proxied `www` record plus a Cloudflare redirect rule (301, query string kept) to the apex. The stack that owns the zone holds both, because a zone allows one redirect ruleset. The token needs the permission "Zone - Single Redirect - Edit". Do this only for a domain that serves a page on its apex.

## State ownership

Each piece of state has exactly one owner; everything else derives or reads through a contract. Don't let two services write the same table or two components cache the same fact - they drift. When you need a fact in two places, pick the owner and have the other read it (or read the broker's shared result), rather than duplicating the write path.

## Authentication lives in the backend

The backend (the service that owns the data) issues, checks and revokes credentials. A frontend or gateway never decides who a user is. It stores the token and forwards it. The backend must refuse an unauthenticated call on its own, with no help from the network.

- Do not let the frontend send a trusted "user id" header. Anyone who reaches the backend can forge it.
- A network boundary (VPN, tailnet, private subnet) is a second layer. It never replaces the check in the backend.
- A service behind an upstream proxy accepts requests only from that upstream, or a caller forges every header that the upstream sets (client address, country). How to check it: `references/auth.md`, "Authorization".
- Every client uses the same endpoints and tokens: the web frontend, a mobile app, a script. A client differs only in where it stores the token.

Read [references/auth.md](references/auth.md) before you design login, passkeys, sessions, invites, account states or roles.

## Config check per environment

One task checks the config of every env (dev, prd, shared) in one run. It is offline: it reads the stack files and needs no credentials. A typo in a namespace (`moswood-app:key`) raises no error and leaves the real key missing until a deploy fails, so the check exists to catch it first.

- **Derive the key list from the code.** Run the real program against mocks with the keys of one stack file, and record every config read. A hand-written table drifts. A key that only one branch reads (a simulated registrar, an optional provider) is then right without a rule.
- **Report both sides, with the full key (`namespace:key`).** `missing` is a key that the code needs. `unused` is a key that nothing reads. Hand a placeholder to a missing required key so one run lists all of them.
- **Skip `unused` when the program stopped early.** The reads after the failure never happened, and every later key would show as unused. Report the failure itself.
- **Name the keys that only a provider reads** (`cloudflare:apiToken`, `aws:allowedAccountIds`). The program never reads them, so list them as required and never as unused.
- **Env-only keys need a list** (`DEV_ONLY`): required on dev, forbidden on prd, also with the value `false`. A secret such as `basicAuth` cannot be switched off with `false`. The reads cannot show this rule, because the program reads the key on every stack.
- **A separate Pulumi project (`shared`) uses the same harness.** Its own `node_modules` holds a second `@pulumi/pulumi` that the mocks do not reach, so resolve that one package from the main project.
- Name the task `check-config` in every repo. Run the file with `tsx`, not a compile step.
- Reference code: `mosswood-app/infra/check-config.ts` and `sendpdf/infra/test/check-config.ts`.

## Spec discipline

Design docs name **contracts** (what must be true) not **mechanisms** (how you happened to build it): "results keyed by (item, stage)", not "Redis key `result:{sha}:{stage}`". A good spec lets someone rebuild the featureset on a different stack; the mechanism lives in code. This keeps the architecture legible as implementations churn. (If a `writing-specs` skill is available, use it for the spec itself.)

## Operational hygiene

- **Rebuild every image that bakes changed shared code - silently running stale is the trap.** A shared library copied into N images (see the two load-bearing rules) means one edit must rebuild all N. Build tooling often *doesn't*: `docker compose up` builds an image only if it's **missing**, never on source change, so an edited shared module keeps running its old version in every already-built image with **no error**. The tell: "I changed the shared code / fixed the bug and nothing happened at runtime" → the image wasn't rebuilt. Make your up/deploy step rebuild-on-change (`compose build` before `up`, a content hash, or per-image stamps), and treat "a shared-lib change had no effect" as an un-rebuilt image until proven otherwise.
- **Keep each service's Dockerfile COPY list in sync with its imports.** A new local/shared module that's imported but never added to the `COPY` lines crashes the service on startup (`ModuleNotFoundError`) - and stays **latent** until something triggers a rebuild, which (per the point above) may be long after the code merged. When you add a module, add its COPY; when a rebuilt image won't boot, check the COPY list before anything else.
- **Pin dependencies.** A floating version is a latent "works on my node" failure and defeats reproducible rebuilds. A lockfile (`npm ci`, `go.sum`) pins; a `^` range in the manifest is fine. Renovate does the bumps.
- **CI checks, no CI deploys.** Run the steps of the local `verify` gate on the Renovate branches, cheapest first, so branch automerge waits on a real status. Deploy from the operator's machine only.
- **Group the Renovate bumps.** Put all non-major updates of one ecosystem into one branch (`groupName`). Each merge to main rebases and retests every open Renovate branch, so ten branches cost ten test runs per merge. A 0.x minor bump is a breaking change: hold such a package with `dependencyDashboardApproval: true` until the code is migrated, or its branch fails on every rebase.
- **Run each slow CI job only when the paths it depends on changed.** This covers e2e and integration tests, per-service test suites, image builds, and any other job that takes minutes. Keep one fast job (compile, unit tests) on every push; the minutes of private repos are limited.
  - List the paths from what the job really reads: its sources, the shared code it imports, its harness scripts, the task runner file and the workflow itself. When a shared library feeds everything (as `lib/` feeds every image), the job has no narrower scope; give it no filter.
  - Skip the job with an `if:` on a changed-files output of the fast job in the same workflow. A branch compares with main, main with the previous push, and a missing base runs the job.
  - Do not use a separate workflow with an `on.push.paths` filter: a build or deploy that waits on the test workflow (`workflow_run`) would not wait on it. A skipped job counts as a success.
  - Reference: `manga-scraper/.github/workflows/test.yaml`.
- **Check the real resources too.** A mocks test proves the code keeps a protection (`retainOnDelete`, PITR, versioning). A read-only `check-protection:<env>` task proves AWS holds it. Keep both.
- **Keep local tool output out of git.** Ignore `docs/superpowers/` (local plans) and `.playwright-mcp/` (browser snapshots), and in `.markdownlintignore` too.
- **Prefer plain/linear build progress in tooling.** Fancy in-place TUI progress renderers mangle into pages of duplicated garbage under some container providers/terminals; a `--progress plain`-style flag gives readable, log-friendly output.
- **One k8s resource per file**, named `<kind>-<name>.yaml`; wire each into the kustomization. Never bundle resources with `---`.
- **Run language runtimes with system deps in containers**, not on the host.
- **Isolate failure domains at the Kustomization/deploy boundary** so one broken service doesn't block unrelated deploys.

## Retries: a 404 is final

- On 404 or 410, give up at once. Record it and try again only on the next scheduled run.
- Exception: the thing is still being created (a new upload, a rollout). Retry on a bounded backoff, and give up when the thing is older than that window.
- Errors that can pass (5xx, timeouts, 429, a dropped connection) keep a backoff schedule with a limit.

## Scheduled jobs: avoid minute 00 and 30

- A job that fetches from an external server does not run at minute 00 or 30: many jobs run then, and the server throttles. Pick another minute, for example `:40`.
- Give two jobs that hit the same target different minutes.
- A time that the user names exactly (a meeting, a report) stays.

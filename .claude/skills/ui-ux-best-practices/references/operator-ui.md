# Operator UIs

An operator tool is not a marketing site. The metric is **decisions per
minute** - how fast the operator gets through the work the system has
surfaced. This inverts several defaults from the sections of SKILL.md.

## Feedback on the control

- **A helper action gives feedback where the operator clicked.** Confirm on the
  control itself (button label → `Adopted ✓` for ~1 s); never scroll the
  viewport to a distant element or move focus off the button. Yanking the scroll
  position or focus mid-task is as disorienting as clearing a typed field - the
  operator loses their place. (A "jump to the thing this affects" is a *separate*,
  explicit navigation action, not a side effect of a helper button.)
- **An action that produces no visible change reads as broken.** If an
  `Apply` / `Adopt` / `Set` can't produce the effect it promises (a no-op edge,
  nothing matched, a value that mathematically changes nothing), give explicit
  feedback or disable the control - silence is indistinguishable from a bug, and
  the operator clicks it again wondering what happened.
- **Informational-with-actions → an info pill, not a hidden button.** When an
  element is primarily information but carries actions, render the info as text
  plus explicit labelled buttons inside it. Don't make the whole element one
  ambiguous click-target - "the pill does something when clicked, but what, and
  where?" is a guessing game.

## Density over whitespace

For consumer UIs, whitespace is breathing room. For operator UIs, whitespace is
wasted scrolling. Pack the page. Every extra scroll costs a decision.

## Information density

- **Every data table sorts by its columns**, in consumer and operator UIs. Rules:
  `design-patterns.md`, "Table / data table".
- **Tables, not cards**, for repeating rows of structured data. Cards are for
  rows that have visual content the eye actually scans (thumbnails, photos,
  mini-charts).
- Multiple pieces per row: short label + value + state pill + tiny action group.
- Group by what the operator triages by, not by data-model layout.
- **One fact, one column. Never pack facts into one line with separators.**
  A line such as `html · every 3000ms · https://…` or
  `Running, 7 re-read, 1 skipped, 0 failed` takes a different shape in every row (a state adds or drops
  parts), so the eye must read each row instead of scanning a column, and
  nothing can be sorted or compared. Give each fact a `<th>` and a cell in
  every row. A fact that does not apply shows `-`, not a sentence. A name with
  one muted line under it (a URL) is the only two-part cell.
- **Show the same columns for every state.** A finished item shows its result
  numbers (`Done`, 308 re-read), not only a timestamp: `last run done - <time>`
  does not say that anything happened.
- **Order the columns by what is read first, not by the data model.** State and
  result numbers come right after the name; static settings (type, interval)
  go last. On a phone only the first two or three columns are on screen, so a
  fixed column order decides what the user sees without scrolling. A table in a
  scroll container needs an `id` so a polled swap can keep its scroll offset.

## Progress & feedback for long actions

**Acknowledge the click instantly on the control.** A button that fires a long
job replaces its label with a working state so the click registers - at minimum a
spinner + present-progressive verb (`Scan` → `⟳ Scanning`), no ellipsis; the
spinner is the "working" signal, the verb names the work.

**Then show the finest signal the job actually produces** - never leave it at
just "in progress":

- Reports a percentage → a progress bar, started at `0%` from the first frame.
  Don't show a spinner that later morphs into a bar - that morph is a flicker.
- Reports stages but no fine number → the stage name + elapsed (`Analysing ·
  0:12`). Don't apologise ("worker hasn't reported yet") - that reads as
  malfunction; a named stage with no bar already means "this stage is opaque".
- Multi-phase runner whose counter resets each phase → render the phase/stage
  chip *alongside* the counter, always, not only as a fallback. Otherwise the bar
  drops 95% → 0% mid-item and reads as a crash.
- Fully opaque → the control's spinner + verb is all there is, and that's fine.
- Several services report the same work → surface the one carrying real detail
  (the worker, not a dispatcher that only knows "busy").
- Steps run in parallel (a DAG, not a chain) → never "step N of M". Show
  "X of Y done" plus one row per running step, each with its own bar. A step
  counter over parallel work makes steps look instant, repeated or skipped.
- An ETA needs a few seconds of measured speed; a percentage does not. Measure
  speed from when the counter starts, not job start (load/decode skews it).

**Don't flicker.** Each visible state persists long enough to read
(~300-500 ms), never flashing one you replace within a blink; if the real number
is already there, show it directly. If it never arrives within a timeout, fall to
an explicit stalled/failed state - don't spin forever.

**Surface failure with the progress, at the top of the detail page.** One polled
fragment renders the latest state: a running header (active stage + elapsed), a
red banner + re-run button on failure, or nothing when idle and healthy. Don't
bury failures on a separate scan/queue page - the user opened the detail page
because something looked wrong.

## Polling

- Poll long-running state (job progress, service/host status) every 1-2 s so the
  user sees nothing is stuck.
- Every polling fragment on a page uses the **same interval** - mixed 2 s / 5 s
  ticks read as broken sync. Offer a `↻ refresh now` button + cadence dropdown
  (`off / 1 / 2 / 5 / 10 / 30 s`), persisted per-page.
- **One poll per region, never nest.** A poll inside an already-polling fragment
  gets rebuilt every swap and can navigate the page away on a transient state
  (symptom: a button flickering every other second). See the **htmx** skill.
- A spinner or progress bar inside a polled fragment must not restart its
  animation each swap (reads as "stuck") - see the htmx "animated-element gotcha"
  (move it outside the swap target, `hx-preserve`, or a global rAF tick).

## Inventory shows only what needs a click

Filter the pending-work table to **actionable** states - `new` + `failed`.
Hide `in_progress` (already visible in the service-status rows), `completed`
(lives on the entity detail page), and `outdated` / `incomplete` (surface via a
state-pill counter: `outdated 3 · incomplete 1`). Keep the full state-counts
pill row (`new 42 · failed 3 · in_progress 7 · completed 118`) as the true
denominator; the table below is the filtered click-list. **Failed rows are
treated as new for retry** - the primary action clears whatever partial state
the last attempt left (cache entries, temp files, db rows) and re-fires
from scratch. No separate "retry" verb.

## Design system specifics

Lock these in early; retroactive consistency is expensive:

- **Scales**: spacing and type come from `layout-and-type.md` and
  `web-implementation.md`. Operator UIs stop the type scale at 32px.
- **Monospace** for paths, hashes, IDs and numbers that change (tabular figures).
- **Fixed decimal places within a column, not just tabular-nums.** `tabular-nums`
  equalizes digit width but not decimal count - `$196.32` next to `$194` still
  misaligns because one string is shorter. Format every value in a numeric
  column to the same fixed number of decimals (`$194.00`, not `$194`).
- **Two state palettes**: one for domain states (analysed / new / failed /
  running), one for traffic-light pills (red / amber / green). Both used
  consistently site-wide.
- **No information conveyed by color alone**: pair every pill with a label or
  icon - numbers are the truth, color is the at-a-glance aid.
- **Tooltips on every badge, pill, and computed metric**: any abbreviated label,
  color-coded chip, percentage, score, or short status word gets a tooltip
  (`design-patterns.md`, "Tooltips"; `title=` does not work on touch) that spells out what it measures and how to read it. If the
  operator has to ask "what does this number mean?", the UI failed.
- **Numbers human-readable, via one shared formatter per unit** - so the user
  builds muscle memory for the shape and no stray format breaks the eye.

## Action vocabulary

Words in the UI are design material. Keep them consistent:

- Action buttons use the verb of what they do. Button says "Merge"; resulting
  toast says "Merged X into Y."
- **A button label names the action, a link label names the destination.**
  "Change payment method" acts, "Payment method" or "View invoices" navigates.
  Elements and styles: SKILL.md section 8.
- **One verb form per action, everywhere.** `Re-analyse` / `↻ re-analyse` /
  `re-analyse` across three pages is three actions to a reader who is scanning.
  Fix the casing and the glyph together, and grep for the label when you change
  it.
- **One heading shape.** Pick `<h1>` = file name (full path muted beneath) or
  `<h1>` = full path, and apply it to all detail pages.
- **A verb-label names a mechanism - re-audit it when the mechanism changes.**
  "Apply" fit while a button re-ran detection; once it only persisted the config
  - the already-previewed result, "Save" is truer. When you change what an
  action *does*, grep its label, hint/tooltip, and nearby comments for the old
  verb and update them together - a stale label mis-teaches the operator.
- Empty states are short, useful sentences ("No proposals at the current
  threshold. Lower the slider or scan more files."), not decoration.

## Keyboard-first

Every routine action (merge, move, next, previous, reject, jump) has a
single-key shortcut. The mouse is for spot-fixes. Tab order matches reading
order. Focus ring visible at all times.

**Exception:** non-reversible actions (delete, clear, drop) never get a bare
single-key shortcut. They go through a confirm prompt that names the target, or
sit behind a modifier chord. Reversible actions live on the hot path; destructive
ones live one extra step away. A delete that only stages (nothing is gone until a
review page submits it, and one key undoes it) is reversible and may have a bare key.

**Key map for a high-volume review tool** (one item after another, many per session):

- **Letters on the home row, strong fingers first.** The most frequent action gets
  an index or middle finger. A pinky key is a last resort. Use a mnemonic letter
  (`K` keep, `D` delete, `T` tags) when the finger allows it.
- **Hotkeys are off in a text field.** Letters type there. `Esc` or `Enter` returns
  to hotkey mode, and the focus returns on its own after a field is filled.
- **Each key has one job.** Do not copy a media-player key (`K` pause, `J` back)
  and give it a second meaning. `Space` stays play or pause.
- **A decision key saves and shows the next item at once.** A separate "next" key
  skips without a decision. A "back" key reopens the previous item in its saved
  state, so every action can change. This replaces a confirm prompt.
- **Digits seek the media** to 0% to 90%. One key jumps by 10%, arrows by seconds.
- **Show the key where the action is** ("Tags (T)"), plus a bottom bar for the
  decision keys and `?` for the full list. A key that is only in the docs does not
  exist.
- **Preload the next two or three items** so that a decision never waits for a
  load. Reaching the end of the queue opens the review page, which lists every
  staged change, deletions first.
- **A queue needs an explicit "reviewed" mark.** A filter on content ("no tags")
  returns an item again when the reviewer decides without adding content. Write a
  flag on every decision and filter on it.

## Motion

High-frequency actions get no animation. A polled fragment is replaced in place,
with no fade or slide. Durations and reduced motion: `motion.md`.

## What to avoid (operator-UI AI-slop tells)

- No purple-to-blue gradients on white. Pick a palette grounded in what the data
  actually is.
- No "Welcome back!" greetings. The operator is at work.
- No engagement-bait copy ("What do you think?"). State facts.
- No false ranges in labels ("0 to ∞ tracks"). Concrete numbers or none.
- No identical card clusters and three-button sections repeated across every page
  - that is layout autopilot, not design.

## Progressive enhancement

The server renders a fully working page first. Dynamic updates (live polling,
in-place swaps) layer on top. If JavaScript fails, the operator can still see and
navigate everything; they just lose the live feedback.

## When in doubt

Two questions, in order:

1. **What is the operator trying to decide on this row?**
2. **What is in their way?**

Everything that does not help answer (1) is a candidate for deletion. Anything
that gets in the way of (2) - extra clicks, scrolling, ambiguous labels, slow
polls - is a regression no matter how it looks.

## Media with analytics: one timeline, not two

A concrete instance of *one authoritative control per value* (SKILL.md section 5). When a media
element (video, audio) is paired with a custom analytics timeline (scene cuts,
tracks, markers), the native `<video>` scrubber and the custom timeline never
line up. **Hide the native control and make the custom timeline the only
seekbar** - one physical timeline, one geometry, alignment by construction.

- Custom controls: play/pause button, current/total time, and a playhead
  positioned over the analytics lanes by `currentTime / duration`, sharing the
  lanes' width so it aligns exactly.
- Click anywhere (a marker or empty track) seeks to that point; the playhead is
  draggable, with a generous hit zone.
- `Space` toggles play/pause (only when focus isn't in a text field).
- **Seek and jump preserve the current play state** - if paused, the target
  stays paused for inspection; if playing, playback continues. Never auto-start
  or auto-stop on navigation; flipping the state fights the user's intent.

## Tunable parameters belong in the UI, not config files

If an algorithm has parameters worth tuning (thresholds, weights, radii), expose
them as knobs in a collapsible panel where the work is - not in env vars or admin
scripts. Whoever tunes sees the effect immediately.

- One row per parameter: enable checkbox + slider with a live value readout.
- Apply runs the *cheapest* recomputation - never a full re-analysis when only
  one stage's inputs changed (see below).
- Defaults cascade: per-item override → global default → hardcoded fallback. The
  same form renders on the item page and the global settings page.
- Spell out each parameter's trade-off next to its row, not in external docs.
- When Apply rebuilds derived data, warn about collateral damage in the button
  hint ("manual merges are lost on re-detect - ids change").

**Each knob: drag + type + reset.** A range slider for coarse motion, a number
input for exact values (synced both ways), and a reset that restores the value at
page load (not zero, not the global default). The slider range must cover the
parameter's natural domain - one capped at 100 for a 0-255 value is a bug.

### Cache the expensive part; recompute the cheap part live

When a tunable result splits into an **expensive stage** (run once) and a
**cheap stage** that depends on the user's knobs, cache the expensive output and
recompute only the cheap stage on each knob change:

- First run does the heavy work once and caches its output; later knob changes
  re-run only the cheap composition against that cache.
- **Share the formula between the live preview and the canonical commit.** Fork
  the math and the preview lies.
- The commit path reuses the same cheap recompute - re-run the expensive stage
  only when *its* own inputs changed or the cache is gone.
- **Tell that they've forked:** preview is instant but commit is slow on the
  same change - the commit is redoing expensive work whose inputs didn't move.
  The cheap path usually already exists (wired into the preview, not the commit).

**Throttle the live preview.** Slider drag fires many events per second; if the
redraw is non-trivial, guard it with `requestAnimationFrame` so at most one DOM
update happens per frame. The math still runs each time; only the paint is
throttled.

## Backend state surfaces on the status page

When the backend supports states beyond up/down (draining, restarting, paused,
version-mismatched, queue-saturated), the status page shows them explicitly. A
draining service that still answers `/status` with `draining: true` reads as a
yellow "draining" pill, not as "OK" (lying) or "unreachable" (also lying).
Operators triage off this page; ambiguity costs minutes.

## Active state outranks a stale terminal state

In a status classifier, a currently-active state (running / in-progress) takes
priority over a prior attempt's terminal state (failed / done). A re-triggered
item that's being reprocessed reads *in-progress*, not the *failed* it was
before. Base "active" on a **live signal** - work actually in flight now (a
pending/running job), not a lingering marker from the last run. Keep the
error/audit log **independent** of the current-state indicator: the log
persists until manually cleared; the state pill reflects now. If the re-run
fails again, the terminal state resurfaces on its own.

## Bulk actions: primary + destructive in one row

When a list page supports both a non-destructive bulk verb (re-run, requeue)
and a destructive one (delete), they sit in the same toolbar with the same
checkbox set:

- Primary action on the left, destructive on the right.
- One counter per button, updated together by a single change listener. Both
  buttons disabled until at least one row is ticked.
- `hx-post` on each button so they hit different endpoints with the same form
  data. The `<form>` itself has no action.

## Selectable list with mixed row states

For a list where some rows are already done and the operator picks from the
remaining ones:

- **Done rows** render a non-interactive glyph (`✓` in the state-ok color). Do
  NOT render a disabled checkbox - it looks like "you forgot to fix this".
- **Actionable rows** render a real `<input type="checkbox">` **default-checked**.
  The operator trims, not opts in row by row.
- **Header-row checkbox** toggles every actionable row at once. Support all
  three states: all-checked, none-checked, `indeterminate` for partial.
- **Live counter** in the action button: "Analyse 7 of 23 new files". Button
  disabled when count is 0.
- **`form="…"` attribute** lets checkbox inputs live inside the data table
  while posting through a `<form>` rendered elsewhere - no need to wrap the
  table.
- **Backend validates submitted keys** against the live truth before acting.
  Never trust the operator's id/path strings verbatim.

## Tree-shaped data in a table: indent, don't decorate

If the data has hierarchy and you're rendering it in a table, use depth-based
`padding-left` on the first column. **Don't** draw the tree with Unicode box
characters (`│ ├── └──`):

- Table cells have padding + line-height between rows. The `│` from row N and
  row N+1 are never continuous - the operator sees broken rungs and assumes the
  rendering is buggy.
- The indent alone communicates depth; the operator reads top-to-bottom anyway.

If you genuinely need connectors, render the whole tree in a `<pre>` block
(monospace, `line-height: 1`), not in a table.

---
name: ui-ux-best-practices
description: >
  UI and UX rules and implementation craft for web, mobile and operator
  interfaces: layout, hierarchy, type, colour and dark mode, feedback, motion,
  forms, multi-step flows, navigation, interface text, accessibility,
  performance, i18n, tables and admin tools. Use when you build or review a
  screen, page, form, component, email or letter layout, or an admin UI,
  dashboard or back-office tool. Triggers on "UX", "usability", "make it look
  good", "build UI", "responsive", "accessibility", "dark mode", "animation",
  "admin UI", "error message". Load brand-design too for colours, fonts, logo,
  favicon, header, new site or link preview. Use alongside frontend-design or
  hallmark for aesthetic direction. NOT for marketing copy, charts (dataviz) or
  HTMX patterns (htmx).
---

# UI & UX Best Practices

Design that gets out of the way. If the user does not have to fight it, it
becomes invisible. Every choice below serves that: reduce effort, remove
surprise, make the next action obvious.

**How to use:** treat the sections as a checklist when building, and as a
critique lens when reviewing. Before shipping, re-scan each section's **bold
lead-ins** - they are the pass/fail gate. For the named theory (Nielsen's 10
heuristics, Tog's principles, Gestalt laws, color schemes, layout patterns)
cite it by name when justifying a decision (`references/frameworks.md`).

Once the interface is built, the accessibility and responsive claims here stop
being advice and become checkable: run the **frontend-verify** skill. It scans
every page at every width in both colour schemes with axe-core and returns
counts, which is the only form of "it is accessible" worth reporting.

Reference files, consulted on demand:

- `references/operator-ui.md` - operator tools: density, tables, long jobs,
  polling, keyboard, bulk actions, tunable parameters.
- `references/interface-text.md` - labels, errors, buttons, form of address.
  Read it before you write any text that a user reads.
- `references/customer-communication.md` - email, PDF letter, invoice, SMS.
- `references/simplicity.md` - Maeda's laws and how to cut a page down.
- `references/frameworks.md` - names of the theory to cite, and the delivery
  models of component libraries.
- `references/design-patterns.md` - per-component conventions (buttons, message
  channels, modals, list sections, tables, radios, tabs, menus, tooltips, empty
  states, loading) and gov-grade form/flow patterns.
- `references/component-behavior.md` - the keyboard/focus/ARIA/dismiss contract
  each interactive widget must satisfy (WAI-ARIA APG). Consult when building or
  reviewing any custom menu, combobox, dialog, tabs, slider, etc. (Choosing a
  component library? The delivery-model taxonomy is in `frameworks.md`.)
- `references/accessibility-wcag.md` - often missed WCAG criteria, their numbers
  and the test procedures.
- `references/strategy.md` - before the screens: planes of decision, lean
  research, goal-directed design, simplify order, scan test, persuasion ethics.
  Read it for a new product, a new flow, or "why do users not get it".
- `references/layout-and-type.md` - spacing scale, grid, type measure, and the
  flow of content and marketing pages. Read it for any new page layout.
- [Modern Web Guidance](https://developer.chrome.com/blog/modern-web-guidance-v1) -
  platform guides with Baseline data for coding agents. Check a new web API there.
- `references/web-implementation.md` - concrete web recipes: responsive images
  (`<picture>`/srcset), modern CSS, named layout recipes, and visual polish
  (shadows, z-index scale, font smoothing).
- `references/motion.md` - framework-agnostic animation: frequency budget, easing
  tokens, durations, enter/exit, stagger, `prefers-reduced-motion`, gestures.
- `references/performance.md` - what to do for LCP, CLS and INP, asset caching,
  budgets.
- `references/color-and-theming.md` - design-token tiers and dark mode.
- `references/mobile-touch.md` - touch targets, thumb zones, hover/pointer
  capability, mobile keyboards (`inputmode`/`enterkeyhint`), viewport & safe-area.
- `references/i18n-rtl.md` - the i18n and RTL choices.
- Logo, favicon, brand colour and font, colour meaning, palette choice, link
  preview images: the **brand-design** skill. Load it together with this one.

## 1. Start with the user, not the screen

Before laying anything out: who is the user, what is their goal, what is the
flow that gets them there? Sketch the **user journey** first; the UI is just the
path. Design each screen around the one thing the user came to do.

- **Progressive disclosure** - ask one thing at a time, not everything at once.
- **A page's lead-in explains in one line, not six.** A wall of explanatory
  prose above the fold pushes the actual task below the fold and reads as
  unfinished, not thorough. Cut it to one sentence and move the rest behind a
  help icon (tooltip or slide-out panel) for whoever wants it.
- **Above vs below the fold** - be deliberate about what is seen without
  scrolling. Put the primary action and value there.
- **Familiar patterns** - do it the way most products do it. Novelty in
  mechanics is a tax; spend it only where it is the point.

## 2. Layout & hierarchy

Guide the eye. A viewer should know where to look first, second, third without
being told. Three levers, applied together:

- **Size & weight** - important things are bigger and bolder.
- **Contrast** - important things stand apart from their surroundings.
- **Spacing** - important things get room; grouping conveys relationship.

Rules of thumb:

- **Whitespace is breathing room**, not wasted space. Do not crowd. Under-design
  before you over-design - shadows, borders, and effects pile up into noise.
- **Strict grid** - align everything to a spacing system (e.g. an 8pt grid).
  Alignment reads as competence; drift reads as sloppy.
- **Proximity** - things that belong together stay together (Gestalt).
- **Cards** to show where a discrete item begins and ends. **Split screens** for
  two items of equal hierarchy. **Grids/tables** for uniform collections.
- **F-pattern** (text-heavy pages) and **Z-pattern** (sparse landing pages)
  match how eyes actually scan - place key elements on those paths.
- **Perspective / flow** - position elements where the flow expects them
  (submit at the end of a form, not the top).
- **Filter, add button and bulk bar sit under the heading of the list, directly above the table.** Never above the heading. Details: `references/design-patterns.md`, "List sections and page sections".
- **Newest and live first** - on a page with a current state and a general part,
  the live data goes on top. Lists of events show the newest entry first. The
  reader acts on what happens now; the general part is reference.
- **A change comes with its total** - show a delta ("+54") next to the value it changes ("1 040"),
  so the reader needs no second page to know where the number stands.
- **Order rows by relation, not by habit** - in a summary, review or checkout list,
  each row sits next to the row it relates to most, so the eye never jumps back.
  Example: pages, print, shipping method, addresses - not pages, shipping, print,
  addresses. Read the list top to bottom and check each neighbour pair. Fewer mental
  jumps is a core goal of every flow that asks for a decision or a payment.

### Sketch the rows in text before you build them

Any arrangement of three or more elements has several defensible forms, and the
words people use for it - "aligned", "at the top", "same size" - describe all of
them equally well. Draw the layout as a box sketch, show it, and let them point
at the one they meant. One question beats rebuilding the same grid three times,
and a picture settles what a paragraph of layout prose cannot:

```text
┌──────────────────────────────┐
│ ← Series name                │
├──────────────┬───────────────┤
│ Chapter 12 ▾ │ via asura ▾   │
├──────────────┼───────────────┤
│ ← Chapter 11 │ Chapter 13 →  │
└──────────────┴───────────────┘
```

Offer the two or three arrangements that genuinely differ, each one whole - a
gallery of near-identical variants asks the reader to do the designing. Where
the request already names one form, or the layout has only one sensible shape (a
lone button, a plain list), build it: a preview of an inevitable result spends a
turn to confirm what both of you already knew.

## 3. Typography

- **Max two font families.** More fragments the page.
- **Type conveys tone** - heavy/bold vs light/sleek, classic vs modern. Pick
  intentionally.
- **Readability first** - generous size, high contrast, comfortable line length.
- Define a **type scale** (sizes, weights, line-heights) and reuse it; do not
  set sizes ad hoc. One lone 15px or 22px reads as drift.
- **Antialias the root** (`-webkit-font-smoothing: antialiased`) - without it,
  text reads heavy on macOS at small sizes. See `references/web-implementation.md`
  for this and other visual-polish CSS.

## 4. Color

- Build a **palette from a scheme**: monochromatic, analogous, complementary,
  split-complementary, triadic, or tetradic. Do not pick colors at random.
- **Color as a tool** - success/warning/error carry meaning; never rely on color
  alone (colorblind users need a second cue: icon, label, shape).
- **Match the hue to the item's meaning.** Amber/yellow reads as *caution*, red
  as *error*, green as *good/active/best*. Don't paint a neutral, purely
  informational chip amber just because it needs to stand out - it reads as a
  warning that isn't one. Use a neutral (gray) as the default "nothing's wrong,
  just info" and reserve the traffic-light hues for real state; the
  best/closest/selected item is green, not amber.
- **Pick the message colour by what the user must do now.** Red is an error:
  something failed and the user must fix it. Amber is a warning: a thing the
  user already started is blocked or at risk. Plain text is a state: nothing is
  wrong. A message that needs no action now gets no colour.
- **Contrast** must pass in **both light and dark mode**. Detect the user's
  system preference and support both - and always verify both; they break
  independently.
- **A theme control has three states: browser setting, light, dark.** The browser
  setting is the default and clears the stored choice. With only light and dark,
  one click stores a choice for good and the visitor cannot return to following
  the browser. Show the current state in the icon and in the `aria-label`.

## 5. Interaction & feedback

Every tap, click, or drag gets a response - a subtle one is usually enough. The
absence of feedback reads as "broken".

- **Immediate acknowledgment** (<~50 ms for the visible reaction). Loading
  spinners for waits, hover/pressed states, success toasts.
- **An editing UI saves each change at once and shows the result where the
  change was made.** No save button to forget. A change that did not reach the
  server gets a visible mark with words ("noch nicht gespeichert"), never colour
  alone, and a copy in `localStorage` that is written while the user types, so a
  crash loses nothing. After a failure, offer to restore it on the next visit,
  and say when the page changed in the meantime. A login that ended asks for the
  login on the same page and repeats the call: no reload, no lost input.
- **A delete goes to a trash with an undo toast, not behind a "really?" dialog.**
  The exception is a delete that takes more than one item: the dialog lists every
  item (as links) and the button states the count ("8 Seiten löschen"). A new
  item starts hidden, so a half-built page is never public.
- **A pick that destroys the other option takes two steps: select, then confirm.**
  Example: old picture and new picture side by side, a click selects one, a
  confirm button applies. One click must not delete something for good.
- **A setting that has one value per screen size shows all values in one panel
  with a preview per size, side by side,** each with a default. Two panels for
  one setting means that one of them gets forgotten.
- **A state rule sets its colours as a pair, and wins over every other state.**
  Two rules that set the same property compete by specificity, then by source
  order, not by what you meant. A hover or focus rule that sets only the
  background can beat a "selected" rule and leave its text colour behind:
  light text on a light background, and a touch screen keeps the hover after a
  tap. Set text and background together in each state rule, and give the state
  that must win a selector at least as specific as the others, placed after
  them. Test every pair of states (selected + hover, selected + focus,
  disabled + hover), not each state alone.
- **Every error, warning and notice is one component.** One box with one padding,
  one border and radius, and one margin to what is above and below it, in a
  colour per kind (error, warning, notice). A message that touches a button or
  an input, or a page with its own spacing for the same kind of message, is a
  bug. Put the rule on the role or class (`[role=alert]`, `.notice`), never on a
  page or an id, so that a new page cannot differ. Place the message where the
  eye is when the action ends: directly under the control that caused it, never
  far from it. Check every kind of message in a screenshot, next to a button, an
  input and a heading.
- **Clickable things look clickable** - interactive elements must stand out
  (color, emphasis). Links are underlined and blue-ish by convention; do not
  strip the affordance.
- **Icons clarify, not complicate** - keep a text label beside an icon in most
  cases; an icon alone is a guessing game.
- **Every value is labelled** - a number with a unit (duration, timestamp, size,
  count) never stands alone; show what it measures. In a table that's the
  column/row header, and the header names the counted thing, not only the
  measure (`Peak users`, not `Peak`; `Storage (GB)`, not `Storage`); inline or
  in a pill it's a leading noun (`elapsed 19m 35s`,
  `12.4 MB uploaded`). Critical when several same-unit values sit together - a
  bare `1175.3s … 979.8` is unreadable. Render human-readable; never surface a
  raw internal key.
- **Match the message to its channel** - inline (field/section-scoped), transient
  toast (acknowledge a completed action; one at a time, ~3-5 s), banner
  (system-wide state like an outage), modal (blocking decision). Anything that
  needs a user action must persist - never auto-dismiss it. Routing matrix in
  `references/design-patterns.md`.
- **An empty optional setting is a state, not a warning.** Show it as plain
  text with its action. Use amber only when the missing item blocks a thing the
  user already started, and red only for an error. A user who never needs the
  setting must not see an alarm on every visit.
- **Smart defaults** - pre-fill and pre-select the likely choice. Do not
  autoplay media. Defaults must be replaceable.
- **One authoritative control per value** - two widgets representing the same
  underlying value (a timeline, a map extent, a scroll position, paired range
  sliders) drift out of sync. Pick one as the source of truth and derive or
  replace the other.
- **An action shouldn't flip a mode the user set** - navigating, seeking, or
  saving must not silently reset a deliberate choice (theme, playback state,
  sort order, filter, zoom). Preserve it; change it only via an explicit control
  for that mode.
- **A control that changes how the page looks previews the change on the page
  at once, and adds nothing of its own.** Dimmer, theme, font size, density,
  zoom: opening the control must leave the page as it is. A scrim behind the
  panel tints the page before the first drag, so the user judges the setting
  against a skewed page.
  If the panel needs an outside press to close it, keep that backdrop
  transparent. Keep the panel readable at every value.
- **Keyboard shortcuts** for frequent/expert actions; keep them discoverable but
  out of a beginner's way.

## 6. Forms & input

Forms are where users quit. Reduce effort and never punish.

- **Validate per field, inline** - on blur, then on each change once the field
  has an error. Do not wait for submit.
- **Show input constraints before the user types, and mark them live.** A field
  with rules (password policy, username format, length limit) lists every rule
  next to the field from the start. Each rule shows met or unmet as the user
  types, with a marker that changes and not colour alone. A rule the user learns
  only from a rejected submit is a trap. Link the list to the field with
  `aria-describedby`, and keep the server check.
- **An error message names the problem, then the rule or the fix, and stops.**
  "The name has a space. Use only letters, digits and hyphens." Never
  "Invalid" or "Failed" alone, no blame, no internal term.
- **Never clear a field on error.** Losing typed data is the fastest way to lose
  a user.
- **Accessible label on every input** (not placeholder-as-label). Placeholder
  text is a hint, not a substitute for a label.
- **Recognition over recall** - offer suggestions, autocomplete, and pickers
  instead of a blank box the user must fill from memory.
- **Clear call-to-action**: verb + noun ("Submit form", "Create account"), not a
  bare "Submit" or "OK".
- **Disable submit after the click.** Swap the button to a working state on
  submit so an impatient user can't fire it twice - a double-submit creates
  duplicate records or double charges. (This is a microinteraction: trigger →
  rule → feedback; see the anatomy in `references/frameworks.md`.)
- **Mark the minority.** If most fields are required, mark the *optional* ones;
  if most are optional, mark the *required* ones - never both.
- **An asterisk needs a legend.** A form that marks required fields with `*`
  shows "* Required field" once, before the first field. Hide the asterisk from
  screen readers (`aria-hidden`) and set `aria-required` on the input.
- **Same element, same look, on every page.** All form elements of one type on
  a page (checkboxes, radios, text inputs, selects) have the same size, font,
  gap to the label and outer spacing. Render them from one helper or one CSS
  class. A broad selector such as `.field input` also hits a checkbox inside
  that wrapper and changes its size; scope it (`.field > input`) and measure
  the rendered boxes to confirm.
- **Error summary for anything long or high-stakes.** On a failed submit, list
  every error in a box at the top, each linking to its field, *and* show the
  inline message per field; move focus to the summary. The single biggest
  form-a11y upgrade beyond inline validation.
- **One thing per page** for important flows - a single question per page beats a
  wall of fields. See the gov-grade flow patterns (error summary, check-answers,
  confirmation, task list, field-type inputs) in `references/design-patterns.md`.

### Interface text

Read `references/interface-text.md` before you write labels, hints, errors,
buttons or notices.

## 7. Multi-step flows & progress trackers

A progress tracker shows a fixed path through one linear task (checkout,
onboarding, a long form). It is not a breadcrumb (that's location in a
hierarchy) and not a progress bar (that's loading feedback) - don't mix the
three. For long-job progress bars and spinners, see `references/operator-ui.md`.

- **Warranted only for 3-7 discrete steps.** Fewer than 3 doesn't need a
  tracker; more than 7 is a cognitive-load and abandonment risk - split or cut.
- **"Step X of Y" plus a label per step**, never bare numbers - the count sets
  scope upfront, the label lets the user prepare for what each step needs. Pair
  any step icon with words.
- **Four states, visually distinct and directional**: completed, current
  (exactly one), upcoming, and error. Use connectors/arrows to signal
  direction, not position alone. On error, say what's wrong *and* how to fix it
  - don't just paint the step red.
- **Gate forward, free backward.** Validate a step before advancing; block
  skipping incomplete required steps, but always allow revisiting completed
  ones, going back, and saving progress. Never lock the user in.
- **Order easiest-first** to build momentum; defer the highest-effort step
  (e.g. payment) to last, and group related fields within a step.
- **Orientation**: horizontal on desktop (following the language's reading
  direction), vertical for narrow/mobile layouts or long step labels. Compact
  mobile fallback is a "Step X of Y" line or a thin top bar.
- **Expose step count and current step programmatically**, not by color or
  position alone - screen-reader users need it too. A `disabled` step isn't
  announced by assistive tech, so never use `disabled` to convey meaning a user
  must read.
- Strip competing nav during the flow, and add a step page-title beneath the
  tracker so position isn't signalled by the tracker alone.
- **End with a check-answers page then a confirmation page** - let the user
  review (with per-row "Change" links) before submit, and confirm what happened
  - what's next after. Never bounce them silently back to a list.
- **Say "Saved" only when the page moves on.** A save that still needs a code,
  a confirmation or another step leads to a screen of its own for that step, with
  no "Saved" notice on the form. The user reads "saved" as "done", and "save
  again to continue" breaks that. A wrong address gets a "Change it" link back.
- **Non-linear, resumable work → a task-list**, not a linear tracker: a landing
  page of sub-tasks tagged Completed / In progress / Cannot start yet. Use it
  when sections can be done in any order across sessions. Details in
  `references/design-patterns.md`.

Server-rendered wizards (each step a fragment swap): see the **htmx** skill.

## 8. Navigation

- **Visible and consistent** - users should always know where they are and how to
  get back. Highlight the current location; use breadcrumbs where depth warrants.
- **A phone menu is one scrolling panel of labelled groups.** Every group is open, with a small group label and a divider between groups; nothing in it needs a second tap to expand (no accordion, no nested dropdown), and the panel scrolls when it is taller than the screen. On a wide screen the same groups may become a row with a dropdown for the account group.
- **Logo in the nav links to home** (expected everywhere; its absence surprises).
- **A link navigates (`<a>`), a button acts (`<button>`).** The element follows
  the behaviour, the style follows the place.
- **Menu entries and section links look like buttons, with an icon before the
  text.** They stay `<a>` links. The open page is filled (`aria-current="page"`).
  Links in running prose and in table cells look like links.
- **The way back is one button-styled link above the heading**, with an arrow
  icon (`Back to <parent>`), the same on every page.
- **User control & freedom** - always provide undo, cancel, and a clear exit.
- **Nav label == page title == `<h1>`, the same string.** A nav word that changes
  on arrival ("Rules" → "Compare admission rules") teaches
  nothing and blocks recall: the user cannot search their memory, the browser
  history, or a tab title for a word the nav showed them. Audit it as a set - drift
  accumulates one page at a time and is invisible from inside any single page.
- **Name a page for its content, not its lineage.** Two pages whose link text has
  to gloss the other ("Model overview (per item) →") have failed - rename both to
  what they contain. Delete the old path - no redirect unless the user asks
  for one. A redirect is legacy weight that nobody prunes.
- **The page where work starts deserves a nav entry.** Burying the primary action
  inside a page named for observing it (an Analyse button under "Status") costs a
  click and, worse, hides that the action exists.
- **Group a nav past ~8 items** with separators (for example content | account |
  system), and keep sibling pages adjacent - a tuning page wedged between two
  media pages breaks the group the eye already learned.
- **Two languages need a link, not a menu.** The control goes to the same page in
  the other language and shows the target code (`DE` on the English page). Its
  accessible name starts with that visible code ("DE - Deutsch"), so Label in
  Name holds. A third language brings the menu back.

## 9. Accessibility (non-negotiable)

Target **WCAG 2.2 level AA** - the legal floor almost everywhere. The exact
criteria and numbers live in `references/accessibility-wcag.md`; the load-bearing
ones and the rules below are the day-to-day gate.

- **Semantic HTML** - use the right element for the job; it gives you keyboard
  and screen-reader behavior for free.
- **ARIA labels** where semantics are not enough; **alt text** on every
  meaningful image (empty `alt=""` on purely decorative ones).
- **Label in Name (WCAG)** - a control's visible label text must be contained
  in its accessible name, so a voice-control user saying the visible label
  actually activates it. Don't let an `aria-label` diverge from the visible
  text.
- **Group related controls programmatically, not just visually.** Proximity
  groups them for the eye (Gestalt), but assistive tech needs the association
  too: wrap a set (personal info, payment, consent) in `fieldset`/`legend` or
  an ARIA group. Same rule for a multi-step tracker's step list.
- **Scalable, high-contrast fonts**; respect user zoom and reduced-motion.
- **Hit the numbers**: text contrast ≥ 4.5:1 (≥ 3:1 for large); non-text contrast
  (icons, focus rings, form borders, control boundaries) ≥ 3:1; interactive
  target ≥ 24×24 px (WCAG 2.2); usable at 200% zoom and reflowing at 320 px with
  no horizontal scroll (size in `rem`/`em`, not fixed px).
- **Skip-to-content link** as the first focusable element on nav-heavy pages;
  `autocomplete` tokens on personal-data fields; `<html lang>` set. A focused
  element must never be fully hidden behind a sticky header (WCAG 2.2).
- **Full keyboard navigation** - everything reachable and operable without a
  mouse. Never use `outline: none` without providing a visible replacement.
- **Rich widgets have exact behavior contracts.** A menu, combobox, tabs,
  dialog, or slider each has a required keyboard/focus/ARIA/dismiss behavior
  (WAI-ARIA APG). Don't hand-roll it - use a native element or a headless
  primitive; if you must build one, follow `references/component-behavior.md`.
- **Keep informational text selectable** - ids, paths, hashes, error messages,
  and timestamps must stay copyable. If you disable selection for an interaction
  (e.g. shift-click row range-select), scope `user-select: none` to the
  interactive control only, never a whole container that also holds copyable
  text.

## 10. Design system

Once past a couple of screens, stop deciding the same thing twice. Define once,
reuse everywhere - typography scale, color usage, button styles & states,
spacing, border-radius, animation speed, and shared components (tables, cards,
grids). This is what makes a product feel like one product.

### Customer communication

Email, PDF letter, invoice and SMS are part of the design system. Read
`references/customer-communication.md`.

## 11. Least design necessary

Default to the least design code that does the job. Every element, style, and
effect must earn its place by serving the user's goal; if removing it changes
nothing for the user, remove it.

Be especially skeptical of **AI design slop** - the generated-looking defaults
that pile on because they are easy to add, not because anyone needs them:
gratuitous gradients and glassmorphism, drop shadows on everything, decorative
hero blobs and floating icons, purple-to-pink gradients, emoji-as-feature-icons,
three-column "feature" grids that say nothing, animation for its own sake,
rounded-everything, and copy like "Elevate your workflow". These read as
templated and untrustworthy, and they add cognitive load.

Before shipping any element, ask:

- Does the user's task need this, or does it just fill space?
- Would a plainer version work as well or better?
- Is this here because it is genuinely useful, or because it looked "designed"?

A native control beats a custom one. A plain button beats a styled one when the
plain one communicates the same thing. Restraint is the tell of a real designer;
excess is the tell of a generator. When unsure, cut it.

**Extend the entry point that the user already uses; do not add a second one.** A
new kind of work joins the existing action (the app's "Generate" also makes the
new files), not a button of its own. A page that replaces a native one keeps its
controls, defaults and URL parameters. Two lists or two buttons for one job make
the user guess which comes first.

**A link preview image (`og:image`) or another static brand asset** has its own
rules: what it may show, size, legibility, format and tags. Load the
**brand-design** skill.

To cut an existing page down, follow `references/simplicity.md`.

**Whole numbers by default.** A design value (colour lightness, chroma, hue,
size, spacing, radius, shadow, duration, opacity) is a whole number or a short
step unless a measured need says otherwise. `oklch(43% 0.105 152)` implies a
precision that no eye sees; `oklch(43% 0.1 152)` looks the same. Extra decimals
are invented, add noise to every diff, and make equal values look different.
Round, then prove it: the OKLab distance of old and new colour stays under 0.02
(below that no eye sees it), and each text pair keeps its WCAG contrast. Prefer steps of the type and
spacing scales (`0.875rem` for 14px is one) over fitted values (`1.375rem`).
Exception: a value that is fractional by nature (line-height `1.5`, a fluid
`clamp()`).

---

## 12. Operator UIs

An operator tool (admin UI, queue, dashboard, back office) is measured in
**decisions per minute**. That inverts several defaults above: density beats
whitespace, and every routine action has a key. Read `references/operator-ui.md`
before you build or review one.

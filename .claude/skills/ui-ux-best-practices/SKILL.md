---
name: ui-ux-best-practices
description: >
  Load brand-design too when the work picks colours or fonts, or touches a
  header, page head, new site or app, logo, favicon or link preview.
  Battle-tested UI and UX principles plus implementation craft for any
  user-facing interface - web, mobile, consumer product, or internal operator
  tool. Covers layout, hierarchy, typography, color and theming (palettes,
  design tokens, dark mode), interaction feedback, motion and animation, forms,
  multi-step flows and progress trackers, responsive images (`<picture>`/srcset),
  modern CSS, layout recipes, navigation, accessibility (WCAG, WAI-ARIA
  component behavior), performance (Core Web Vitals), mobile and touch,
  internationalization and RTL, component patterns, and operator-specific
  patterns (density, tables, keyboard-first, decisions-per-minute). Grounded in
  Nielsen's heuristics, Tog's principles, Gestalt laws. Use when building a
  screen, page, form, or component; implementing animation, dark mode, a
  responsive or mobile layout; auditing a UI ("why does this feel off", low
  conversion, accessibility review); stripping AI slop; or building an operator
  tool, admin UI, control panel, queue, dashboard, or back-office tool. Triggers
  on "UX", "usability", "user flow", "make it intuitive", "is this good UI",
  "make it look good", "build UI", "component", "animation", "dark mode",
  "responsive", "accessibility", "admin UI", "control panel", "back office",
  "email template", "letter", "invoice layout", "customer communication".
  Principles-and-implementation layer - invoke alongside frontend-design or
  hallmark for aesthetic direction. NOT for: copy/content (copywriting),
  charts/data viz (dataviz), or HTMX patterns (htmx).
---

# UI & UX Best Practices

Design that gets out of the way. If the user does not have to fight it, it
becomes invisible. Every choice below serves that: reduce effort, remove
surprise, make the next action obvious.

**How to use:** treat the sections as a checklist when building, and as a
critique lens when reviewing. Before shipping, re-scan each section's **bold
lead-ins** - they are the pass/fail gate. For the named theory (Nielsen's 10
heuristics, Tog's principles, Gestalt laws, color schemes, layout patterns)
consult `references/frameworks.md` - cite by name when justifying a decision.

Once the interface is built, the accessibility and responsive claims here stop
being advice and become checkable: run the **frontend-verify** skill. It scans
every page at every width in both colour schemes with axe-core and returns
counts, which is the only form of "it is accessible" worth reporting.

Reference files, consulted on demand:

- `references/frameworks.md` - the named theory (Nielsen, Tog, Gestalt, color
  schemes, microinteraction anatomy, design-system layers + systems to study).
- `references/design-patterns.md` - per-component conventions (buttons, message
  channels, modals, tables, tabs, menus, tooltips, empty states, loading) and
  gov-grade form/flow patterns, distilled from where major design systems agree.
- `references/component-behavior.md` - the keyboard/focus/ARIA/dismiss contract
  each interactive widget must satisfy (WAI-ARIA APG). Consult when building or
  reviewing any custom menu, combobox, dialog, tabs, slider, etc. (Choosing a
  component library? The delivery-model taxonomy is in `frameworks.md`.)
- `references/accessibility-wcag.md` - WCAG POUR, levels, 2.1/2.2 criteria, and
  the exact numbers behind the Accessibility section.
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
- `references/performance.md` - Core Web Vitals (LCP/INP/CLS): what moves each,
  font loading, perceived-performance, budgets.
- `references/color-and-theming.md` - design-token tiers and dark mode.
- `references/mobile-touch.md` - touch targets, thumb zones, hover/pointer
  capability, mobile keyboards (`inputmode`/`enterkeyhint`), viewport & safe-area.
- `references/i18n-rtl.md` - text expansion, RTL mirroring + logical properties,
  locale-aware formatting, script/font coverage.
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
- **Let the control carry the instruction.** Delete lead-in text that a control
  can say itself. A placeholder shows the format (`example.de`), so "enter the
  full name including its ending" goes. A button that names the next step
  ("Continue with example.de", not "Buy domain") shows that nothing is charged
  yet, so "a check costs nothing" goes. Keep the visible label: the placeholder
  is a format hint only.
- **Name the action in plain, positive words.** Say what the user gets:
  "Register a new domain", not "Register a domain nobody owns yet".
- **Never word the product's role as ownership of the user's asset.** "The
  platform becomes its registrar" reads as "the platform owns it". Say who owns
  it and what the product does: "You own it. The platform manages it."
- **Word a prerequisite as the next step, not as a block.** "You'll be asked to
  enter these before you can purchase a domain" supports the user. "A purchase
  cannot start without it" restricts them, and states the same fact.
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
- **Filter, add button and bulk bar sit under the heading of the list, directly above the table.** Never above the heading. Details: `references/design-patterns.md`, "Table / data table".
- **Newest and live first** - on a page with a current state and a general part, the live data goes on top
  and the general information below it. Example: the page of a streamer shows the running stream first, then
  profile, schedule and history. Lists of events show the newest entry first. The reader acts on what is
  happening now; the general part is reference.
- **A change comes with its total** - show a delta ("+54 followers") next to the value it changes ("1 040"),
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
  measure (`Peak viewers`, not `Peak`; `Tips (tokens)`, not `Tips`); inline or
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
  against a skewed page (a dim panel with a 40% scrim looked dimmed at 0).
  If the panel needs an outside press to close it, keep that backdrop
  transparent. Keep the panel readable at every value.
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
- **Keyboard shortcuts** for frequent/expert actions; keep them discoverable but
  out of a beginner's way.

## 6. Forms & input

Forms are where users quit. Reduce effort and never punish.

- **Validate per-input, inline, as they go** - tell the user about a problem on
  the field itself, not only after they hit submit.
- **Show input constraints before the user types, and mark them live.** A field
  with rules (password policy, username format, length limit) lists every rule
  next to the field from the start. Each rule shows met or unmet as the user
  types, with a marker that changes and not colour alone. A rule the user learns
  only from a rejected submit is a trap. Link the list to the field with
  `aria-describedby`, and keep the server check.
- **An error message names the problem, then the rule, and stops.** "Invalid
  domain name. Only letters, digits and hyphens are allowed." Not "Enter a valid
  domain name with its ending, for example example.de. A name uses letters,
  digits and hyphens." Cut every word that the problem and the rule do not need.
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

- **Plain language:** follow ISO 24495-1 (German edition: DIN ISO 24495-1). Not
  "Leichte Sprache" (DIN SPEC 33429), unless the product targets that audience.
- **Sentence rules:** ASD-STE100 for English, tekom "Regelbasiertes Schreiben"
  for German.
- **Address nobody on a website:** no "du", no "Sie", no "you". Name the thing
  ("das Dokument"), give an instruction without a subject ("Bitte erneut
  hochladen."). If a sentence turns unclear that way, keep the form of address
  the project already uses, on every page.
- **Do not talk about the reader in the third person either.** The reader is
  the customer and reads the text. "Die MX-Einträge bleiben beim Kunden" and
  "das Limit, das der Kontoinhaber setzt" address a stranger. Write what the
  product does or what is true ("die MX-Einträge bleiben unverändert", "ein
  selbst gesetztes Limit"). A legal text keeps its defined terms.
- A legal text keeps the wording that a lawyer approved.
- **Say what the system does and what the reader must do. Nothing else.** Check
  each claim against the code path behind it: what is checked, when, and what
  happens on failure. Name a mechanism by what it proves. A code from a mailbox
  proves access to that mailbox: it does not "confirm the address" or "verify
  that you are the owner". Never promise an outcome that the code does not
  enforce. Write the steps in the order in which they happen.
- **One job for each kind of text:**
  - Label: the noun. No verb, no help.
  - Description (between label and control): what the field is for, or its
    format. One sentence. Never repeat the label.
  - Hint (under a control): what applies in the current state. One sentence.
  - Warning: the consequence, placed before the action that it belongs to.
  - Error: what is wrong, in the words of the field, then what to do ("Enter a
    valid phone number."). No blame, no internal term, and never "invalid" or
    "failed" alone.
  - Button: the verb of the action ("Change payment method").
  - Empty state and success: the fact, then the next step.

## 7. Multi-step flows & progress trackers

A progress tracker shows a fixed path through one linear task (checkout,
onboarding, a long form). It is not a breadcrumb (that's location in a
hierarchy) and not a progress bar (that's loading feedback) - don't mix the
three. For loading/long-job progress bars and spinners, see §12 (operator UIs).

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
- **No variables in running prose.** A sentence never carries a value ("This domain is paid with Visa ending 0042"). Show the value as a label and value pair (a `dl` row: "Payment method: Visa ending 0042"), and keep the sentence static. A value is never said twice on one page.
- **A time shows in the time zone of the browser first, and UTC in brackets** ("29 Nov 2026, 21:41 (29 Nov 2026, 20:41 UTC)"). Render it as a `<time datetime>` with the server text as fallback.
- **A list section has a fixed order.** Heading, then the description (one or two static sentences, right under the heading), then the button that adds a new entry (the primary button of the section; an inline form when it needs one or two fields), then the table. The table is always there: an empty list is one row with "No <things> yet." in the table, never a sentence in place of it. Hints about special cases go below the table, and most lists need none. Row actions (Remove, Activate) sit in the last column.
- **Tooltips: hover is not a touch event.** On a device with hover, a tooltip shows on hover and on keyboard focus (`:focus-visible`), above its control (for a large preview of a table row: beside the row, centred on it, with a caret, never over the hovered item or placed by the cursor). On touch it is a toggletip: a tap opens it, it sits in the flow of the page right under its control (never a fixed bar or an overlay that can cover a button), and it closes on the next touch of anything else, on a scroll and on Escape. Do not use `:hover` or `:focus-within` on touch: they stay on after the tap. Keep the ⓘ icon, so the tip can be found. A tooltip inside a label must not toggle the control of the label. Never put essential information in a tooltip. Sources: [Inclusive Components: Tooltips & Toggletips](https://inclusive-components.design/tooltips-toggletips/), [Pearson: Tooltips and Toggletips](https://accessibility.pearson.com/resources/component-library/tooltips-and-toggletips) (the content must not block the content around it), [Primer: Tooltips](https://primer.style/accessibility/tooltips/).
- **Navigation items are buttons with an icon before the text**, not plain links: the menu of the app, the section links of a page, the way back. The item of the page that is open is filled (`aria-current="page"`). Plain links belong in running prose and in table cells.
- **A phone menu is one scrolling panel of labelled groups.** Every group is open, with a small group label and a divider between groups; nothing in it needs a second tap to expand (no accordion, no nested dropdown), and the panel scrolls when it is taller than the screen. On a wide screen the same groups may become a row with a dropdown for the account group.
- **A table that is edited keeps a readable width.** Give the table a minimum width and let it scroll sideways on a phone; do not squeeze the columns. Every control in it is at least 44px high. A field that differs from its saved value is marked yellow, so the user sees that Save is needed. After a save that does not reload the page, the saved fields turn green for a moment, and the saved values become the new baseline.
- **States and kinds are shown in words, never as internal names.** "pending_handles" means nothing to a customer: map every state, origin and type to a short phrase ("Preparing the owner record", "Registered here") in one place, and use it in lists and on detail pages.
- **A button names what happens.** "Delete" is wrong for an action that does not delete now. Say "Let this domain expire" for a cancel at the end of the term, "Remove from the platform" for removal at once, and offer neither while the thing is still being set up (say when it will be possible). The confirm text says the same thing in more words.
- **A radio group is for a choice that the same form submits.** A setting that holds one value (the payment method of a domain) is a label and value pair with a button to add or change it, never a table: a table of one row that is always "current" says nothing. List the other options below only when there are others, each with a "Use ..." button. A real table belongs where there are many entries (all payment methods of the account). A radio plus a separate Change button asks for two steps.
- **A value appears once on a page.** If the section that edits a value shows it (the current payment method), the summary list above does not repeat it.
- **Sections of a long page are set apart**: a rule above each section and room around it, not only a heading. The buttons of an action stand at the left, like every other button of a section; only the single submit button of a short form is centred.
- **A radio or checkbox is vertically centred with its label**, also when the label is two lines.
- **The way back is a button above the heading**, with an arrow icon before its label ("Back to <parent>"). Not a text link below or beside the heading.
- **A link that starts a task or opens a section is a button**, not prose. Buttons of one group go one to a line, equal in width, and full width on a phone.
- **Logo in the nav links to home** (expected everywhere; its absence surprises).
- **User control & freedom** - always provide undo, cancel, and a clear exit.
- **Nav label == page title == `<h1>`, the same string.** A nav word that changes
  on arrival ("Gate" → "New-person gate — compare admission rules") teaches
  nothing and blocks recall: the user cannot search their memory, the browser
  history, or a tab title for a word the nav showed them. Audit it as a set - drift
  accumulates one page at a time and is invisible from inside any single page.
- **Name a page for its content, not its lineage.** Two pages whose link text has
  to gloss the other ("Model overview (per-crop) →") have failed - rename both to
  what they contain. Delete the old path - no redirect unless the user asks
  for one. A redirect is legacy weight that nobody prunes.
- **The page where work starts deserves a nav entry.** Burying the primary action
  inside a page named for observing it (an Analyse button under "Status") costs a
  click and, worse, hides that the action exists.
- **Group a nav past ~8 items** with separators (media | identity | models |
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

### Customer communication: one layout

Every message to a customer (email, PDF letter, invoice, SMS) is part of the
design system, not a string in a handler.

- Build the frame in one place. A message kind passes only its content: subject,
  reason, data. The frame (footer, legal details, contact or report address)
  comes from the shared builder, so no kind can omit it. Make it structural,
  not a convention.
- Use one order in every kind: what the reader must act on (code, amount,
  deadline), then the limit or consequence, then the reason for the message,
  then what to do if it was not them, then the footer.
- Use one term and one phrase for one thing, in mails and on pages. Take a limit
  such as a code lifetime from the same constant as the page.
- Subjects are static per kind and start with the product name. A secret never
  goes in a subject: it shows on a lock screen.
- A business message carries the legal details of the sender that the law asks
  for (company, legal form, seat, register, managing director). A letter holds
  them in the same place as an email. Check the rule of the jurisdiction, for
  example § 35a GmbHG in Germany, and keep the sender a company, not a person.
- A plain-text mail needs no logo and no header line. A PDF letter or an HTML
  mail takes fonts and colors from the same tokens as the product.
- Test each kind for the frame parts (footer, contact address, the first line).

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

**Whole numbers by default.** A design value (colour lightness, chroma, hue,
size, spacing, radius, shadow, duration, opacity) is a whole number or a short
step unless a measured need says otherwise. `oklch(43% 0.105 152)` implies a
precision that no eye sees; `oklch(43% 0.1 152)` looks the same. Extra decimals
are invented, add noise to every diff, and make equal values look different.
Round, then prove it: the OKLab distance of old and new colour stays under 0.02
(below that no eye sees it), and each text pair keeps its WCAG contrast. Prefer steps of the scale
(`0.5rem`, `1rem`, `1.5rem`) over fitted values (`0.875rem`, `1.375rem`).
Exception: a value that is fractional by nature (line-height `1.5`, a fluid
`clamp()`).

---

## 12. Operator UIs

An operator tool is not a marketing site. The metric is **decisions per
minute** - how fast the operator gets through the work the system has
surfaced. This inverts several defaults from the sections above.

### Density over whitespace

For consumer UIs, whitespace is breathing room. For operator UIs, whitespace is
wasted scrolling. Pack the page. Every extra scroll costs a decision.

### Information density

- **Tables, not cards**, for repeating rows of structured data. Cards are for
  rows that have visual content the eye actually scans (thumbnails, photos,
  mini-charts).
- Multiple pieces per row: short label + value + state pill + tiny action group.
- Group by what the operator triages by, not by data-model layout.
- **One fact, one column. Never pack facts into one line with separators.**
  `html · every 3000ms · https://…` and `Running, 7 re-read, 1 skipped, 0 failed
  - started …` take a different shape in every row (a state adds or drops
  parts), so the eye must read each row instead of scanning a column, and
  nothing can be sorted or compared. Give each fact a `<th>` and a cell in
  every row. A fact that does not apply shows `—`, not a sentence. A name with
  one muted line under it (a URL) is the only two-part cell.
- **Show the same columns for every state.** A finished item shows its result
  numbers (`Done`, 308 re-read), not only a timestamp: "last run done - <time>"
  does not say that anything happened.
- **Order the columns by what is read first, not by the data model.** State and
  result numbers come right after the name; static settings (type, interval)
  go last. On a phone only the first two or three columns are on screen, so a
  fixed column order decides what the user sees without scrolling. A table in a
  scroll container needs an `id` so a polled swap can keep its scroll offset.

### Progress & feedback for long actions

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

### Polling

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

### Inventory shows only what needs a click

Filter the pending-work table to **actionable** states - `new` + `failed`.
Hide `in_progress` (already visible in the service-status rows), `completed`
(lives on the entity detail page), and `outdated` / `incomplete` (surface via a
state-pill counter: `outdated 3 · incomplete 1`). Keep the full state-counts
pill row (`new 42 · failed 3 · in_progress 7 · completed 118`) as the true
denominator; the table below is the filtered click-list. **Failed rows are
treated as new for retry** - the primary action clears whatever partial state
the last attempt left (cache entries, temp files, db rows) and re-fires
from scratch. No separate "retry" verb.

### Design system specifics

Lock these in early; retroactive consistency is expensive:

- **Spacing scale**: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 px. Every padding,
  margin, and gap is a multiple of 4.
- **Type scale**: 12 / 14 / 16 / 18 / 24 / 32. Never reach for an intermediate
  size.
- **Two font families**: proportional for prose and UI labels; monospace for
  paths, hashes, IDs, and numeric data that changes (tabular figures).
- **Fixed decimal places within a column, not just tabular-nums.** `tabular-nums`
  equalizes digit width but not decimal count - `$196.32` next to `$194` still
  misaligns because one string is shorter. Format every value in a numeric
  column to the same fixed number of decimals (`$194.00`, not `$194`).
- **Concentric border-radius** on nested rounded elements: outer = inner +
  padding. Skip this and inner cards look bloated.
- **Two state palettes**: one for domain states (analysed / new / failed /
  running), one for traffic-light pills (red / amber / green). Both used
  consistently site-wide.
- **No information conveyed by color alone**: pair every pill with a label or
  icon - numbers are the truth, color is the at-a-glance aid.
- **Tooltips on every badge, pill, and computed metric**: any abbreviated label,
  color-coded chip, percentage, score, or short status word gets a `title="…"`
  (or equivalent) that spells out what it measures and how to read it. If the
  operator has to ask "what does this number mean?", the UI failed.
- **Numbers human-readable, via one shared formatter per unit** - so the user
  builds muscle memory for the shape and no stray format breaks the eye.
- **Auto dark mode from day one**: define colour tokens at `:root` for light,
  override the same tokens inside
  `@media (prefers-color-scheme: dark) { :root { … } }`. Set `color-scheme:
  light` / `dark` on `:root` so native controls follow the theme. Retrofitting
  dark mode later costs far more than building both at once.

### Action vocabulary

Words in the UI are design material. Keep them consistent:

- Action buttons use the verb of what they do. Button says "Merge"; resulting
  toast says "Merged X into Y."
- **A button names an action, never a destination.** "Payment method" says
  where the click goes, "Change payment method" says what it does. Plain
  navigation is a link, not a button. A control that must look like a button and
  only opens a page says so: "Visit X", "View invoices".
- Destructive actions name the target. Not "Delete" - "Delete person Y
  (3 samples)".
- Entity names (track, scene, person, source) stay the same across pages. No
  synonym pile.
- **One verb form per action, everywhere.** `Re-analyse` / `↻ re-analyse` /
  `re-analyse` across three pages is three actions to a reader who is scanning.
  Fix the casing and the glyph together, and grep for the label when you change
  it.
- **One shape per navigational move.** "Go up to the list" is a button in the page
  nav row on every page, or muted text on every page - not one on some and the
  other elsewhere. Same for detail-page headings: pick `<h1>` = file name (with
  the full path muted beneath) or `<h1>` = full path, and apply it to all of them.
- Labels describe the concept, not the value. "Status: Disabled" reads cleanly;
  "Enabled: Disabled" is a contradiction.
- **A verb-label names a mechanism - re-audit it when the mechanism changes.**
  "Apply" fit while a button re-ran detection; once it only persisted the config
  - the already-previewed result, "Save" is truer. When you change what an
  action *does*, grep its label, hint/tooltip, and nearby comments for the old
  verb and update them together - a stale label mis-teaches the operator.
- Empty states are short, useful sentences ("No proposals at the current
  threshold. Lower the slider or scan more files."), not decoration.

### Keyboard-first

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

### Motion budget

High-frequency actions get no animation; rare actions can afford it.

| Element | Duration |
| --- | --- |
| Hover, focus ring, button-press | ≤100 ms or none |
| Dropdown, popover, in-place swap | 150–250 ms |
| Polling refreshes | replace the fragment in place - no fade-in, no slide |
| Onboarding / celebration | only if it helps the operator notice something they would otherwise miss |

`transition: all` is banned. Always specify what transitions.

Respect `prefers-reduced-motion`: reduce durations to ~0 while keeping
opacity/color feedback (which is feedback, not decoration). A progress spinner turns slowly instead of stopping (see `references/motion.md`).

### What to avoid (operator-UI AI-slop tells)

- No purple-to-blue gradients on white. Pick a palette grounded in what the data
  actually is.
- No "Welcome back!" greetings. The operator is at work.
- No engagement-bait copy ("What do you think?"). State facts.
- No false ranges in labels ("0 to ∞ tracks"). Concrete numbers or none.
- No identical card clusters and three-button sections repeated across every page
  - that is layout autopilot, not design.

### Progressive enhancement

The server renders a fully working page first. Dynamic updates (live polling,
in-place swaps) layer on top. If JavaScript fails, the operator can still see and
navigate everything; they just lose the live feedback.

### When in doubt

Two questions, in order:

1. **What is the operator trying to decide on this row?**
2. **What is in their way?**

Everything that does not help answer (1) is a candidate for deletion. Anything
that gets in the way of (2) - extra clicks, scrolling, ambiguous labels, slow
polls - is a regression no matter how it looks.

### Media with analytics: one timeline, not two

A concrete instance of *one authoritative control per value* (§5). When a media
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

### Tunable parameters belong in the UI, not config files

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

#### Cache the expensive part; recompute the cheap part live

When a tunable result splits into an **expensive stage** (run once) and a
**cheap stage** that depends on the user's knobs, cache the expensive output and
recompute only the cheap stage on each knob change:

- First run does the heavy work once and caches its output; later knob changes
  re-run only the cheap composition against that cache.
- **Share the formula between the live preview and the canonical commit.** Fork
  the math and you find out 30 commits later when the user says "the preview
  lied".
- The commit path reuses the same cheap recompute - re-run the expensive stage
  only when *its* own inputs changed or the cache is gone.
- **Tell that they've forked:** preview is instant but commit is slow on the
  same change - the commit is redoing expensive work whose inputs didn't move.
  The cheap path usually already exists (wired into the preview, not the commit).

**Throttle the live preview.** Slider drag fires many events per second; if the
redraw is non-trivial, guard it with `requestAnimationFrame` so at most one DOM
update happens per frame. The math still runs each time; only the paint is
throttled.

### Backend state surfaces on the status page

When the backend supports states beyond up/down (draining, restarting, paused,
version-mismatched, queue-saturated), the status page shows them explicitly. A
draining service that still answers `/status` with `draining: true` reads as a
yellow "draining" pill, not as "OK" (lying) or "unreachable" (also lying).
Operators triage off this page; ambiguity costs minutes.

### Active state outranks a stale terminal state

In a status classifier, a currently-active state (running / in-progress) takes
priority over a prior attempt's terminal state (failed / done). A re-triggered
item that's being reprocessed reads *in-progress*, not the *failed* it was
before. Base "active" on a **live signal** - work actually in flight now (a
pending/running job), not a lingering marker from the last run. Keep the
error/audit log **independent** of the current-state indicator: the log
persists until manually cleared; the state pill reflects now. If the re-run
fails again, the terminal state resurfaces on its own.

### Bulk actions: primary + destructive in one row

When a list page supports both a non-destructive bulk verb (re-run, requeue)
and a destructive one (delete), they sit in the same toolbar with the same
checkbox set:

- Primary action on the left, destructive on the right.
- One counter per button, updated together by a single change listener. Both
  buttons disabled until at least one row is ticked.
- `hx-post` on each button so they hit different endpoints with the same form
  data. The `<form>` itself has no action.

### Selectable list with mixed row states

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

### Tree-shaped data in a table: indent, don't decorate

If the data has hierarchy and you're rendering it in a table, use depth-based
`padding-left` on the first column. **Don't** draw the tree with Unicode box
characters (`│ ├── └──`):

- Table cells have padding + line-height between rows. The `│` from row N and
  row N+1 are never continuous - the operator sees broken rungs and assumes the
  rendering is buggy.
- The indent alone communicates depth; the operator reads top-to-bottom anyway.

If you genuinely need connectors, render the whole tree in a `<pre>` block
(monospace, `line-height: 1`), not in a table.

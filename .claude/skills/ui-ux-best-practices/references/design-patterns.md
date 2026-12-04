# UI Pattern Conventions

Framework-agnostic component and flow conventions, distilled from where the major
design systems **converge** (Atlassian, Fluent 2, Carbon, Primer, Ant, Lightning,
GOV.UK, USWDS). Convergence across 3+ systems is a durable rule, not one vendor's
opinion. Use as a decision reference when building a specific component or flow.

- [Component conventions](#component-conventions) - buttons, messages, modals,
  tables, tabs, menus, tooltips, pagination, empty states, loading.
- [Form & service-design flow patterns](#form--service-design-flow-patterns) -
  gov-grade flows: one-thing-per-page, error summary, check-answers, task list,
  field-type inputs.

## Component conventions

### Buttons & action hierarchy

- **At most one primary/high-emphasis button per view (or per region).** Extra
  primaries dilute hierarchy. Secondary is the workhorse - most buttons should be
  secondary.
- **Emphasis ladder**: primary → secondary → tertiary/ghost → subtle/link, in
  decreasing emphasis. Fill level *is* the emphasis level (filled → outline →
  text). Size signals context (sm/default/lg), **not** importance.
- **3+ actions in one place → collapse the secondary ones into an overflow /
  kebab (`⋯`) menu.** Don't line up five equal buttons.
- **Destructive/danger** is its own variant, reserved for irreversible acts,
  never the default focus, always paired with a confirm step.
- Primary sits **rightmost** in a Western-reading button group; one primary per
  group.
- **Form footer:** Back left, Continue/Save right (space-between). A lone
  submit button is centred, not stretched to the field width.

### Message channel routing (the strongest convergence)

Match **scope + urgency + persistence** to the channel - don't pick by looks:

| Channel | Use when | Persistence |
| --- | --- | --- |
| **Inline message** | Feedback tied to a specific field/section, in context | Persists |
| **Toast / flag** (corner/top, transient) | Acknowledge a *completed user action*, low importance | Auto-dismiss ~3-5 s; **one at a time**; always a manual close too |
| **Notification** (corner, richer) | Longer/complex or app-pushed events, may carry actions | Manual or long auto; set persistent if actionable |
| **Banner** (full-width, top) | *System-level* state (outage, maintenance, data loss); pushes content down, not an overlay | Usually not dismissible; one at a time |
| **Modal** | Message requiring immediate action / blocking decision | Forced choice |

- **Anything that requires a user action must persist - never auto-dismiss it**
  (WCAG 2.2). Toast auto-dismiss is for informational acks only.
- **Banner = system state, never action-feedback.** Don't toast an outage; don't
  banner a "saved ✓".
- **A notice the user must read before the next step goes where they look:**
  an in-flow info panel above the form (not under the submit button, where it
  is only seen after scrolling). After an action, scroll it into view and move
  focus to it. It is a tinted panel with a border, not coloured text.
- **A notice an action makes outdated is removed from the DOM**, not hidden or
  left beside the new one. Two panels that name different values (old and new
  email) contradict each other.
- Fixed status vocabulary: **info / success / warning / error** - reuse
  everywhere, always icon + text (never color alone). Warning = recoverable /
  needs attention; error = failed / blocked.

### Modal / dialog

- **Modal only for a focused must-finish task or a decision needing immediate
  attention** - it's a hard interrupt. Never for content that could be its own
  page or an inline expansion.
- **Keep it single-purpose; never nest or stack modals.**
- **Alert/confirmation dialog** = the subset reserved for potential loss (unsaved
  changes, destructive confirm).
- **Forced-choice "prompt"** (no close icon, must pick) vs a dismissible modal -
  use forced-choice only for genuinely blocking system decisions.
- Dismissal contract: Esc + an explicit footer button always; outside-click
  dismiss for modal only (a non-modal helper dialog like find/replace must *not*
  close on outside-click). **Trap focus while open; return focus to the trigger
  on close.** Primary action rightmost in the footer.

### Table / data table

- **Four distinct states, never one blank box**: loading (skeleton mirroring the
  real layout), empty-first-use, no-results-from-filter, error. Each gets its own
  copy and next-step action. An explicit empty state is mandatory.
- **Every data table sorts by its columns.** Exempt: a matrix (a heatmap, a
  calendar), a table the user edits where the order has a meaning, and columns of
  controls (select, actions).
- **Sort header:** the text is a `<button>` (keyboard, 24px target) and the
  `<th>` carries `aria-sort`. A muted two-way arrow shows at rest, a directional
  arrow on the active column: touch has no hover.
- **Sort cycle:** the natural direction of the column (title ascending, counts
  descending), then the reverse, then the server order. Empty cells stay last,
  and ties keep a stable key (the name).
- **A sort covers the whole set, not what is on screen.** A paged or cut-off
  list sorts on the server, a new sort starts at page 1, and the page links keep
  the sort. Sort in the browser only a table that holds every row. There, keep
  sort and filter outside the node that HTMX swaps, and apply them again.
- **Filters add up, they do not replace each other.** Independent flags (in
  library, completed) combine with AND. Exclusive states of one attribute
  (not started, reading, caught up) combine with OR inside their group. One
  shared filter bar for every list, so the filters do not differ per page.
  A control that changes the group order (an "Online first" checkbox) sits with
  the filter, not in the table.
- **One table for items that differ by state, not one table per state.** Split tables
  force different columns and hide the sort. Put the state in the sort (state first,
  then the chosen column) with a checkbox to turn it off. A cell that does not apply
  shows a dash.
- **Selection surfaces a batch-action bar**; while it's active, disable per-row
  inline actions (Carbon) so the two action scopes don't compete.
- Text left-aligned, numbers right-aligned. Density is a first-class control
  (compact/default/comfortable). Sticky header + pinned first/last column for
  wide/long tables. Pagination bottom-right, integrated. Tables are a
  desktop-density pattern - rethink for mobile.
- **The identity column never wraps; one text column absorbs the width.** Let
  the table size its columns by content (`table-layout: auto`, `white-space:
  nowrap`), give the free-text column `width: 100%; max-width: 0` with
  `overflow: hidden; text-overflow: ellipsis`, and show the full text on the
  detail view or in a tooltip (below). A cell with more lines than fits shows its first line and `...`.
  Column headers may wrap, so the other columns stay narrow.
- **Distinguish rows** with zebra striping or subtle row borders, never color
  alone. **Virtualize** lists beyond ~50 rows (render only what's on screen) to
  keep scrolling at 60fps.

### List sections and page sections

- **A list section has a fixed order.** Heading, then the description (one or two static sentences, right under the heading), then the filter, then the button that adds a new entry (the primary button of the section; an inline form when it needs one or two fields), then the bulk bar, then the table. Filter and button never sit above the heading. The table is always there: an empty list is one row with `No <things> yet.` in the table, never a sentence in place of it. Hints about special cases go below the table, and most lists need none. Row actions (Remove, Activate) sit in the last column.
- **Sections of a long page are set apart**: a rule above each section and room around it, not only a heading. The buttons of an action stand at the left, like every other button of a section; only the single submit button of a short form is centred.
- **A link that starts a task or opens a section looks like a button** (it stays
  an `<a>`), not like prose.
- **Buttons of one group go one to a line**, equal in width, and full width on a
  phone.

### Edit a text in place (a comment, a note)

Two standard forms. Pick by how costly a wrong save is:

- **Locked until Edit**: the text is read-only with an Edit button. Edit turns the text
  into a field and the same button place becomes Save, with Cancel beside it. Save
  returns to the read state. Use it for a value that others read or that is long-lived
  (a comment on a record): a stray keystroke changes nothing.
- **Autosave**: the field is always open. Save after a short pause, show the state in
  the border colour and in a small label (Saving, Saved, Not saved) - never colour
  alone. Use it for a draft or a low-cost value.
- Either form: an error stays in the field and keeps the typed text; focus goes to the
  field on Edit; a rule such as "required" is shown as an error text under the field.

### Editable table rows (add/remove)

- **A table that is edited keeps a readable width.** Give the table a minimum width and let it scroll sideways on a phone; do not squeeze the columns. Every control in it is at least 44px high. A field that differs from its saved value is marked yellow, so the user sees that Save is needed. After a save that does not reload the page, the saved fields turn green for a moment, and the saved values become the new baseline.

A table the user edits in place (DNS records, line items, key/value pairs) is
a form whose fields happen to be arranged as rows, not a data table - treat
adding and removing a row as explicit actions, not table furniture:

- **An explicit "+ Add row" button, never an auto-appended blank row.** A row
  that appears on its own - on load, or right after the last one gets used -
  reads as an existing entry, not an empty slot waiting for input, especially
  once the table already has real data above it. Nothing exists until the user
  asks for a new row.
- **A blank row's own delete button is the tell that it's not deliberate.** If
  a spare row is always present, its delete button appears to do nothing (removing
  it just produces an identical replacement) - the same auto-append that misleads
  about existence also breaks the control that should fix it.
- **Number the rows if any validation message will ever refer to one by
  position** ("row 3 needs a value") - an unnumbered table makes that message
  unreadable. Recompute numbers after every add/delete, not once at render:
  a number frozen at initial render goes wrong the first time a row is added or
  removed above it.
- **Validate the field, not the row.** "Row 3 needs a type, a name, and a
  value" makes the user hunt across three columns; a red border plus an inline
  message on the SPECIFIC empty/invalid cell (native `required`/`:invalid`
  constraint validation covers most of this with no JS) tells them exactly
  where to look. Reserve a row-level message for a genuinely cross-field
  problem (two rows collide, an inter-row conflict) that no single cell owns.

### Tabs

- **Tabs switch peer views within one context** - never sequential steps (use a
  stepper) and never navigation between unrelated pages (use a menu).
- **Never hide critical/must-see info behind a tab** - it's invisible until
  clicked. One tab always selected; selection persists per session.
- Don't nest tabs; if they overflow/scroll, rethink the IA. Line tabs = sections
  of a page; card tabs = many closeable doc-like views.

### Menu vs select

- **Menu = a list of actions/commands. Select/dropdown = choosing a value for a
  form.** Don't conflate them.
- Group and divide long menus; destructive items last, visually separated.
  Reposition to stay in the viewport (flip/nudge). Keep labels short.

### Tooltips and popovers

- **A tooltip holds only non-essential, plain text** that adds to the label.
  Actions, rich content or essential information need a **popover**. For a
  disabled control, say how to enable it.
- **Hover is not a touch event.** With hover: the tooltip shows on hover and on
  `:focus-visible`, above its control. For a large preview of a table row: beside
  the row, centred on it, with a caret, never over the hovered item.
- **On touch it is a toggletip:** a tap opens it in the flow of the page, right
  under its control (never an overlay that can cover a button). The next touch
  elsewhere, a scroll or Escape closes it. No `:hover` or `:focus-within` there:
  they stay on after the tap.
- **Keep a visible ⓘ icon** so the tip can be found. A tooltip inside a label must
  not toggle the control of the label.
- Sources: [Inclusive Components](https://inclusive-components.design/tooltips-toggletips/),
  [Pearson](https://accessibility.pearson.com/resources/component-library/tooltips-and-toggletips),
  [Primer](https://primer.style/accessibility/tooltips/).
- **Warning mark on a value:** a value that is entered but not yet valid (an
  unconfirmed email) gets a yellow warning icon next to it, with a tooltip that
  states the reason. The icon is a focusable `button` so keyboard and touch
  reach it; its `aria-label` carries the reason, because the visible tooltip
  is `aria-hidden`. Define the markup once (one template) and reuse it in the
  panel, the table row and any script-built message.

### Pagination vs infinite scroll

- **Pagination** for large, addressable sets users navigate/bookmark/jump within
  (data tables especially). Show total count + current range; let users set page
  size (offer the size-changer only past ~50 items); hide controls on a single
  page.
- **Name what the range counts.** "Page 1 of 2 · 28 titles" leaves open whether
  28 is this page or the total. Write "Titles 21-25 of 45 · Page 2 of 3". One
  template draws every pager, so a fix lands on all lists.
- **Phone layout:** range text on its own row, Previous and Next side by side
  below it, `white-space: nowrap` so the arrow stays on the label's line. Keep
  an empty cell for a missing Previous, so Next stays on the right. One row
  from about 640px up. Measure it in a browser: a wrapped button is not
  visible in a template test.
- **Infinite scroll** only for exploratory/endless feeds; it sacrifices the
  footer and a sense of position. Keep crawlable/bookmarkable URLs behind any
  "load more".

### URLs

- **Slugs fit together.** One language for the sibling routes of a site, one URL per page, and a slug that matches the name of the page in the code. Rules and the rename checklist: `website-structure`, "URLs fit together".

### Empty states

- **An empty state is a designed state, not a blank.** Always tell the user what
  to do next (a CTA or guidance). The message/description is the required part.
- **Empty table: keep the table and its header, put the message in one
  full-width row** (`colspan` = column count), with the next action in it unless
  an add button already sits above the table. The
  header tells the user what will appear here. Design systems differ (Carbon
  replaces the table; Supabase keeps the header); we keep it, and the message
  stays inside the table so a screen reader still gets the table semantics.
- Distinguish the types - first-use, no-results, error - each needs different
  copy and action. First-use doubles as onboarding ("create your first X").
  No-results suggests adjusting or clearing filters.
- Right-size the treatment: full illustration when it's the whole page; compact
  message when repeated or many per screen; skip the illustration if it adds no
  understanding.

### Loading & skeletons

- **Skeleton over spinner for the first load of content-rich areas** (lists,
  cards, tables) - shape it to mirror the final layout so it reduces perceived
  wait. Spinner is fine for short/in-place/subsequent refreshes; progress bar
  when duration is knowable.
- Don't skeleton tiny/instant elements - it flickers. A shimmer distinguishes
  "loading" from "genuinely empty".

### Form field conventions

- **A radio group is for a choice that the same form submits.** A setting that holds one value (the payment method of a plan) is a label and value pair with a button to add or change it, never a table: a table of one row that is always "current" says nothing. List the other options below only when there are others, each with a "Use ..." button. A real table belongs where there are many entries (all payment methods of the account). A radio plus a separate Change button asks for two steps.
- **A radio or checkbox is vertically centred with its label**, also when the label is two lines.
- **Mark the minority.** If most fields are required, mark the *optional* ones;
  if most are optional, mark the *required* ones. Never mark both.
- **Helper text (persistent, before input) and error message (after validation)
  are separate slots** - don't conflate. Error = red border + icon + text
  together, placed directly below the field, tied to it.
- **Validate on blur per field, then re-validate on change once it has errored.**
  Validating every keystroke from the start is noisy; blur-first is the durable
  default. (Server-side validation still authoritative.)
- Vertical layout (label above input) is the mobile-safe default.
- **One page, one width.** A form or settings page uses a narrow container
  (about 75ch) that every element fills: a capped form next to a full-width panel
  looks broken. A table page uses a wide container, and its running prose stays
  within 75ch.

## Form & service-design flow patterns

Gov-grade flows (GOV.UK, USWDS, NHS) - proven for high-stakes, must-not-fail,
accessibility-first services. Adopt for any long or important form.

- **One thing per page.** Ask a single question (or one tightly-related group)
  per page. Comprehension and completion rise; each page's `<h1>` *is* the
  question, and the field's label/legend doubles as that question.
- **Error summary.** On a failed submit, render a summary box at the **top**
  listing every error as links that move focus to the offending field - *and*
  show each field's own inline message. Move keyboard focus to the summary, and
  prefix the page `<title>` with "Error:". This is the single biggest form-a11y
  upgrade beyond plain inline validation.
- **Check-answers page.** Before final submit, show all answers grouped, each row
  with a "Change" link back to that question. Reduces errors and anxiety.
- **Confirmation page.** After submit, a success panel with what happened, a
  reference number, and "what happens next" - never just bounce back to a list.
- **Task-list pattern** (non-linear, resumable): for long multi-section services,
  a landing page listing sub-tasks each tagged Completed / In progress / Cannot
  start yet. Distinct from a linear progress tracker (see SKILL.md section 7) - use it
  when sections can be done in any order across sessions.
- **Eligibility gate / start page.** State what the service does, who it's for,
  and how long it takes before the user commits; filter out ineligible users up
  front before they invest effort.
- **Field type drives the input, not a generic text box:**
  - **Dates the user knows** (birthdays, known past dates) → three separate
    day/month/year text fields, **not** a date picker. Reserve pickers for dates
    being chosen or looked up (appointments).
  - **Names** → one full-name field by default; don't split first/middle/last
    without a real need.
  - **Addresses** → allow manual entry, don't over-validate, support
    international/non-standard formats.
  - Add `autocomplete` tokens on personal-data fields so browsers and AT fill
    them; don't force re-entering info already given in the same process
    (WCAG 2.2 redundant-entry).
- **Framing**: start from user needs, not org structure; reassure anxious/
  first-time users about what data is for and privacy at the point of asking;
  never a dead end - always offer an assisted/offline route.

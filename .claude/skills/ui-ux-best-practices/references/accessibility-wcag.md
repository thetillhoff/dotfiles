# WCAG / Accessibility Reference

Target [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA. Do not target WCAG 3.0:
it is a draft. Read the spec for the full list; this file holds what gets missed.

New in 2.2 and often absent: target size, focus not obscured, a non-drag
alternative, accessible authentication, consistent help, redundant entry.

## Top criteria engineers miss - concrete build rules

- **Text contrast** - normal text ≥ **4.5:1**; large (≥24px, or ≥18.7px bold) ≥
  **3:1**.
- **Non-text contrast ≥ 3:1** - UI component boundaries, icons, focus rings, form
  borders, chart data against adjacent color.
- **Focus appearance** - the visible ring needs enough area and contrast, and
  must not be covered by sticky UI.
- **Target size** - ≥ 24×24px hit area (spacing exception applies).
- **Reflow / text spacing** - no clipping or horizontal scroll at 320px; survive
  user spacing overrides.
- **Resize text** - usable at **200% zoom** without loss; size in `rem`/`em`, not
  fixed px.
- **Use of color** - never color-only for errors/required/status/links; add
  icon, text, or underline. Keep body links visually distinct (underline, not
  color alone).
- **No keyboard trap** - focus can always leave every widget and modal.
- **Bypass blocks** - a skip-to-content link or landmark regions.
- **Page titled / headings & labels / focus order** - unique `<title>`, one
  logical `<h1>`, no heading-level skips, DOM order = visual order.
- **Labels or instructions** - every input has a persistent visible label plus
  format hints (not placeholder-as-label).
- **Error identification + suggestion** - name the field in the error, in text,
  and suggest the fix; associate via `aria-describedby`.
- **Status messages** - `role="status"` / `aria-live="polite"` for
  non-focus-stealing updates, `alert` for urgent.
- **Timing** - adjustable or no time limits; pause/stop/hide for auto-updating or
  moving content lasting > 5 s.
- **Three flashes** - nothing flashes more than 3×/second.
- **Language of page** - set `<html lang>` (and `lang` on inline foreign
  passages).

## Design-phase rules (decide before build)

- Left-align body text (avoid justified); avoid long ALL-CAPS runs (hurts
  dyslexic readers).
- Distinguish buttons from links by role and styling - affordance must match
  actual behavior.
- Write descriptive link/button text at design time ("Download report", not
  "click here").
- Design the visible focus indicator as a deliberate style token, not a dev
  afterthought.
- Design the heading outline, the 200%-zoom state, and the 320px reflow up front
  - reflow is a layout decision, not a retrofit.
- Test with real assistive tech (VoiceOver/NVDA) and an audit before launch;
  WCAG 2.2 AA self-assessment is not enough for high-stakes services.

## Test procedures (run these, don't eyeball)

- **Zoom to 200% and 400%** - content reflows to a single column with no
  horizontal scroll and nothing clipped or overlapping.
- **Text-spacing override** - apply letter-spacing 0.12em, word-spacing 0.16em,
  line-height 1.5, paragraph-spacing 2em; everything stays readable and
  unclipped. (Fixed-px text-container heights fail this.)
- **Forced colors / Windows High Contrast** (`forced-colors: active`) - UI stays
  usable when the OS overrides colors; don't kill borders/outlines that carry
  meaning, and don't set backgrounds that hide `forced-color-adjust` text.
- **Focus indicator quality** - the ring meets 3:1 contrast against adjacent
  colors and encloses at least a 2px perimeter; "technically visible" isn't
  enough.
- **Keyboard-only pass** and an **automated scan** (axe-core / Lighthouse /
  pa11y) in CI. The **frontend-verify** skill runs that scan across every page,
  width and colour scheme, and records the tab order - use it rather than
  assembling the run by hand.

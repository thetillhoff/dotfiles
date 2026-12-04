# Color & Theming

How to wire colors into a maintainable token system, with dark mode. Colour
meaning, palette choice and generator tools are in
`brand-design/references/colour-and-type.md`. The traffic-light semantics are in
SKILL.md section 4.

## Design tokens - the theming architecture

Reference colors by **semantic name**, never a raw hex, in components. Use three
tiers so a rebrand or theme swap changes one layer, not every component:

1. **Primitive / global** - the raw ramp: `--blue-500: …`, `--gray-100: …`. No
   meaning, just values.
2. **Semantic / alias** - role-mapped: `--color-primary`, `--color-text`,
   `--color-surface`, `--color-border`, `--color-danger`. Components use *these*.
3. **Component** (optional) - per-component overrides: `--button-bg`,
   `--card-border`, falling back to semantic tokens.

Dark mode = **re-point the semantic tier at different primitives**; components
don't change. Extend to spacing, radius, type, motion, shadow - one source of
truth (see the design-system layers in `frameworks.md`).

## Dark mode done right

- **Not an inversion.** Use dark-but-not-black surfaces (`#111`-`#1e1e1e`, not
  `#000`) and light-but-not-white text (`~#e0e0e0`, not `#fff`); pure black/white
  causes halation and harsh contrast.
- **Desaturate** - saturated colors vibrate on dark; lighten and mute them, and
  raise semantic colors' lightness so they still read.
- **Elevation via lighter surfaces**, not bigger shadows - shadows barely show on
  dark; a raised card is a lighter shade.
- **Test contrast independently** - light and dark pass or fail separately (§4).
- **Mechanism**: define tokens at `:root` for light, override the same tokens in
  `@media (prefers-color-scheme: dark)` (and/or a `.dark` / `[data-theme=dark]`
  class for a manual toggle). Set `color-scheme: light dark` on `:root` so native
  controls (form fields, scrollbars) follow the theme; `light-dark()` (newer)
  picks per-theme values inline. Auto-detect the system preference and offer an
  explicit toggle; persist the choice.

---
name: brand-design
description: >
  Logo, brand colour, brand typography and corporate design: design or judge a
  logo, wordmark, lockup, favicon, app icon, maskable icon or avatar, choose
  brand colours and fonts, export the asset files and write the brand doc of a
  repo. Use whenever the user mentions a logo, favicon, tab icon, app icon,
  brand, corporate design, identity, brand colour or brand font, also for "does
  this icon work?" or "the site needs a mark". NOT for UI layout or theme code
  (ui-ux-best-practices), page aesthetics (hallmark) or chart colours (dataviz).
---

# Brand design

## Evidence labels

Each rule in this skill carries one label. Keep the label when you quote a rule
to the user: it says how freely the user can overrule it.

- **[S]** Standard or platform requirement. A break fails a check or the platform.
- **[A]** Common advice, vendor guidance or a study.
- **[O]** Opinion of this skill, from practice. No source.

A source marked "(not read)" was seen only in a search summary. Verify it before
you rely on it. Platform sizes change: read the linked page again for a
platform that the work depends on.

## Where the rest lives

| Topic | Read |
| ----- | ---- |
| Logo criteria, types, lockups, clear space, minimum size | `references/logo.md` |
| Favicon, app icons, maskable, avatars, light and dark | `references/icons.md` |
| Brand colour and brand typography | `references/colour-and-type.md` |
| Brand doc for the repo | `references/brand-doc.md` |
| Lessons on small marks | `ui-ux-best-practices/references/brand-mark.md` |
| Link preview image (`og:image`) | `ui-ux-best-practices/references/social-images.md` |
| Colour meaning, palette roles and ramps, tokens, dark mode in CSS | `ui-ux-best-practices/references/color-and-theming.md` |
| Chart colours and the palette validator (colour blindness) | `dataviz` skill |

## Process

1. **Look first.** Read the product: name, current mark, colour tokens, fonts,
   every place that shows the brand. Render the current mark with the sheet
   (below) and say what fails. A repair can be enough: ask whether to repair or
   to replace.
2. **Ask.** One question at a time, and only what the repo does not answer:
   - What does the product do, for whom, and what must the mark say about it?
   - Where must it appear (tab, home screen, store, avatar, print, a partner page)?
   - What stays (name, colour, current mark, font)?
   - Which marks of neighbours or competitors must it not look like?
   - Which marks does the user like or dislike, and why?
   - Is there a plan to register a trademark?
3. **Variants.** Show 3 to 5 marks that differ in idea, not only in colour or
   radius. Give each one line: what its shapes stand for. [O]
4. **Compare** on one sheet, at the same sizes and surfaces:

   ```sh
   node <this skill>/scripts/sheet.js <out>.html current.svg a.svg b.svg
   ```

   Take the screenshot with the `playwright-bazzite` skill and look at it before
   the user does. Score each mark against "Judge a logo" in
   `references/logo.md`, with pass or fail per line and no total score. [O]
   Recommend one.
5. **Iterate.** Keep the favourite on the sheet, replace the others. Refine
   (weight, spacing, colour) only after the idea is chosen. [O]
6. **Deliver** only after the user picks:
   - the master SVG files (mark, lockups, one-colour), text converted to paths
   - the files of `references/icons.md` for the places named in step 2, no more
   - colour and font tokens in the token file that the product already has
   - usage rules in the brand doc (`references/brand-doc.md`)
   - the render source of each PNG or ICO, with the command that makes it
7. **Check the real thing:** the tab, the home screen, the shared link.

Do not draw a mark close to a known brand. Before a public launch, tell the user
that a trademark search is theirs to order; this skill cannot clear a mark. [O]

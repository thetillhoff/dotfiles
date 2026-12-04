---
name: brand-design
description: >
  Logo, favicon, app icon, avatar, brand colour, brand font, palette choice,
  link preview image (og:image), corporate design and brand doc, brand
  positioning, voice, archetype and product or company name. Load it
  ALONGSIDE ui-ux-best-practices, hallmark or frontend-design, without being
  asked, whenever their work creates a new site, app or landing page, picks or
  changes colours or fonts, builds a header or page head, or restyles a
  product. Also use for "does this icon work?" or "the site needs a mark". For
  UI layout and theme code load ui-ux-best-practices with it; chart colours
  belong to dataviz.
---

# Brand design

## Evidence labels

Each rule in this skill carries one label. Keep the label when you quote a rule
to the user: it says how freely the user can overrule it.

- **[S]** Standard or platform requirement. A break fails a check or the platform.
- **[A]** Common advice, vendor guidance or a study.
- **[O]** Opinion of this skill, from practice. No source.

Cite only a source that was read. "(abstract)" means that only the abstract was
read. Platform sizes change: read the linked page again for a platform that the
work depends on.

## Where the rest lives

| Topic | Read |
| ----- | ---- |
| Position, values, voice, archetype, product name, shareability | `references/strategy.md` |
| Logo criteria, types, lockups, clear space, minimum size | `references/logo.md` |
| Favicon, app icons, maskable, avatars, light and dark | `references/icons.md` |
| Brand colour and brand typography | `references/colour-and-type.md` |
| Brand doc for the repo | `references/brand-doc.md` |
| Link preview image (`og:image`) | `references/social-images.md` |
| Design tokens and dark mode in CSS | `ui-ux-best-practices/references/color-and-theming.md` |
| Chart colours and the palette validator (colour blindness) | `dataviz` skill |

## Process

The order follows the usual research, strategy, design, application and upkeep
([Wheeler's phases](https://www.logodesignlove.com/brand-identity-process), and
the [Double Diamond](https://www.designcouncil.org.uk/our-resources/the-double-diamond/)). [A]

1. **Research.** Read the product: name, mark, colour tokens, fonts, every place
   that shows the brand. Render the current mark with the sheet (below). Put the
   marks of the neighbours on the same sheet. [O] A repair can be enough: ask
   whether to repair or to replace.
   **Repair:** skip steps 3 to 6. Change only the failing parts, show old and new
   on one sheet, then go on with steps 7 to 10. [O]
2. **Brief.** Ask one question at a time, and only what the repo does not answer:
   - What does the product do, for whom, and which character must the mark have?
   - Where must it appear (tab, home screen, store, avatar, print, partner page)?
   - What stays (name, colour, current mark, font)?
   - Which neighbours must it not look like?
   - Who decides? [A] ([Haviv](https://logogeek.uk/podcast/sagi-haviv/): meet them before you show a design)
   - Is there a plan to register a trademark, in which countries?

   Write the answers as 3 to 5 lines and get a yes. They are the criteria. [O]
3. **Explore widely, in private.** Make many rough ideas: from the name, its
   initial, what the product does, a real part of its UI. [A]
   ([Hubbard](https://www.lessonsindesign.com/logo-design-process/)) At least 10,
   from at least 3 of these sources. [O]
4. **Silhouette first.** Draw in one colour. Add colour only after the shape is
   distinctive. [A] (Haviv, Hubbard)
5. **Cull and test** each idea on the sheet and against `references/logo.md`.
   Search for look-alikes before the user sees it. [A]
6. **Present 3 to 5** that differ in idea, not in colour or radius [O]. No
   sketches: each one shown in context (tab, header, avatar) with one line of
   reason. [A] (Haviv) Recommend one.
7. **Decide by the brief,** not by liking. A new mark is rarely liked at first
   sight [A] (Haviv). Ask what it says and which criterion it fails, not "do you
   like it?" [A] ([NN/g](https://www.nngroup.com/articles/testing-visual-design/))
8. **Refine** the chosen idea: optical corrections, spacing, then colour. Keep
   the favourite on the sheet and replace the others. [O]
9. **Deliver** only after the user picks:
   - the master SVG files (mark, lockups, one-colour), text converted to paths
   - the files of `references/icons.md` for the places of the brief, no more
   - colour and font tokens in the token file that the product already has
   - usage rules in the brand doc (`references/brand-doc.md`)
   - the render source of each PNG or ICO, with the command that makes it
10. **Check the real thing** after the deploy: tab, home screen, shared link.

The sheet:

```sh
node <this skill>/scripts/sheet.js <out>.html current.svg a.svg b.svg
```

Take the screenshot with `playwright-bazzite` and look at it before the user
does. Score pass or fail per test, with no total. [O]

## Trademark

- Invented, arbitrary and suggestive names and signs are strong; descriptive and
  generic ones are weak or cannot be registered (US). [S]
  [USPTO](https://www.uspto.gov/trademarks/basics/strong-trademarks)
- In the EU, a mark with no distinctive character, or one that only describes the
  goods, is refused, unless it became distinctive through use. [S]
  [Regulation 2017/1001, art. 7](https://eur-lex.europa.eu/eli/reg/2017/1001/oj/eng)
- A descriptive mark that explains an unknown product pulls against this. Say
  so when the user plans to register. [O]
- A search tool: [WIPO Global Brand Database](https://www.wipo.int/en/web/trademarks).
  A search of your own does not clear a mark: the user orders the clearance. [A] (Haviv)

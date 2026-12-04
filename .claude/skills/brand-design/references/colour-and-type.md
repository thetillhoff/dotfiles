# Brand colour and brand typography

Palette roles, ramps, tokens and dark mode are in
`ui-ux-best-practices/references/color-and-theming.md`. This file adds what a
brand needs on top.

## Pick the brand colour

- One brand colour, plus neutrals. A second one needs a job. [O]
- Look at the neighbours first. A colour that all competitors use cannot tell
  you apart. [O]
- The brand colour is not automatically the text or button colour. A light brand
  colour gets a darker step for text. [A]
- Keep the brand colour apart from the status colours (error, warning,
  success), or never use it where a status can appear. [O]

## Limits of colour meaning

- Hue does shift how people rate a brand's character, and saturation and
  lightness matter too. [A] study
  ([Labrecque and Milne 2012](https://link.springer.com/article/10.1007/s11747-010-0245-y), not read)
- Effects depend on context and culture, and the research field is still young.
  [A] review ([Elliot and Maier 2014](https://www.annualreviews.org/content/journals/10.1146/annurev-psych-010213-115035), not read)
- So never sell a hue as a proven effect ("blue builds trust"). Say "usual
  association", and let fit and distinction decide. [O]

## Contrast and colour blindness

- Text 4.5:1, large text 3:1, meaningful graphics and controls 3:1, in light and
  in dark. Thresholds are not rounded. Logos are exempt (`logo.md`). [S]
  [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Colour is never the only carrier of information. [S]
  [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- About 8% of men of European descent have a red-green deficiency, women under
  1%. [A] ([review](https://pubmed.ncbi.nlm.nih.gov/22472762/), not read)
- Parts of a mark that must stay apart differ in lightness, not only in hue.
  Check the grey column of the sheet. [A]
- For a set of colours that carry data, run the validator of `dataviz`.

## Tokens

An exchange format exists: Design Tokens Format Module 2025.10, a stable
Community Group report, not a W3C Standard.
[Spec](https://www.designtokens.org/tr/2025.10/format/) Use it when a second
tool must read the tokens. For one web product, CSS custom properties in the
existing token file are enough. [O]

## Typography

- Choose the brand font for the longest text it must carry, not for the logo.
  The wordmark can use another face, as paths. [O]
- A system font stack is a valid choice for a tool: no download, no licence
  step. The brand then lives in mark and colour. [O]
- Check before you choose: licence for each use (web, app, print, logo),
  characters of every language, weights that you need, tabular figures for a
  product with numbers. [A]
- SIL OFL fonts may be used in logos, and the art does not fall under the OFL.
  A changed or converted font file has rules on reserved names. [S]
  [OFL FAQ](https://openfontlicense.org/ofl-faq/)
- Host the font files yourself. [O]
- Count and scale of families: `ui-ux-best-practices` section 3. The banned
  fonts and pairings of `hallmark` are opinions about web pages, not brand
  rules.

## Other brand assets

Make one only when a named place needs it: link preview image (rules in
`social-images.md`), repository social preview, avatar (`icons.md`), mail and
letter header (`ui-ux-best-practices` section 10), slide template, print files.
Each takes mark, colours and fonts from the same sources. [O]

# Brand colour and brand typography

Tokens and dark mode in CSS are in
`ui-ux-best-practices/references/color-and-theming.md`.

## Pick the brand colour

- One brand colour, plus neutrals. A second one needs a job. [O]
- Look at the neighbours first. A colour that all competitors use cannot tell
  you apart. [O]
- The brand colour is not automatically the text or button colour. A light brand
  colour gets a darker step for text. [A]
- Keep the brand colour apart from the status colours (error, warning,
  success), or never use it where a status can appear. [O]

## Limits of colour meaning

- The research is at an early stage, with many limits and moderators. [A] review
  ([Elliot and Maier 2014](https://doi.org/10.1146/annurev-psych-010213-115035), abstract)
- Effects depend on conditions such as culture, gender, age and task. [A] review
  ([Elliot 2015](https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00368/full))
- So never sell a hue as a proven effect ("blue builds trust"). Say "usual
  association", and let fit and distinction decide. [O]

## Usual associations

Western usage, not proven effects (see "Limits of colour meaning"). [A]

- **Red** - urgency, error, passion, appetite. Luck in China.
- **Orange** - energy, affordability, playfulness.
- **Yellow** - optimism, caution. Low contrast on white.
- **Green** - success, growth, nature, money, "go".
- **Blue** - trust, calm, competence. Very common for software and banks.
- **Purple** - luxury, creativity. Overused as a tech gradient.
- **Black** - luxury, power. **White** - simplicity. **Grey** - neutral.
- **Brown** - natural, rugged, warm. White means mourning in parts of Asia.

## Build the palette

1. **Start from one brand hue** that fits the position and differs from the
   neighbours (see "Usual associations"). Build the others from it with a colour
   scheme (monochromatic, analogous, complementary), not at random. [O]
2. **Roles, not a rainbow.** A workable palette is roughly: one **primary**
   (brand + primary actions), one **neutral ramp** (5-10 grays for text,
   borders, surfaces - this is 90% of the UI), optional one **accent/secondary**,
   plus the **semantic set** (success/warning/error/info). Let neutrals carry
   most of the page. At most three brand colours. [A]
   ([Rousselle](https://drive.google.com/file/d/1vKRjnuWr7xe5FiyY6FqLG1_80Uz-RiZX/view))
3. **Generate tints/shades as a ramp** (e.g. 50→900) so you have consistent steps
   for surfaces, hovers, and borders - don't eyeball one-off lightnesses. [A]
4. **Design in a perceptual space** (OKLCH/HSL) so steps look evenly spaced and
   lightness is predictable; raw hex/RGB math isn't perceptually uniform. [A]
5. **Validate contrast early** (see "Contrast and colour blindness"): text ≥ 4.5:1, UI/
   non-text ≥ 3:1, in **both** light and dark. Check colour-blind safety. [S]
6. **Restraint** - fewer colors, used consistently, reads as designed; many
   colors read as AI slop (`ui-ux-best-practices` section 11). [O]
7. **Share of area: 60-30-10** (neutral, secondary, accent). Then view the page in
   greyscale: buttons and headings must still stand out. [A]
   ([Omni](https://www.omnicalculator.com/how-to-choose-website-colors))

A start point for a scheme: [Adobe Color](https://color.adobe.com/) or
[Coolors](https://coolors.co/). Tune the result by hand. [O]

## Contrast and colour blindness

- Text 4.5:1, large text 3:1, meaningful graphics and controls 3:1, in light and
  in dark. Thresholds are not rounded. Logos are exempt (`logo.md`). [S]
  [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Colour is never the only carrier of information. [S]
  [1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- About 8% of European Caucasian men and 0.4% of such women have a red-green
  deficiency. [A] review ([Birch 2012](https://doi.org/10.1364/JOSAA.29.000313), abstract)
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
letter header (`ui-ux-best-practices/references/customer-communication.md`), slide template, print files.
Each takes mark, colours and fonts from the same sources. [O]

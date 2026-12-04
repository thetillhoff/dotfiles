# Logo

## Judge a logo

No standard says what a good logo is. A logo identifies; it seldom describes,
and it gets its meaning from the product over time. Paul Rand names
distinctive, visible, usable, memorable, universal, durable and timeless. [A]
[essay, 1991](https://www.paulrand.design/writing/articles/1991-logos-flags-and-escutcheons.html)
This view conflicts with the study on descriptive logos below: for an unknown
product, lean to a mark that hints at what it does. [O]

| Test | Pass when | Label |
| ---- | --------- | ----- |
| Appropriate | The character fits the product and its audience. | [A] [Haviv](https://logogeek.uk/podcast/sagi-haviv/) |
| Distinctive | It is not confused with the neighbours in a tab row or a store list. | [A] same |
| Simple | A person can draw it from memory after two looks. | [A] same |
| Says what it is | An unknown product shows in picture or name what it does. | [A] study: descriptive logos helped brand equity ([Luffarelli et al., JMR 2019](https://sussex.figshare.com/articles/journal_contribution/Let_the_logo_do_the_talking_the_influence_of_logo_descriptiveness_on_brand_equity/23483705), not read) |
| Small | The idea survives at 16px. | [O] |
| One colour | It works in plain black and in plain white. | [A] |
| Surfaces | It works on light and on dark, also without its background tile. | [O] |
| Explains itself | A person who sees it cold names roughly what the shapes are. | [O] |

Findings on shape, from a study of 195 logos: natural (recognisable) forms,
harmony and moderate detail helped recognition and affect. [A] study
([Henderson and Cote 1998](https://www.semanticscholar.org/paper/Guidelines-for-Selecting-or-Modifying-Logos-Henderson-Cote/1bfc905070fa54904137a7770bd93a5816124387), not read)

An asset is distinctive in the marketing sense when buyers of the category link
it to this brand and to no other. That needs a survey and years of use, so never
claim it for a new mark. [A] (Ehrenberg-Bass, not read)

## Draw and correct

- Take the shapes from a real part of the product. Say in one line what each
  shape stands for: a reader often does not see it. [O]
- Replace the default icon of the build tool. [O]
- A grid guides; the eye decides. Round shapes overshoot flat ones to look the
  same height. [A] [optical corrections](https://logogeek.uk/logo-design/optical-corrections/)
- Light shapes on dark look heavier than the same shapes reversed: thin the
  reversed version. [A] same
- Dim tones and thin parts disappear at 16px. [O]
- A tile in the colour of the surface behind it disappears: the shapes must work
  without its edge. [O]

Liking is not a test. Ask the user what the mark says, then whether that is right.

In a page header, put the logo top left: users recalled such brands more often
(39% vs 21%) in a study of 4 hotel sites, left-to-right readers only. [A]
[NN/g](https://www.nngroup.com/articles/logo-placement-brand-recall/)

## Types and variants

| Variant | Use when | Weak at |
| ------- | -------- | ------- |
| Wordmark (name only) | The name is short and new: people must learn it. | square and tiny places |
| Mark only | The place is square or tiny, or the name stands next to it. | saying who it is, while unknown |
| Horizontal lockup (mark, then name) | Wide, low places: header, document top. The default. | square places |
| Stacked lockup (mark over name) | Square or tall places: splash, merchandise. | low bars |
| One-colour | One ink, engraving, a busy photo, a partner's logo row. | - |

All rows [O], in line with usual brand guides.

Make only the variants that a named place needs. A web product often needs a
mark and a horizontal lockup, nothing else. [O]

Wordmark text becomes paths in the SVG. SVG `<text>` shows another font on a
machine without yours. [S] Font licence: `colour-and-type.md`.

## Clear space and minimum size

No standard sets either one. [A]

- Define clear space in a unit of the logo itself, so that it scales. Examples:
  the logo height ([IBM](https://www.ibm.com/design/language/files/IBM_logo_guidelines_strategic_partners_v_1_2.pdf), not read),
  the height of one letter ([Red Hat](https://redhat.com/en/about/brand/standards/red-hat-and-ibm-logos), not read). [A]
- Start with half the mark height on each side, then check it in the real
  header. [O]
- Set the minimum size per variant, from a render: the smallest height at which
  every part is still clear. State it in px for screens and in mm for print. [O]
- Below the minimum of a lockup, switch to the mark only. [A]

## Contrast

- Text that is part of a logo or brand name has no WCAG contrast requirement,
  and logos are exempt from non-text contrast too. [S]
  [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html),
  [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- The exemption ends at the logo. Brand colours in text and controls must pass. [S] same
- A logo that is a link still needs an accessible name. [S] A faint one is
  legal and still unreadable: aim for 3:1 anyway. [O]

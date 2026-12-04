# Layout, spacing and type

CSS recipes are in `web-implementation.md`.

## Spacing

- One scale on an 8 px base with a 4 px half step. Not a 5 or 6 px base.
  ([Figma](https://www.designsystems.com/space-grids-and-layouts/))
- **Inner space < outer space.** Parts of a group sit closer than groups do. A
  heading has more space above it than below it.
- Line heights divisible by 4 keep the vertical rhythm. (Figma)
- Controls take a fixed height from the scale. Content with an unknown length
  takes fixed padding and its height follows. (Figma)
- Space siblings with `gap`. Block margins collapse, `gap` does not.
  ([web.dev](https://web.dev/learn/css/spacing))

## Grid (Müller-Brockmann)

- Define columns, gutters and rows first. Then place every edge on them.
- 12 columns divide into 2, 3, 4 and 6.
- Break the grid only for the one element that must stand out.

## Type (Bringhurst)

- Line length 45-75 characters, about 66.
- Line height rises with line length and falls with size: about 1.5 for body,
  about 1.2 for headings.
- Letterspace all caps and small caps a little. Do not letterspace lowercase.
- No fake bold or italic: load the real cut.

## Content and marketing pages

Source: [Rocketspark ebook](https://rocketspark.com/site_files/1/upload_files/Rocketsparkbestpracticewebdesignlayoutsebook.pdf).
Not for operator UIs.

- A reader of the headings alone knows what the product is and why to choose it.
- Headings: 1-2 lines, informative, not clever.
- Button text: 2-3 words, never 2 lines.
- A call to action sits with the content that it belongs to, also mid-page.
- The first screen holds the key message, not a large logo.
- Content sets the page length. A long page is fine, filler is not.
- Do not repeat one section layout directly below itself. Avoid more than about 2
  text-only sections in a row.
- Neighbour sections with different column counts share at least one grid line.
- Avoid zebra stripes of two backgrounds. Change the background with the topic.
- A background change halves the felt gap: give those sections more padding.
  Large gaps between same-background sections need a visual link.

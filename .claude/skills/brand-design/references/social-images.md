# Link preview images and static brand assets

For `og:image`, banners and store graphics. These are not rebuilt with the data.
Labels as in `SKILL.md`. A rule with no label of its own has the label of its
heading.

## Content [O]

- **Name nothing that changes**: no counts, prices, product names or lists of
  providers and partners.
- **Favour no vendor**: no made-up chart that ranks real companies. A small
  "illustration" label does not fix it. Use blank bars or the user's own words.
- **Avoid logos of other companies**: brand rules apply to their use.
- One headline and the product name. Everything else is decoration.
- **Match the product**: build it from the design tokens and real parts of the UI
  (header bar, table head, controls). Take a screenshot of the live page first. A
  generic landing-page look reads as a template.

## Layout and legibility [O]

- 1200 x 630 pixels (about 1.91:1). [A]
- Previews are often 300px wide, so text appears at a quarter of its size. As a
  rule of thumb: headline 60px or more, other text that must be read 28px or more.
- Some services crop to a square. Centre the headline so that it stays whole.
- No official safe area or minimum font size is known: check the render instead.

## File [A]

- PNG (graphics) or JPEG (photos), under 300 KB. WebP support is uneven.
- Opaque background: each platform puts its own colour behind transparency.
- The image cannot follow light or dark mode. Pick one with strong contrast. For
  developers, dark is a reasonable default (no solid survey).

## Tags [A]

`og:title`, `og:description`, `og:url`, `og:type`, `og:image` (absolute URL),
`og:image:width`, `og:image:height`, `og:image:alt`, and
`twitter:card=summary_large_image`. The tags must be in the served HTML: the
preview bots run no JavaScript. `robots.txt` must let them fetch the page.

## Process [O]

- Render from an HTML file with Playwright in Docker, and keep that file in the repo.
- Show several genuinely different designs. Look at how comparable sites do it.
- Test the real preview after the deploy: share the link.

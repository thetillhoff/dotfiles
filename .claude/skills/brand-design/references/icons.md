# Icons: favicon, app icons, avatars

## Web favicon set

The set of [Evil Martians](https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs) [A]:

| File | Size | Notes |
| ---- | ---- | ----- |
| `favicon.ico` | 32x32 | add a 16px image only if the scaled one is unclear |
| `icon.svg` | vector | may switch colours with `prefers-color-scheme` |
| `apple-touch-icon.png` | 180x180 | opaque; art 140x140 with 20px around |
| `icon-192.png`, `icon-512.png` | as named | in the web app manifest |
| `icon-mask.png` | 512x512 | `"purpose": "maskable"`, art inside a circle of 409px |

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
```

`sizes="32x32"` stops Chrome from taking the ICO over the SVG. [A] The manifest
and its three PNG files serve installable apps: leave them out for a site that
nobody installs. [O]

**Google Search:** square, at least 8x8, larger than 48x48 recommended, a stable
URL that Google may crawl, one icon per hostname. SVG is not in the list of
formats on the page (read 2026-12), so keep an ICO or PNG. [S]
[Google](https://developers.google.com/search/docs/appearance/favicon-in-search)

Check the content type of each icon URL on the live site, `/favicon.ico` too. A
single-page app often answers a missing file with 200 and its HTML page. [O]

## Light and dark

- A media query inside the SVG changes the tab icon in some browsers. Safari
  shows SVG favicons [from 26.0](https://caniuse.com/link-icon-svg); no source
  says whether it applies the query. Test on a device. [A]
  ([favseed](https://favseed.cevdet.ch/guides/dark-mode-favicon))
- The default colours of the SVG must therefore work on a light and on a dark
  tab bar without the query. [O]
- PNG and ICO files cannot switch. A tile with its own background is the safe
  form. [O]

## Maskable icon

The platform cuts its own shape out of the icon.

- Keep all that matters inside a centred circle with a radius of 40% of the
  smaller side. The outer 10% edge can be cut. [S]
  [Manifest](https://www.w3.org/TR/appmanifest/) (a Working Draft),
  [web.dev](https://web.dev/articles/maskable-icon)
- Opaque background to the edges, no rounded corners of your own. [A] web.dev
- A tab icon fills its tile and fails here. Make the maskable, Apple and avatar
  files from a copy with more padding. [O]
- Do not give one file the purpose `any maskable`. [A] web.dev
- Test with Chrome DevTools (Application, safe area) or [Maskable.app](https://maskable.app/). [A]

## Native apps

Only when an app exists.

- **Apple:** 1024x1024 square, unmasked layers (watchOS 1088), full-bleed opaque
  background, default, dark, clear and tinted appearances, text only if
  essential. [S]
  [HIG](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- **Android adaptive:** layers of 108x108dp, logo 48 to 66dp, a monochrome layer
  for themed icons, no masks or shadows in the layers. [S]
  [Android](https://developer.android.com/develop/ui/views/launch/icon_design_adaptive)

## Avatars

- Upload a square, 500x500 or larger, with the mark inside the centred circle:
  many services crop to a circle. [A]
- LinkedIn page logo: 400x400 recommended, 268x268 minimum, transparency shows
  white. [S] [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a563309)
- GitHub profile picture: under 1 MB and under 3000x3000 [S], about 500x500
  recommended [A]. The page says nothing about organisations.
  [GitHub](https://docs.github.com/en/account-and-profile/reference/profile-reference)
- Read the page of each other service before you export for it. [O]

## Draw for small sizes

- Design on a 16 or 32 unit grid and put edges on whole pixels of the smallest
  size. [A]
- No text beyond one or two letters, no thin lines (Apple also warns against
  them [A]), at most two or three tones. [O]
- Ship the tab icon as SVG, and use the same file next to the product name in
  the link preview image. A mark without a background tile gets too small. [O]
- A tab icon is a drawing of its own. It can drop parts of the full mark. [O]

## Make the files

`scripts/render.js` of this skill writes the PNG files and `favicon.ico` from
one SVG. Run it in the Playwright image (`playwright-bazzite`):

```sh
node render.js icon.svg <outdir> '#background'
```

The background fills the Apple and maskable files. Copy the script into the repo
and commit it with the SVG sources. [O]

# Internationalization & RTL

Decide i18n up front: a later retrofit is expensive.

- **Test with pseudo-localization** (pad each string by about 40% and bracket
  it). No fixed width or height from the English string, no `nowrap` on
  translated text.
- **Whole templated strings** with named placeholders and plural rules (ICU).
  Never join translated fragments.
- **`Intl` APIs** for dates, numbers, currency and sort order. Store UTC.
- **RTL:** `dir` and `lang` on `<html>`, logical CSS properties, `<bdi>` around
  LTR runs. Mirror arrows and progress, not logos, media controls or clocks. Test
  with a real RTL locale.
- **Fonts cover every target script.** No letter-spacing or uppercase for Arabic.
- No text in images.

---
name: markdown
description: >
  Writing style and linting for markdown. Use whenever you create or edit a .md
  file (README, AGENTS.md, CLAUDE.md, SKILL.md, ADR, design doc, TODO.md,
  CHANGELOG) or set up or run markdownlint.
---

# Markdown

## Writing style

- **DRY:** put shared information into one section and reference it.
- **Concise:** one sentence where one sentence is enough. No filler.
- **Diagrams over paragraphs** for architecture and data flow. Use Mermaid, never ASCII art. Each node shows name and role on separate lines (`Kamailio\nSIP Registrar`). Add a legend only when connection types need one, and explain only the connections.
- **Tables and lists** only when they add clarity. Ask the user if unsure.
- **Per option, only what is unique.** Shared traits go in a shared section. Advantages and disadvantages get one line per point.
- **Benefit over mechanic:** say what a feature does for the reader. State a number (interval, threshold) once, at its canonical place.
- **Do not list what a command can list** (apps, namespaces, files, services). Name the command or the path. Name one example only when it shows a pattern.
- **Living lists** (`TODO.md`, backlogs, roadmaps) use `-` bullets, no numbers, no checkboxes. Delete a done item: git history is the record.

## Linting

After each create or edit, fix, then lint, then fix the rest by hand:

```sh
npx markdownlint-cli --fix --disable MD013 --ignore node_modules -- <file.md>
npx markdownlint-cli --disable MD013 --ignore node_modules -- <file.md>
```

- `--ignore node_modules` matches only a top-level directory. Keep a `.markdownlintignore` at the repo root with `node_modules/`, `dist/`, generated and scratch markdown (`results/`, `docs/superpowers/`). The whole repo must lint with exit 0.
- To lint a file of another repo, `cd` into that repo and pass a path inside it. A `../` path fails with "path should be a `path.relative()`d string".
- MD049/MD050 take the emphasis style from the first emphasis in the file, so one new `*word*` can fail every old `_word_`. Match the style of the file.
- **`--fix` replaces tabs in fenced code blocks** (MD010), without a warning. In a repo whose markdown quotes Go, Makefiles or Taskfiles, add `.markdownlint.json`:

  ```json
  {
    "MD013": false,
    "MD010": { "code_blocks": false }
  }
  ```

  Then check that the lint passes with no `--disable` flag, and that `--fix` keeps the tabs.

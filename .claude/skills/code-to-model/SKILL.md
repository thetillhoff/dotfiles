---
name: code-to-model
description: Scan source code or infrastructure files into a facts file (elements and relations with file:line evidence) before any model or diagram is written. Use before diagram-style when a diagram must show an existing codebase, Terraform state or a dependency structure, and whenever a scan of many files is cheaper than reading them.
---

# Code to model

A script scans first. The model reads the facts, not the files. The facts feed the `model` of `diagram-style`.

## Order of work

Every scan runs two ways, then the results are compared. The user wants this double check each time, for a higher confidence in the result.

1. Pick the scanner for the language from the approved tools below, or an own script (see Extend the skill). Run it. Write its facts file (schema below) to the scratchpad.
2. In parallel, send the same files to Haiku subagents in batches (see "Reading Work" in the global rules). Each returns facts in the same schema, with `file:line`. Give them no result of the scanner.
3. Compare the two facts files (see Cross-check). The main model checks each difference against the source.
4. The main model names, groups and assembles from the checked facts. Tell the user in one line how many facts both ways found, how many only one way, and how each difference was resolved.
5. Hand the model to `diagram-style`.

## Facts file

JSON with `elements` (`name`, `type`, `detail`) and `relations` (`from`, `to`, `label`). Every entry has `evidence` (`file:line`), `src` and `date` (yyyy-mm-dd). A static scan is `doc`. A check in the running system makes it `live`.

## Approved tools

Only these tools may run. The user approved each one. Any other tool needs a new yes (name, link, owner, licence, last push).

| Tool | Use | Link | Notes |
| ---- | --- | ---- | ----- |
| tree-sitter | Syntax facts for any language: imports, symbols | <https://github.com/tree-sitter/tree-sitter> | Grammars come from the tree-sitter org only. `tree-sitter-language-pack` is not approved. |
| dependency-cruiser | JS/TS module dependencies | <https://github.com/sverweij/dependency-cruiser> | MIT |
| pyreverse | Python packages and classes | <https://github.com/pylint-dev/pylint> | GPL-2.0: call the CLI only, never copy code |
| go-callvis | Go call graph | <https://github.com/ondrajz/go-callvis> | MIT |
| rover | Terraform state and configuration | <https://github.com/im2nguyen/rover> | MIT, last push 2025-07-30 |
| CodeQL | Multi-language queries | <https://github.com/github/codeql> | Queries MIT. Check the licence of the CLI binary before the first use. |

## Run safely

- Pin the version of every tool. Run Python and Go tools in Docker. Run Node tools with `npx` at a pinned version, never as a global install.
- Scan a copy or a read-only mount. A scanner never writes into the repo.
- Never run a scan step that executes the code under scan (`terraform plan` with providers, build scripts, `postinstall`). Static reads only, unless the user says otherwise.

## Cross-check

- A fact found both ways keeps its tag. A fact found one way only is `assumed` until the main model checks it in the source.
- Every difference is a defect of the script, of the Haiku brief or of the source docs. Find out which.
- Script missed a fact or invented one: fix the script and add the case to its fixture. Haiku missed or invented one: improve the brief for the next scan. Name each fix in the summary.
- Also compare with the project docs and the running system where they exist. Tell the user about a wrong doc.

## Extend the skill

A language or framework has no scanner: write an own script. Prefer a parser from the standard library of the language (Python `ast`, Go `go/parser`), or tree-sitter. This adds no third-party dependency. Any other dependency needs a yes (see Approved tools).

1. Capture a real output of the parser on a real file. Keep it as the fixture. Never write a fixture by hand.
2. Write the script in `scripts/`. It reads files and writes the facts file. It never runs the code under scan.
3. Write one test that compares the facts of the script with the fixture. Run it, in Docker for Python and Go.
4. Show the user the facts of a real scan, then add a row to the table below. Name the new script in one line when you tell the user.
5. Scanner wrong or missing a case during a later use: fix the script and add the case to the fixture in the same turn.

## Scanners

None yet. Add a row for each script: language, script, fixture, test.

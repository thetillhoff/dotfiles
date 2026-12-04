---
name: claude-md-writer
description: Write and update CLAUDE.md and AGENTS.md files with extreme brevity. Use when user says "add to CLAUDE.md", "add to AGENTS.md", "update CLAUDE.md", "reduce CLAUDE.md bloat", or "CLAUDE.md too long". Saves tokens by leaving content out, in ASD-STE100 prose, while preserving critical details and nuances.
---

# CLAUDE.md Writer

An always-loaded file costs tokens in every session. Save them by what you leave out, not by broken grammar.

## Style

ASD-STE100: full sentences with articles, one instruction per sentence. No fragments, no dropped subjects.

## Content

**Include:**

- Rules only: actionable, 1-2 sentences per item.
- `file:line` references instead of explanations.
- The nuance that changes behaviour: edge cases ("only if X, not Y"), error conditions, order constraints, subtle distinctions (runtime vs. deploy time), the reason when it is not obvious.

**Exclude:**

- Case studies, incident stories, history, discovery narratives.
- Walkthroughs and tutorials.
- The rules of a public standard or well-known practice. Name it and add only the project's choices and exceptions.
- What the code, the config or a command already shows.

Rationale for one piece of code goes into a code comment, not into the file.

## Add content

1. Challenge the need. Would an agent act differently without the line?
2. Find the right place first: a skill or a README can fit better than an always-loaded file.
3. Write the rule in 1-2 sentences.

## Reduce content

1. Read the file in sections.
2. Mark duplicates, history, walkthroughs and examples that carry no rule.
3. Propose a diff with line counts before and after. Wait for a yes, unless the user already asked you to apply it.
4. Apply it, then check that each removed rule is either gone on purpose or exists in its new place.

## Example

Good:

```markdown
Run `pyright` with no arguments. A directory argument bypasses `pyrightconfig.json`, which excludes `.venv`.
```

Bad, because it lost the nuance:

```markdown
Use pyright. Respects config.
```

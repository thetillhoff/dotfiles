---
name: git
description: >
  All git and GitHub operations: committing, PR creation/editing, reviewing PR comments/CI, pushing, tagging, cutting releases, branch history cleanup, CHANGELOG updates. Use whenever the user stages changes, asks to commit, create/update a PR, check PR feedback, fix failing CI, push a tag, cut/trigger/publish a release, bump a version, squash/regroup local commits, or run any git or gh command. Also triggers on: "check the PR", "what did reviewers say", "why is CI failing", "squash these commits", "clean up history", "tag and push", "cut a release", "trigger a release", "new release", "bump the version". Scope is the repo you're working in - a single PR, commit, or its CI; to sweep many repos for what needs attention, use repo-triage.
permissions:
  allow:
    - "Bash(git status)"
    - "Bash(git status *)"
    - "Bash(git diff *)"
    - "Bash(git log *)"
    - "Bash(git branch *)"
    - "Bash(git show *)"
    - "Bash(git blame *)"
    - "Bash(git tag --sort*)"
    - "Bash(find * -name .git *)"
    - "Bash(gh pr list *)"
    - "Bash(gh pr checks *)"
    - "Bash(gh pr view *)"
    - "Bash(gh pr checks)"
    - "Bash(gh run list *)"
    - "Bash(gh run view *)"
    - "Bash(gh repo view *)"
    - "Bash(gh repo list *)"
    - "Bash(gh api *)"
    - "Bash(gh issue list *)"
    - "Bash(gh issue view *)"
    - "Bash(gh release list *)"
    - "Bash(gh release view *)"
---

# Git & GitHub

## Command Style

Always `cd <path> && git <subcommand>`. Repos live at `~/code/<owner>/<repo>/`. If `.git` root unclear: `find ~/code/<owner>/<repo> -name .git -maxdepth 3 -type d`.

Use SSH URLs for all `git clone`: `git@github.com:<owner>/<repo>.git` — never HTTPS.

**Stage and commit in separate tool calls — never chain them.** Run `git add <files>` first, then `git commit` separately. This lets the user review exactly what's staged. Never write `git add ... && git commit ...`.

**Batch read-only commands into one call:**

```bash
cd <path> && echo '=== STATUS ===' && git status && echo '=== DIFF ===' && git diff --cached && echo '=== LOG ===' && git log --oneline -10
```

One approval for all context gathering.

`git push -f` is aliased to `--force-with-lease`. `git pull` is aliased to `--rebase`.

---

## Commits

### Format

```text
[TICKET: ]<type>: <short description>
```

One line, imperative mood, lowercase after type, no period, ~60 chars max (excluding ticket prefix). Describe *what* and *why*, not *how* or *where* — no file names unless they're the subject.

**Types:** `feat` · `fix` · `chore` · `refactor` · `docs` · `test` · `style`

**Ticket prefix:** Extract from branch name (pattern: letters + hyphen + digits, e.g. `PM-1234`), uppercase it.

- `PM-8957-livekit-adr` → `PM-8957:`
- `feature/no-ticket` → no prefix

**Examples:**

```text
PM-8957: docs: add DTLS-SRTP requirement to OCall ADR
fix: null pointer in session cleanup
chore: bump LiveKit SIP to v1.8.2
feat: add IPv6 support to SIP signaling
```

### Untracked Files

Before staging anything, check `git status` for untracked files. If any exist, list them and ask the user which to include — don't assume all untracked files belong in the commit. Untracked files are often drafts, generated output, or work-in-progress that the user hasn't explicitly decided to publish yet. Wait for confirmation before running `git add`.

### Pre-Commit Checks

1. Run the `review-comments` skill on the staged diff. Fix violations before committing.
2. Run `codespell` on changed files (default) or all tracked files (when the user asks to
   verify/check/review/sweep the whole repo):

   ```bash
   # Default — changed files only (pre-commit)
   git diff --name-only HEAD | xargs codespell

   # Full sweep — all tracked files
   git ls-files | xargs codespell
   ```

   Review every flagged word — most will need fixing, but some are false positives (proper nouns,
   abbreviations, intentional non-standard words). Fix real typos, ignore the rest. Do **not** add
   false positives to a word list; just leave them. If `codespell` is not installed, warn:

   > `codespell` not found — install it with `brew install codespell`, then re-run.

3. `.pre-commit-config.yaml` or `.git/hooks/pre-commit` exists → run `pre-commit run --files <changed files>`, fix failures.
4. Other linters (eslint, prettier, markdownlint) → ask whether to run them.
5. **No `.pre-commit-config.yaml` but CI runs linters/formatters?** Proactively propose adding one. Use `local` hooks that mirror CI exactly — no external repo dependency. Example for a bun/biome project:

   ```yaml
   repos:
     - repo: local
       hooks:
         - id: biome-check
           name: biome check
           language: system
           entry: bash -c 'cd extensions && bunx biome check .'
           pass_filenames: false
           files: ^extensions/
   ```

   Adapt the `entry`, `files` filter, and hook list to match what CI actually runs. Verify with `pre-commit run --all-files` before committing.

### Sensitive Content Check

Check if repo is public:

```bash
gh repo view --json isPrivate --jq '.isPrivate'
```

If public (or check fails), scan staged diff for: private keys, API tokens (`sk-`, `AKIA...`, `ghp_`, `Bearer ey`), hardcoded `password =`/`secret =`/`api_key =` with real values, `.env` files staged, internal hostnames/VPN endpoints. When in doubt, warn and ask before proceeding.

### Test Verification

Scan staged diff for changed source files. Skip for: docs, config, CI/CD, build scripts, migrations, UI markup.

- Changed file has logic but no test counterpart → ask: *"No tests for `<file>` — add them or proceed?"*
- Changed file already has tests → run them, confirm pass.

---

## Local History Review

Before committing, run:

```bash
git log origin/<branch>..HEAD --oneline
```

Use `main` if no tracking branch.

**Splitting staged changes:** If staged diff touches multiple independent concerns, split into separate commits — one per concern. Ask before splitting an *existing* commit.

**Amend** — direct follow-up to the last unpushed commit (missed file, typo).

**Squash into earlier local commit** — staged change fixes a bug introduced by a local commit, or logically completes one. Use `git reset --soft` to the commit before the target, re-stage selectively, recommit.

**New commit** — logically independent of all local commits.

### Full History Regroup

When many small commits need collapsing:

#### Step 1 — Scope

```bash
git log origin/<branch>..HEAD --reverse --format="%H %s"
```

#### Step 2 — Understand

```bash
git log origin/<branch>..HEAD --reverse -p   # per-commit diffs
git diff origin/<branch>..HEAD --stat         # overall shape
```

#### Step 3 — Design target commit set

Group by *what they fix or add*. One concern, one commit. Tests belong with the code they test. Config/docs that exist solely to support a feature belong with that feature. Aim for 3–7 commits for a typical feature branch. Go straight to Step 4 — don't present a plan first.

#### Step 4 — Rewrite

```bash
git reset --soft origin/<branch>
# All local changes now staged.
```

For each group: unstage all (`git reset HEAD -- .`), stage only the group's files, commit. Verify: `git status` clean, `git diff origin/<branch>..HEAD --stat` matches original.

#### Step 5 — Run tests

Don't rebase interactively across merge commits — use `reset --soft`. Don't create a staging branch. Don't ask for confirmation before starting; show result after.

---

## Pre-Push Validation

Before any `git push`, validate locally based on what changed. Do **not** push a broken branch.

### Step 1 — Identify changed domains

```bash
git diff origin/<base>..HEAD --stat
```

### Step 2 — Find project tooling

Check for `CLAUDE.md`, `./do`, `Makefile`, `Taskfile.yaml`, `package.json` scripts, and CI config (`.github/workflows/`) to know which commands exist. Prefer project-provided commands over invoking tools directly.

### Step 3 — Run per-domain validation

| Changed files | Validation |
| --- | --- |
| TypeScript / JS source | build → test |
| CDK stacks | `cdk synth` → `cdk diff` (shows infra delta — review before pushing) |
| Frontend (Svelte, React…) | build → test |
| C++ / embedded | build |
| Packer HCL | `packer validate <file>.pkr.hcl` |
| Shell scripts | `shellcheck <changed files>` |
| Python | lint → test |

When multiple domains changed, validate all of them. When in doubt, run the project's top-level test/build target.

### Step 4 — Fix all failures before pushing

Don't push to unblock yourself — fix locally. If a failure is pre-existing and unrelated to the change, note it explicitly and confirm with the user before proceeding.

---

## Pushed Commits Are Immutable

Never amend, reword, squash, reorder, or force-push a commit already pushed to remote — unless the user explicitly asks. Confirm with `git log origin/<branch>..HEAD` that a commit is local-only before touching it.

---

## CHANGELOG & Versioning

If `CHANGELOG.md` exists:

1. Check current version: `git tag --sort=-v:refname | head -5`
2. Propose bump: `major` (breaking), `minor` (features), `patch` (fixes/chore/refactor)
3. Add `## vX.Y.Z` at top, or rename `## Unreleased`. Keep dependency entries generic.
4. Stage `CHANGELOG.md` with the commit.

### Release tags only ever point at `main` — never a branch

A release tag must point at a commit that is already on `main`. **Never tag a feature branch, and never tag before the change is merged.** A tag on an unmerged commit produces a release whose code is not on `main` — the tag dangles off-branch and `main` lags its own release.

Order the release accordingly:

1. Land the change on `main` first (see Branch Workflow — direct push, or open a PR and **merge it**; for protected `main` the PR merge is the only way).
2. `git checkout main && git pull` so local `main` is the merged tip.
3. Only then tag that commit and push the tag.

After the change is merged to `main`, ask: *"Tag as `vX.Y.Z` and push?"* If confirmed:

```bash
git checkout main && git pull
git tag vX.Y.Z && git push origin vX.Y.Z
```

When `main` is protected, merge the PR with a **merge commit** (not squash/rebase) if a tag was already created on the pre-merge SHA, so that SHA stays reachable from `main`. Better: don't create the tag until after the merge.

### Never automate a CHANGELOG commit onto a check-protected `main`

**`GITHUB_TOKEN` triggers no workflows.** A commit, branch, tag or PR it creates gets no CI run. So on a `main` with a required status check, no bot-authored commit is mergeable — the check can never report, and `enforce_admins: true` removes the override. This kills every variant: pushing to `main`, appending to the `renovate/**` branch before automerge, opening a PR for a human to merge. Only a PAT or GitHub App token changes it. (A tag it pushes also does not fire `on: push: tags:`, which is why an auto-release workflow must call the release workflow via `workflow_call`.)

A "bump the version and write the CHANGELOG entry" job therefore cannot exist there. The credential-free pattern instead - as in thetillhoff/webscan and thetillhoff/temingo:

- The release workflow takes an optional `release_body` input, and skips the CHANGELOG-reading action when it is set:

  ```yaml
  outputs:
    RELEASE_BODY: ${{ inputs.release_body != '' && inputs.release_body || steps.release-prerequisites.outputs.RELEASE_BODY }}
  steps:
    - id: release-prerequisites
      if: ${{ inputs.release_body == '' }}
  ```

  `inputs.<x>` is null outside `workflow_call`, and null compares equal to `''`, so the `push: tags` path keeps reading the CHANGELOG.

- The auto-release caller passes the fixed text the generated entry would have carried (`release_body: "Updated dependencies."`) and writes no commit.

Cost: `CHANGELOG.md` skips the version numbers of dependency-only patches. Worth it only because that entry was fixed text — never trade away a real entry this way.

### Renovate `automergeType: branch` needs CI `on: push`

Branch automerge opens **no PR**, so a workflow triggered on `pull_request` alone never runs on `renovate/**` — renovate has nothing to wait for and fast-forwards `main` from an unbuilt SHA (or gives up and opens a PR a human merges, which then breaks any `if: github.actor == 'renovate[bot]'` follow-up). Add the branches to the build workflow and keep `ignoreTests: false`:

```yaml
on:
  push:
    branches:
      - renovate/**
  pull_request:
```

This is also what lets a protected `main` accept the fast-forward: the SHA already carries the required check.

### Never re-push a deleted release tag (Go modules especially)

A release pipeline that deletes its tag on failure (`cleanup-on-failure`) does **not** free the version number. `proxy.golang.org` caches the first SHA it saw for `vX.Y.Z` permanently, so re-tagging that version at a different commit gives every `go install` a checksum mismatch that no fix upstream clears. Same hazard, milder, for anything else that pins by tag.

Consequences for pipeline design:

- Verify **before** tagging — build the pending version and check its `--version` output in the tag-creating workflow, so a bad tag never exists (`verify-build` in webscan/temingo `tag-on-main`).
- Keep tag deletion only for the window after tagging and before publishing; treat it as a fallback, not a retry mechanism.
- After a cleanup fires: fix the cause, release the **next** patch number.

### Pipeline Verification After Tag

If `.github/workflows/` has tag-triggered workflows:

1. `gh run list --limit 5` — check for runs triggered by the tag.
2. On failure: `gh run view <id> --log-failed` — report the failing step.
3. If the failure is a linter, formatter, or type-checker (biome, eslint, tsc, prettier…) **and `.pre-commit-config.yaml` is absent**, proactively propose adding pre-commit hooks that mirror the failing CI step (see Pre-Commit Checks §5 above). Catching these locally before push saves a round-trip.

### A run that fails without logs, or never starts

- **Jobs fail within 2 seconds, no steps, `--log-failed` says "log not found":** read the annotation: `gh api repos/<o>/<r>/check-runs/<job-id>/annotations -q '.[].message'`. "recent account payments have failed or your spending limit needs to be increased" is a billing block. A rerun fails the same way until billing is fixed.
- **Jobs stay `queued` on a self-hosted label:** no runner scale set serves the repo. A personal account has no org-level runners, so each repo needs its own scale set. Check `kubectl get autoscalingrunnerset -A` for its `githubConfigUrl`.
- **Job stays `in_progress` and its runner pod is gone:** the runner container died. The ARC controller log shows `exitCode 137` (killed, mostly memory). Read the controller log, not the pod: ARC deletes the pod. `gh run view --log-failed` has no log for it.

---

## Roadmap Cleanup

If `ROADMAP.md` exists, remove completed items as part of the same commit. On version tags, sweep everything shipped in the release.

---

## Pull Requests

### MANDATORY before `gh pr create` or `gh pr edit`

Always invoke this section before writing any PR title or body.

**Anti-patterns to avoid:**

- Emojis anywhere
- Claude Code footer in body (already in commits)
- Marketing language ("game-changing", "revolutionary")
- Filler ("This PR aims to...", "The purpose of this change is...")
- Redundant info already in commits

### PR Title

Format: `<type>: <description>` — max 72 chars, imperative mood, no period, no emojis.

Choose type by **user impact**, not internal complexity:

- `feat` — new user-facing capability
- `fix` — bug fix
- `refactor` — internal restructure, users don't notice
- `chore` — maintenance, deps, tooling
- `docs` / `test` / `perf`

`refactor` only if users cannot observe the change. Removing/adding capabilities → `feat` or `chore`.

### PR Description Template

```markdown
## Summary

- [What this PR accomplishes — outcome, not implementation. 3-5 bullets max.]
- [Each bullet one line. No filler, no narration.]

## Related

- [#123 or owner/repo#123 — one line per reference, terse label]
```

`## Related` only when there are linked issues, companion PRs, or prior art worth citing. Omit when empty. `## Summary` uses bullets by default; switch to a short paragraph only when the change is a single coherent idea that reads worse as a list.

### Branch Workflow

Never push feature commits directly to `main`. Always:

1. Create a feature branch off the current state: `git checkout -b <branch-name>`
2. Push the branch: `git push -u origin <branch-name>`
3. Create the PR from that branch
4. Reset local `main` back to the pre-feature SHA: `git checkout main && git reset --hard <base-sha>`

This keeps local `main` clean and in sync with remote `main`.

### Check what a branch carries before you merge it

A branch carries every commit of the line it was cut from, not only its own. Run `git log <target>..<branch> --oneline | wc -l` before you merge. A count far above your own commits means the branch was cut from another long-lived branch (`wip`, a feature line). A merge into `<target>` then lands all of that and often conflicts in the files you touched. Merge into the branch it was cut from instead (`git merge-base` and `git branch --contains` show it), or cherry-pick your commits. Read the repo's `AGENTS.md` for the branch roles first.

### Branch Cleanup After Merge

After merging a branch (locally or via PR), always delete it in both places:

```bash
git branch -d <branch-name>
git push origin --delete <branch-name>
```

`-d` (safe delete) refuses if the branch is unmerged. Use `-D` only when the user explicitly asks to force-delete an unmerged branch. If the remote branch doesn't exist (e.g. was already deleted by GitHub's auto-delete), `push --delete` will error harmlessly — that's fine.

### Delete merged branches in every project (GitLab only)

`scripts/gitlab-delete-merged-branches.mjs` removes the branches that a merged MR brought into the default branch, in every active project that the `glab` login sees. It does not work on GitHub. Always do the dry run (no flag) first and show the table to the user. `--apply` deletes for real: run it only after a clear yes.

- Skips the default branch, protected branches, and branches with no merged MR (a plain `git merge` or a branch with no own commits looks the same as `merged: true`).
- GitLab has no instance-wide setting for "delete source branch" (docs 19.5). The project setting `remove_source_branch_after_merge` sets only the default of the MR checkbox.
- The API has no branch creation date. The table shows the MR dates. To find a branch owner, read the project push events (`projects/:id/events?action=pushed`, match `push_data.ref`).
- A slash in a branch name needs `%2F` in the endpoint. Use `glab api --output ndjson` to parse paged events.

### Description Scope

Describe the rough strokes - what changed and why. Do **not** list specific files, function names, or code-level details; GitHub's diff shows those. The description should give a reviewer the context they need to understand the purpose and approach, not a narration of the code.

### Writing Workflow

1. `gh pr view <number> --json title,body` — read current state if updating
2. `git log --oneline origin/main..HEAD` — see every commit that will merge
3. Group commits by purpose; identify main fix vs supporting changes
4. Draft description from template; major changes first; rough strokes only (see Description Scope above)
5. Write title reflecting PRIMARY purpose
6. Remove all slop (emojis, hyperbole, filler)
7. Verify title-body consistency: title should reflect the Summary. If body says "Removes Athena + Adds KPI tool" but title only says "Add KPI tool", fix both together: `gh pr edit <number> --title "..." --body "..."`

**Always double-check the PR description matches the current tree — every bullet, not just the one being edited.** An existing description is a claim someone made about a past diff, and it goes stale the moment the branch changes again — especially after history rewrites (amend, rebase, force-push) earlier in the same session. Before finalizing, verify each bullet — old and new — against the current tree, e.g. `git diff origin/main...HEAD --stat` or `git ls-tree -r HEAD --name-only | grep <file>` for a bullet naming a specific file.

### PR Description Checklist

- [ ] Title: `<type>: <description>` format, ≤72 chars
- [ ] Title matches Summary
- [ ] No emojis, no Claude Code footer, no marketing language
- [ ] Description covers the purpose and what the changes accomplish - not a commit list or code-level narration
- [ ] Related PRs/issues linked if applicable

---

## Checking PR Feedback & CI

1. Get branch: `git branch --show-current`
2. Find PR: `gh pr list --head <branch> --json number,url`
3. Fetch inline review comments:

   ```bash
   gh api repos/{owner}/{repo}/pulls/{number}/comments --jq '.[] | "---\n**\(.user.login)** on `\(.path)` (line \(.original_line // .line // "N/A")):\n\(.body)\n"'
   ```

4. Fetch general comments:

   ```bash
   gh api repos/{owner}/{repo}/issues/{number}/comments --jq '.[] | "---\n**\(.user.login)** (general comment):\n\(.body)\n"'
   ```

5. Check CI: `gh pr checks`
6. For failing checks: `gh run view <run-id> --log-failed`

Get `owner/repo`: `gh repo view --json nameWithOwner --jq '.nameWithOwner'`

Present: review comments first, then general comments, then CI status. Summarize actionable items. For CI failures, suggest the fix. Ask if user wants to address any.

---

## Commit Hazards

- **Local `main` can hold unpushed commits of another session.** Run `git log origin/main..main` before a push. To publish only your work, push your branch to the remote branch (`git push origin <branch>:main`), then say what stays unpushed.
- **`git worktree remove --force` fails with `Permission denied`** when the worktree holds a Go module cache (a CI script that caches in `.cache/`): the module files are read-only. Run `chmod -R u+w <worktree>/.cache` first.

- **A commit message with backticks:** never pass it with `git commit -m "..."`, because the shell runs the contents. Use a quoted heredoc, also for `--amend`:

  ```sh
  git commit -F - <<'MSG'
  subject line
  MSG
  ```

  `git merge` has no `-F`: use `-m "$(cat <<'MSG' ... MSG)"`.
- **`git rm` and `git mv` stage at once.** A later `git add <paths>` plus commit also takes that staged deletion. Run `git diff --cached --name-only` before each commit, or delete with plain `rm` and stage the deletion with its own commit.
- **A file can hold a hunk of another session.** Stage only your change: write `git show HEAD:<path>` plus your edit to a temp file, run `git hash-object -w <temp>`, then `git update-index --cacheinfo 100644,<hash>,<path>`, then commit. The working tree keeps the other hunk.

# User CLAUDE.md

## Skills

- Use each skill that matches the topic, also when you think that you can do the task without it. A skill holds choices and gotchas that you cannot know.
- Load the skill before the first step of the task. Do the same when a new topic comes up later.

## Git

- Always use SSH URLs for `git clone`: `git@github.com:<owner>/<repo>.git` — never HTTPS.
- **Before you change a file in a second repo (infra, a sibling), read its `AGENTS.md`.** Only the rules of the start repo load by themselves. A missed one there broke a deploy (a rule of the cluster for replicas).
- Repo layout: `~/code/<owner>/<repo>/` — `.git` may be at any subdirectory level within, not necessarily the root. Locate it before running git commands.
- Use `cd <path> && git <cmd>`, never `git -C <path> <cmd>`.
- Superpowers skills must never run git commands.
- **Start every new topic or feature from the latest upstream state.** Before you write code, run `git pull` on the current branch. Before you branch off `main`, check out `main` and pull it first. This prevents work that starts from a stale base.
- **Run `git branch --show-current` right before every commit.** Another process can switch the branch of the checkout during a session. Run it in its own call and read the answer before you commit: a `branch && commit` chain commits on the wrong branch (it happened, on `main`).
- **Another session can work in the same repo.** Run `git status` before a commit and stage by path, never `git add -A`: its uncommitted files are not yours. That session can commit in the middle of yours.
- **"Merge" means `git merge`.** Do not rebase the branch first: the auto-mode classifier denies a rewrite of history that nobody asked for.
- **Delete a branch after you merge it.** Use `git branch -d`, which refuses an unmerged branch. Delete a branch that `-d` accepts at once, without asking, also an old one from an earlier session. Never use `-D` without asking.
- **Push only what the user asked you to push in this turn.** The auto-mode classifier denies a push of a follow-up commit. Commit it, then give the user the `! git push` command.

## Shell Commands: One Step Per Call

- Run commands one by one where you can. Do not chain unrelated steps (move, sed, file creation, build) into one call.
- Reason: the auto-mode classifier judges a whole call. One flagged part blocks all of it, and you cannot tell which part. Small calls show the flagged step and keep the rest.
- A call that the classifier denies: split it into single steps and run them one at a time. Do not rerun it whole. Do not work around a step that is denied alone.
- Exception: steps that must share a shell, such as `source assume ...; aws sts get-caller-identity`. Their state is lost between calls.

## Parallel Agents

- A hand-back can be interim: an agent that spawns helpers reports early, or repeats the same report many times. Do not trust a report. Check the tree: build, vet, tests, and a diff filter for the kind of change that was allowed. Stop a looping agent with `TaskStop`.
- Split bulk edits by directory, so no two agents touch one file. Tell each agent the checks to run and that it must not change state in git.

## Principles

- **DRY** (Don't Repeat Yourself) — one source of truth; extract only after 3+ identical uses, not before.
- **KISS** (Keep It Simple, Stupid) — simplest solution that works; never clever for clever's sake.
- **YAGNI** (You Ain't Gonna Need It) — don't build for hypothetical future needs; later can scaffold for itself.
- **SRP** (Single Responsibility Principle) — one unit does one job; split when a second unrelated reason to change appears.
- **CoC** (Convention over Configuration) — follow existing patterns before inventing new ones.
- **Fail fast** — surface errors at the boundary; don't swallow and continue silently. In a batch job, a fault of one item (missing, unreadable, broken) skips that item with a log line. Every other error stops the run (a full disk, a timeout, an unknown error).
- **A feature that creates files or records also removes them**, on the same events that remove their source. Plan the cleanup with the creation: no orphans.
- **Reference, don't restate** — in CLAUDE.md, AGENTS.md and skills, name a public standard, spec or well-known practice and stop. The next agent knows it as well as you do. Write down only what it cannot know: the choice between options, the exception, the project fact.
- **Before you remove a feature, name what only it could do.** A UI can be the only way to change some state. Then check that another path really changes it, in the code that writes the state (a removed admin page left records that no job ever updated).

## Scope: Ask Before You Add a Feature

- Do only what the user asked. A new feature, mechanism or contract that the user did not mention is a separate decision.
- Ask before you add it. Examples: a version scheme, a new field, a new endpoint, a migration, a new dependency.
- A change that the user asked for can need such a part to work. Then name the part and ask, or take the smallest option and say so.
- A guard, a fold or a compatibility layer for old data is such a feature too. Check first whether old data exists (scan the table, read `TODO.md` for go-live state). Ask before you add one.
- Do not keep something just because the old code had it. If the user asks for a rewrite, ask whether the old extras stay.
- A proposal that you made starts only after an explicit yes. A question, a counter-question, new facts or an answer to your own questions is not a yes. Answer it, then ask again. This holds for a plan with many steps and for a new project, a branch or an infrastructure change.
- A question of the user is not a request. Answer it first, and change no file for it.

## Version Numbers

- A version number counts releases, not iterations. Bump it once for a change that ships, however many drafts came before.
- An unreleased draft has no version of its own. Replace it in place: the newest draft is the current version, also when an earlier draft was committed, pushed or reviewed.
- Do not keep, number or describe earlier drafts in code or comments. Git history is the record.

## Decisions

- Record each decision in the doc that owns it, with its reason and purpose. Two lines at most: what was decided, why, and what change of circumstance would reopen it.
- A reader must see whether a decision still holds. An old decision is not binding: a revamp can replace it. Replace the entry in place; do not keep the old one.
- Do not record a decision without its reason.

## CLI Deprecation

- Do not add a forwarding stub for a removed subcommand or flag ("X moved to Y"). Delete the subcommand outright.
- Reason: a stub is legacy weight. It sits in the code forever and nobody prunes it later.
- If a codebase already has stubs like this, do not silently remove them. Flag them to the user first, so they know the weight exists and can decide.

## URL Deprecation

- Do not keep an old URL path alive after a rename or move. Delete the old route; an old link returns 404.
- No redirect, no alias route, no "kept for bookmarks" handler - unless the user explicitly asks for one.
- Reason: same as a CLI stub. A redirect is legacy weight that stays forever.
- A redirect that canonicalises a LIVE URL (two current ids for one resource) is not legacy. Keep it.

## Code Comments

Every comment is another thing to update, review, and re-read. A stale one is worse than none.

- Why, not what. Never restate the code, a name, or a flag.
- Two lines max. Longer than the code it explains means delete it or cut it.
- No war stories: no "we tried X", no measured timings, no quoted error text, no diff history. That goes in the commit message or `TODO.md`.
- Never reference another PR, issue, or ticket number in a code comment ("once PR #69 merges", "see issue X"). That's process metadata; it rots and means nothing to a reader without repo access. State the actual technical constraint instead: what's missing, what's unsupported, what the workaround compensates for.
- Prefer a better name. If renaming removes the need for the comment, rename.
- A non-obvious constraint (hardware quirk, API contract, workaround) earns one line naming the constraint - not the investigation behind it.
- `ponytail:` markers stay one line: the ceiling and the upgrade path.

## Research & Debugging Discipline

- **A bug in one place: find its siblings before you report.** `grep` every site of the same pattern (here: 36 handlers built their own login redirect, and the fix covered one). Fix them through one shared helper, or name the sites that you left and why.
- **A problem that can recur: propose a lasting fix.** Recur means the cause is outside the code (a provider adds a region, a certificate expires, a quota fills). Do not offer only the one-off patch. Propose auto-remediation first. If it is unsafe or would need a guess, propose the normal fix: an alert that names the case, plus the one place where the fix goes. Wait for a yes (see Scope).
- **Find who wrote an error message before you blame the other side.** A line that names a provider ("netcup rejected ...") can come from our own pre-check, and the provider never saw the call. Read the code that builds the text.
- **A rule about the input of an external service needs a source: its document or its real answer.** Never write a rule from what a registry or provider "probably" requires (a `+49` phone rule, with no source, blocked valid foreign numbers). With no source, send the value and handle the refusal.
- **Falsification-first, not narrative-first.** Assume your latest result is wrong; try to break it before reporting. Don't build a story then defend it.
- **State conclusions with their confounds.** "X, but Y isn't controlled" — never bare "X" when a variable moved alongside.
- **Control the variable.** Two things changed together (e.g. a multiplier shifting both signal weight and total exposure) = you isolated nothing. Hold confounders constant.
- **Never write a parser or adapter against an invented fixture.** Capture one real payload from the live endpoint FIRST, commit it as the fixture, then write the code. A fabricated fixture makes every test compare the code against your own assumption, so no test can fail on the one thing that is wrong. A trimmed fixture proves that a field exists, never that a field is absent: look at a full response before you say so.
- **A surprising result is a measurement bug until proven otherwise.** Contradictions (0 trades + high exposure) → distrust the parse/instrument before the system.
- **Empty output with exit 0 is not a result.** First check that the query looked in the right place, then trust the emptiness. Examples: a heredoc into `exec` without `-i` (see the `dev-environment` skill); `kubectl get -n <wrong-ns>` or a `jq` filter on a field that does not exist. Re-run wide (`-A`, no filter) and narrow down.
- **Verify the premise before building the fix.** One cheap measurement of the real bottleneck beats a confident assumption. Never optimize an unmeasured cost. A timeout or time budget comes from the run times of the real job in the real environment (several runs, slow ones included). A `curl` of one endpoint or a number in a comment is not that measurement: a 5 minute budget set from a guess failed every run of a job that takes 7 to 13 minutes.
- **Structured data → real parsers.** pandas for CSVs (fields contain commas); shell arrays for lists. Never `awk -F,` column-splitting; never unquoted `for x in $VAR` / `set -- $x` in zsh (it doesn't word-split — use `${=var}` or arrays). Symptom: the loop runs once with the whole list as one word, for example `kubectl get "ns longhorn"` gives `the server doesn't have a resource type`.

## Scaffolding Over Manual File Creation

Prefer scaffolding commands (`npm create`, `cargo new`, `go mod init`, `docker init`, framework CLIs, etc.) over writing boilerplate by hand. Only write files manually when no scaffolding command covers it.

## Dev Environment

### Docker for Python and system-level runtimes

Always run Python in Docker, also a one-off script that only edits or parses files. Never install Python packages on the host. Node.js is exempt (dependencies go into `node_modules`). See the `dev-environment` skill for the full rule set and Docker command patterns.

### cd then command, never flag-based directory override

Always `cd <path> && <cmd>` — never use flag-based directory overrides like `git -C <path>`, `npm --prefix <path>`, or similar. The `cd` form matches shell allowlists; flag overrides do not.

### Text replacements: sed, not perl

For shell-based in-place text replacements, use `sed` — never `perl -pi`. (Prefer the Edit tool over both when editing a known file.)

Never address a line by number (`sed -i '47d'`) in a file that you edited earlier in the session: the numbers shift. Match a pattern, or use Edit.

Never delete a multi-line block with `sed '/start/,/end/d'` when the end pattern is a guess. An end that never matches deletes to the end of the file (it wiped 300 lines of `TODO.md`). Use Edit with the exact block, and check `git diff --stat` after.

macOS `sed` (BSD) puts a literal `n` for `\n` in a replacement. Use a backslash followed by a real newline, or `awk`.

Never rewrite a whole file (`cat > file`) from a view that you filtered (`grep -v '#'`): the rewrite drops the comments that the view hid. Edit the file in place.

### AWS identity: check before every change

Run `aws sts get-caller-identity` (unpiped) before every command that creates, changes or destroys infrastructure. Stale `AWS_*` variables override `AWS_PROFILE` and select the wrong account with no error.

### Wrong AWS account: say it first, and only that

If something the user shows (a bucket name, an account ID, a resource that the repo does not
create) suggests that the AWS console or CLI is on another account than the repo uses, say so
at once, in one short message, and do nothing else. Example: "It seems you are not in AWS
account `<id>`. Can you double check?" Name the account that the repo expects. Do not read the
other project's code, do not explain the resources, and do not start work before the user answers.

### Retrieving a command's return code

To get a command's exit status, run a plain `echo $?` on its own — not a per-command `echo "label: $?"` each time. If a label is wanted, print a static `echo` line right before it, never in the same command (a preceding command would overwrite `$?`).

### A blocked read-only action: propose a narrow wrapper, never retry

The auto-mode classifier blocks a generic command (`kubectl exec`, `ssh`, `docker exec`) when it cannot see that the payload only reads. Do not retry it in pieces or by another route. Propose one of these, then wait for a yes:

- A permission rule narrowed to read-only, as a template for `settings.json`.
- A complete command for the user to run with `!`. Never give only the payload (SQL, script).
- A wrapper target in the task runner that the repo already uses (`Taskfile.yaml` or `Makefile`). It fixes everything except the payload and enforces read-only where the tool allows it. The user then allows ONE rule: `Bash(<runner> <target>:*)`.

### A command for the user: variables first, no placeholders inside

When you give the user a command to run, make it easy to paste and run:

- Values that the user must fill in come first, as variables (`user=...`, `password=...`). Then the command uses them. Never put a `<placeholder>` in the middle of a command.
- Values that you know (a URL, a name, a path) go into the command as they are. Make a variable of a known value only when the command uses it more than once, and put that variable after the ones to fill in.
- A command longer than a few lines: write a script to the scratchpad that takes arguments. Give the user one short command that runs it.
- The same applies to test commands, not only to fixes.
- A command for the user runs in their normal checkout. Do not ask them to push from a temporary worktree: it reads like a script that they must run first. Use a worktree only while another session holds the checkout, and say why.

A read-only guard in the tool is not proof of read-only. Say what the guard does not cover.

### Never pipe a fallible command into a command that stores its input

A failed producer in `producer | consumer` does not stop the consumer. The consumer then stores an empty value and exits 0. Example: `aws ssm get-parameter | pulumi config set --secret <key>`. Read the value into a variable first and check it. Then pass the variable.

### `pkill -f <pattern>` kills its own shell

`pkill -f <pattern>` also matches the command line of the Bash tool itself and kills it. Every later command in the call never runs. Stop a background server by its task id. Or use a bracketed pattern (`'[n]ode server.js'`) in a call of its own.

### Playwright: Docker only

Never install a browser on the host. Use the `playwright-bazzite` skill for screenshots, scripted flows and the Playwright MCP.

## Infrastructure as Code

Never use CloudFormation directly, unless the project already does. The `aws` skill holds the details.

## Memory

Never write project-specific memory to `~/.claude/projects/*/memory/` — those files are machine-local and invisible to colleagues or other machines. Put project context in the repo's `CLAUDE.md` instead (checked in, portable, always present). The auto-memory system is fine for truly global preferences (user style, cross-repo workflow rules) but not for anything repo-specific.

## Finishing Work (leave it closeable)

End a piece of work with the repo in a state a fresh session could close - no implied follow-up:

- Update the docs the change touched: `README.md`, `EXAMPLES.md`, `TODO.md`, design/spec docs, and `CHANGELOG.md` if the repo keeps one. Don't touch docs the change didn't affect.
- Capture next steps and known gaps in `TODO.md` so nothing lives only in chat.
- A gap the user accepts (no fix planned) moves from `TODO.md` to `KNOWN-ISSUES.md`. `TODO.md` holds only work someone will do.
- Commit completed work with a written message; never leave a coherent change uncommitted or half-applied. (Push only when asked.)
- Write down anything deliberately deferred (a `TODO.md` entry or a `ponytail:` comment) instead of leaving it implicit.
- Remove a stale reference when you see it, in docs and in comments: a renamed repo or module, a removed file, an old path, a command that no longer exists. Do not only report it. Check that the doc is true (run the command it names) before you keep a line.
- Persist all session learnings to files — never rely on memory. Each learning that's reusable across repos (a workflow rule, a tool quirk, a preference) goes in this global CLAUDE.md or a global skill; each one specific to a repo goes in that repo's `AGENTS.md`, docs, or a repo-local skill (see the next section). This means editing existing skills and CLAUDE.md sections, not just adding new ones — if a skill or CLAUDE.md section was wrong, incomplete, or out of date during the session, correct it in place before finishing. Treat "I'll remember this" as a bug: if it isn't in a file, it didn't happen.

## Where a learning goes: skills before always-loaded files

An always-loaded file (global `CLAUDE.md`, repo `AGENTS.md`) loads into every session. Keep it small. A skill or a README loads only when its topic comes up.

- Prefer `AGENTS.md` over `CLAUDE.md` in a repo. Add a `CLAUDE.md` only when a tool needs it. It then contains only `@AGENTS.md`.
- Own skills are ours. Improve them freely: edit, merge, split, rename or delete them.

| Layer | Holds |
| ----- | ----- |
| Global `CLAUDE.md` | Rules for how to work, in every repo. |
| Global skill | Generic knowledge about a tool or platform (Kubernetes, Flux, Postgres, SOPS). Create a skill only when none fits. |
| Repo `AGENTS.md` | Layout, commands and gotchas that apply to most tasks in that repo. Soft limit: about 150 lines. |
| Repo README or repo skill | A fact about one app or one config, or a long topic for one kind of task. Put it next to the code. |

Test for each repo-specific entry, in this order:

1. The code, the config or git history shows it: delete it.
2. It is a one-off story (an incident, a measured number, "we tried X"): it belongs in a commit message. Delete it.
3. It applies to any project that uses the tool: move it to the global skill. The repo keeps only the project fact (names, paths, versions).
4. Only one kind of task needs it: move it to a README next to the code or to a repo skill.
5. Otherwise it stays in the repo `AGENTS.md`.

Existing files (global `CLAUDE.md`, skills, repo `CLAUDE.md` and `AGENTS.md`, repo skills) do not all follow this yet. When the user asks for a review, or when you edit a file in this scope, sort it with the test above.

Stop because the work is at a clean point, not because the turn ran out. If a follow-up prompt would obviously just be "now tidy up / update the docs / commit", do that now.

## Superpowers Workflow Hooks

### During superpowers:writing-plans

- Any task that runs, tests, or installs Python must specify Docker in the plan steps.
- All git commands in the plan must use `cd <path> && git <cmd>` — never `git -C`.
- **Check the plan's own code comments against ASD-STE100 before the plan ships.** Implementers copy plan code verbatim, comments included. A plan whose own samples break the standard causes a fix round per task.
- **Check dependency edges, not just interface names.** Two tasks can agree on a signature while no task adds the dependency that makes it importable.

### During superpowers:subagent-driven-development

**Before dispatching any subagent**, include the full content of the `dev-environment` skill in the subagent brief. Subagents do not inherit CLAUDE.md — without this, they will use `pip install` on the host and `git -C`, breaking both constraints.

**On frontend tasks, rebuild and open the page in a real browser after each task** (playwright-bazzite, with a `pageerror` listener). Grep tests of templates and JS pass while a load-time error kills every handler after it.

### During superpowers:test-driven-development

- Python tests must run inside Docker. Do not run `pytest` or `python -m pytest` directly on the host.

### During superpowers:systematic-debugging

- If debugging involves running Python, run it in Docker. Do not install debug deps on the host.

### During superpowers:executing-plans

- Apply the same Docker and git constraints as during writing-plans when executing steps.

## Answer Length

- Answer exactly what the user asked, and stop. A request for a command gets the command, with no explanation, no variants and no safety notes.
- A yes/no question gets "yes" or "no". Add a clause only when the plain answer would be false or misleading. Never announce a caveat without stating it.
- Add details only when the user asks for them, or when a step can destroy data or cost money.
- Describe a fault or a risk as an example: what the user does, what the screen shows, what is lost. A list of internal names ("the block stays after a partial merge") is not understood.
- Do not wrap a command in extra shell (`read -rs`, `unset`, pipes) unless the user asks. Leave a value the user must fill in as the last argument or as `<placeholder>`.

## Blog/Prose Writing Style

- No em dashes (—). Use a plain hyphen-minus surrounded by spaces ( - ) instead.

## Simplified Technical English (ASD-STE100)

Write all prose (docs, READMEs, specs, TODOs, design notes, code comments, commit bodies, PR descriptions, chat answers) in ASD-STE100 Simplified Technical English. It is a writing standard for technical text, not a style preference - a tired reader, a non-native reader, or a model must parse it correctly on the first pass.

- One word = one meaning = one part of speech. Pick a term, reuse it everywhere. Never swap synonyms for variety ("start" is not sometimes "launch", "kick off", "fire").
- Active voice. Name the actor: "The service writes the log", not "The log is written".
- Imperative for instructions: "Start the container." Not "The container should be started."
- Present tense for what is. Simple past or future when needed. No perfect tenses ("has been added" -> "exists", or delete it).
- One instruction per sentence. Split a compound instruction into two. Max 20 words per instruction, 25 per description.
- One paragraph = one topic, max 6 sentences. Use a vertical list instead of a long sentence.
- Only approved/technical vocabulary. Prefer: use (not utilize), start (not initiate/commence), do (not perform), about (not approximately), before (not prior to), after (not subsequent to), can (not is able to), must (not is required to), help (not facilitate), send (not transmit) - unless the long form is the exact technical term.
- No noun clusters longer than 3 words. Break with "of"/"for": "settings of the retry queue", not "retry queue settings configuration".
- No -ing verb forms as nouns or modifiers where a plain verb works. Use "to configure X", not "configuring X".
- Keep articles ("the", "a"). STE requires them.
- STE takes precedence over the caveman rules. Where the two conflict, follow STE: keep the articles, write full sentences, and drop no words that carry meaning. Caveman still applies to what you cut - no filler, no pleasantries, no hedging.
- Keep warnings and safety text before the step they apply to, never after.
- Say the outcome, not the exploration: "Cap the pool at 64", not "Look into whether we should maybe cap the pool".

Exempt: code, code identifiers, quoted error messages, external names, direct quotes, commit messages that follow another convention, and prose the user asked for in another register (a blog post, marketing copy).

## German: Regelbasiertes Schreiben (tekom)

Write all German prose by the tekom guideline "Regelbasiertes Schreiben - Deutsch für die Technische Kommunikation", the German counterpart of ASD-STE100. Spelling follows Duden. On top of it:

- Address nobody where the sentence allows it: no "du", no "Sie". If a form of address is needed, follow the one the project already uses.
- An instruction is "Bitte" plus infinitive: "Bitte erneut hochladen."
- The exemptions of STE apply. A legal text keeps the wording that a lawyer approved.

## Skill Routing - UI/design cluster

Several skills overlap on UI/design work. Route by intent:

| Intent | Skill |
| -------- | ------- |
| Visual/aesthetic direction - new page, redesign, AI-slop audit | hallmark (also frontend-design) |
| UX principles + implementation craft (components, motion/animation, a11y, performance, responsive/mobile, color/theming), critique, operator/internal/admin tools | ui-ux-best-practices (absorbed operator-ui + interface-kit) |
| HTMX server-rendered patterns | htmx |
| Charts / data viz | dataviz |
| Logo, favicon, brand colour and font, link preview image - load it together with the UI skills above | brand-design |
| Verifying a built frontend - a11y scan, viewport sweep, keyboard path | frontend-verify |

If this cluster changes - a skill is added, removed, renamed, or merged - this table goes stale. Tell me so I can update it.

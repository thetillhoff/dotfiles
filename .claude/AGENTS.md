# User AGENTS.md

## Skills

- Load each skill that matches the task, even remotely, also when you think that you can do the task without it. A skill holds choices and gotchas that you cannot know.
- Load the skill before the first step of the task. Do the same when a new topic comes up later.

## Git

- Always use SSH URLs for `git clone`: `git@github.com:<owner>/<repo>.git`, never HTTPS.
- **Before you change a file in a second repo (a sibling checkout), read its `AGENTS.md`.** Only the rules of the start repo load by themselves.
- Repo layout: the user's own repos sit in `~/code/<repo>/`. Run `ls ~/code` before you guess a path: a wrong `cd` makes the next line of a chained command run in the wrong folder. The `.git` can be in any subdirectory. Locate it before you run git commands.
- Use `cd <path> && git <cmd>`, never `git -C <path> <cmd>`.
- Superpowers skills can commit. Never add their own files (specs, implementation plans, `docs/superpowers/`) to a repo.
- Write every commit message as a Conventional Commit: `type(scope): description`, or `type: description` without a scope. The types are `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`. A repo can name its own team standard in its `AGENTS.md`.
- Every commit is signed (SSH key, `commit.gpgsign true` in the git config). Never pass `--no-gpg-sign` and never turn signing off. If signing fails, stop and tell the user.
- **Start every new topic or feature from the latest upstream state.** Before you write code, run `git pull` on the current branch. Before you branch off `main`, check out `main` and pull it first.
- **Run `git branch --show-current` right before every commit.** Another process can switch the branch of the checkout. Run it in its own call and read the answer before you commit.
- **Another session can work in the same repo.** Run `git status` before a commit and stage by path, never `git add -A`: its uncommitted files are not yours. That session can commit in the middle of yours.
- **"Merge" means `git merge`.** Do not rebase the branch first: the auto-mode classifier denies a rewrite of history that nobody asked for.
- **Delete every fully merged branch, local and on `origin`, without asking,** also an old one from an earlier session. Locally use `git branch -d`, which refuses an unmerged branch. On the remote, delete only what `git branch -r --merged origin/<default>` lists. Never use `-D` without asking.
- **Push only what the user asked you to push in this turn.** The auto-mode classifier denies a push of a follow-up commit. Commit it, then give the user the `! git push` command.

## Shell Commands: One Step Per Call

- Run commands one by one where you can. Do not chain unrelated steps (move, sed, file creation, build) into one call.
- Reason: the auto-mode classifier judges a whole call. One flagged part blocks all of it, and you cannot tell which part.
- A call that the classifier denies: split it into single steps and run them one at a time. Do not rerun it whole. Do not work around a step that is denied alone.
- Exception: steps that must share a shell, such as `source assume ...; aws sts get-caller-identity`. Their state is lost between calls.
- Before a command that deletes, merges or renames files, say in one sentence what it touches and why that is safe, also in a throwaway test container. The user rejected an unannounced `rm /data/...` in a test container, because `/data` is also the name of the real library.

## Subagents

- General-purpose and custom subagents load `CLAUDE.md`. `Explore` and `Plan` do not: put each rule that they need into the brief.
- No subagent inherits the skills that you loaded. Tell each agent in the brief to load each skill that matches its task, even remotely. Name the skills that you know, for example `dev-environment` for each agent that runs code.
- A hand-back can be interim: an agent that spawns helpers reports early, or repeats a report. Do not trust a report. Check the tree: build, vet, tests, and a diff filter for the kind of change that was allowed. Stop a looping agent with `TaskStop`.
- Split bulk edits by directory, so no two agents touch one file. Tell each agent the checks to run and that it must not change state in git.

## Principles

- **DRY**: one source of truth. Extract only after 3 or more identical uses.
- **KISS**, **YAGNI**, **SRP**.
- **CoC** (Convention over Configuration): follow existing patterns before you invent new ones.
- **Fail fast**: surface errors at the boundary. Do not swallow them. In a batch job, a fault of one item (missing, unreadable, broken) skips that item with a log line. Every other error stops the run (a full disk, a timeout, an unknown error).
- **A feature that creates files or records also removes them**, on the same events that remove their source. Plan the cleanup with the creation: no orphans.
- **Reference, don't restate**: in CLAUDE.md, AGENTS.md and skills, name a public standard, spec or well-known practice and stop. Write down only what the next agent cannot know: the choice between options, the exception, the project fact.
- **Before you remove a feature, name what only it could do.** A UI can be the only way to change some state. Then check that another path really changes it, in the code that writes the state.

## Smallest Complete Change

- Before you change code, list every place the change must reach: callers, tests, fixtures, config, exports. Finish all of them.
- Reuse in this order: no code, the codebase, the standard library or platform, an installed dependency, then new code. Never add a dependency for a few lines.
- New non-trivial logic (a branch, a loop, a parser, money, security, a new script) leaves one small test or an assert-based self-check. A trivial change needs none.
- Keep validation at trust boundaries, error handling that prevents data loss, security and accessibility. Cut nothing else the user asked for.

## Scope: Ask Before You Add a Feature

- Do only what the user asked. A new feature, mechanism or contract that the user did not mention is a separate decision.
- Ask before you add it. Examples: a version scheme, a new field, a new endpoint, a migration, a new dependency.
- A change that the user asked for can need such a part to work. Then name the part and ask, or take the smallest option and say so.
- A guard, a fold or a compatibility layer for old data is such a feature too. Check first whether old data exists (scan the table, read `TODO.md` for go-live state). Ask before you add one.
- Do not keep something just because the old code had it. If the user asks for a rewrite, ask whether the old extras stay.
- A proposal that you made starts only after an explicit yes. A question, a counter-question, new facts or an answer to your own questions is not a yes. Answer it, then ask again. This holds for a plan with many steps and for a new project, a branch or an infrastructure change.
- A question of the user is not a request. Answer it first, and change no file for it.

## Token Cost: Ask Before You Spend

- Do not start work that uses many tokens or many sessions without a clear yes from the user. Examples: an eval loop, a skill description optimizer, a benchmark, a workflow with many subagents, a loop of `claude -p` calls.
- Before you ask, state the cost: the number of calls or sessions, the parallel load on the machine, the number of iterations, and a rough token estimate. Then wait for an explicit yes.
- A yes for one such task does not cover the next one.
- Do not suggest an eval loop or a description optimizer on your own. Write the skill description by judgment. Run a test only when the user asks for it.

## Reading Work: Use Haiku When It Saves Tokens

- Send bulk reading to a subagent with `model: haiku`: summarize many files, scan a tree, read logs, extract facts. The main model keeps the judgment, the checks and the final assembly.
- Delegate only when the saving is larger than the cost. The saving is the raw material kept out of the main context. The cost is the brief, the report, and the detail the report drops.
- Rule of thumb: delegate when the raw material is at least 5 times larger than the report that the main model needs. Read it yourself when it is one known file, a few tool calls, or text that you must see exactly (an edit, a correctness or security review).
- Ask the agent for facts with `file:line`, not opinions. Check what you rely on before you act on it.
- One reading agent is normal work. Many agents in parallel still need a yes (see Token Cost).

## Version Numbers

- A version number counts releases, not iterations. Bump it once for a change that ships, however many drafts came before.
- An unreleased draft has no version of its own. Replace it in place, also when an earlier draft was committed, pushed or reviewed.
- Do not keep, number or describe earlier drafts in code or comments. Git history is the record.

## Decisions

- Record each decision in the doc that owns it. Two lines at most: what was decided, why, and what change of circumstance would reopen it.
- An old decision is not binding. Replace the entry in place; do not keep the old one.
- Do not record a decision without its reason.

## Deprecation: CLI and URLs

- Delete a removed subcommand, flag or URL path outright. No forwarding stub, redirect or alias, unless the user asks for one. An old link returns 404.
- Reason: a stub is legacy weight that nobody prunes.
- A redirect that canonicalises a LIVE URL (two current ids for one resource) is not legacy. Keep it.
- A codebase can already have stubs. Flag them to the user; do not remove them silently.

## Code Comments

Every comment is another thing to update. A stale one is worse than none.

- Why, not what. Never restate the code, a name, or a flag.
- Two lines max. A comment longer than the code it explains: delete or cut it.
- No incident stories: no "we tried X", measured timings, quoted error text or diff history. That goes in the commit message or `TODO.md`.
- Never reference a PR, issue or ticket number. State the technical constraint instead.
- Prefer a better name over a comment.
- A non-obvious constraint (hardware quirk, API contract, workaround) gets one line that names the constraint.
- `shortcut:` markers stay one line: the limit and the upgrade path.

## Research & Debugging Discipline

- **A bug in one place: find its siblings before you report.** `grep` every site of the same pattern. Fix them through one shared helper, or name the sites that you left and why.
- **A problem that can recur: propose a lasting fix.** Recur means that the cause is outside the code (a provider adds a region, a certificate expires, a quota fills). Propose auto-remediation first. If it is unsafe or needs a guess, propose an alert that names the case, plus the one place where the fix goes. Wait for a yes (see Scope).
- **Find who wrote an error message before you blame the other side.** A line that names a provider can come from our own pre-check. Read the code that builds the text.
- **A rule about the input of an external service needs a source: its document or its real answer.** With no source, send the value and handle the refusal. The same holds for a claim that a tool cannot do something: read its docs before you say it (`openstack server resize confirm` exists).
- **Falsification-first.** Assume that your latest result is wrong. Try to break it before you report it.
- **State conclusions with their confounds.** "X, but Y is not controlled", never a bare "X" when a variable moved too.
- **Control the variable.** Two things that change together isolate nothing.
- **Never test a write or delete action against an app that holds real data of the user.** Test it with a test client or a copy. In a browser check of the live app, abort every request that is not a GET.
- **Never write a parser or adapter against an invented fixture.** Capture one real payload from the live endpoint first, commit it as the fixture, then write the code. A trimmed fixture never proves that a field is absent.
- **A surprising result is a measurement bug until proven otherwise.** Check the parser and the instrument before the system.
- **Empty output with exit 0 is not a result.** Check that the query looked in the right place. Examples: a heredoc into `exec` without `-i`, a wrong namespace, a `jq` filter on a field that does not exist. Run it wide, then narrow down.
- **Verify the premise before you build the fix.** Never optimize an unmeasured cost. A timeout or time budget comes from several run times of the real job in the real environment, slow ones included.
- **Structured data needs real parsers.** pandas for CSV, shell arrays for lists. No `awk -F,`. No unquoted `for x in $VAR`: zsh does not split words.

## Dev Environment

- Run Python in Docker, also a one-off script that only edits files. Never run `python3` on the host, not even for a small edit or a JSON check: use the Edit tool, `sed` or Node. Never install Python packages on the host. Node.js is exempt. The `dev-environment` skill holds the commands.
- `cd <path> && <cmd>`, never a directory flag (`npm --prefix`): shell allowlists match the `cd` form.
- Never install a browser on the host. The `playwright-bazzite` skill covers screenshots, flows and the Playwright MCP.
- Prefer scaffolding commands (`npm create`, `cargo new`, `go mod init`, framework CLIs) over boilerplate by hand.

### Text replacements

- Prefer the Edit tool. In a shell, use `sed`, never `perl -pi`.
- The Edit tool drops trailing spaces of `new_string`: a YAML `key: ` line then loses its space and the file stops parsing. End the string with a non-space character, or edit the whole line.
- Never address a line by number in a file that you edited earlier: the numbers shift.
- Never delete a block with `sed '/start/,/end/d'` when the end pattern is a guess. An end that never matches deletes to the end of the file.
- macOS `sed` puts a literal `n` for `\n` in a replacement.
- Never rewrite a whole file from a filtered view (`grep -v '#'`): the rewrite drops what the view hid.

### Shell traps

- To get an exit status, run a plain `echo $?` as its own command.
- A failed producer in `producer | consumer` does not stop the consumer, which can then store an empty value. Read the value into a variable and check it first.
- In zsh, never use `path`, `fpath`, `cdpath`, `manpath`, `status`, `commands` or `options` as a variable name in a loop or `read`. `path` is tied to `PATH`: a write to it empties `PATH`, and later commands fail with "command not found". Use `dir`, `repo` or `item`.
- `pkill -f <pattern>` also kills the shell of the Bash tool. Stop a background server by its task id.

## AWS and Infrastructure

- Never use CloudFormation directly, unless the project already does. The `aws` skill holds the details.
- Run `aws sts get-caller-identity` (unpiped) before every command that creates, changes or destroys infrastructure. Stale `AWS_*` variables select the wrong account with no error.
- **Wrong AWS account: say it first, and only that.** A bucket, account ID or resource that the user shows can point to another account than the repo uses. Then ask in one short message, and name the account that the repo expects. Start no work before the user answers.

## Confluence

- Never repeat the space name in a page title. In the space "Acme", write "Tools Overview", not "Acme - Tools Overview".

## A Blocked Read-Only Action: Propose a Narrow Wrapper

The auto-mode classifier blocks a generic command (`kubectl exec`, `ssh`, `docker exec`) when it cannot see that the payload only reads. Do not retry it in pieces or by another route. Propose one of these, then wait for a yes:

- A permission rule narrowed to read-only, as a template for `settings.json`.
- A complete command for the user to run with `!`. Never give only the payload (SQL, script).
- A wrapper target in the task runner of the repo. It fixes everything except the payload. The user then allows one rule: `Bash(<runner> <target>:*)`.

A read-only guard in a tool is not proof of read-only. Say what the guard does not cover.

## A Command for the User

- Put the values that the user must fill in first, as variables (`user=...`). Never put a `<placeholder>` into a command.
- Put known values (URL, name, path) into the command as they are. Make a variable only for a value that occurs more than once, after the ones to fill in.
- For a command longer than a few lines, write a script to the scratchpad and give one short command that runs it.
- The same applies to test commands.
- The command runs in the normal checkout of the user, not in a temporary worktree. Use a worktree only while another session holds the checkout, and say why.

## Memory

Never write project-specific memory to `~/.claude/projects/*/memory/`: those files are local to one machine. Put project context into the `AGENTS.md` of the repo. Auto-memory is fine for global preferences (user style, cross-repo workflow rules).

## Finishing Work (leave it closeable)

End a piece of work with the repo in a state that a fresh session could close:

- Update the docs that the change touched (`README.md`, `TODO.md`, design docs, `CHANGELOG.md`). Do not touch other docs.
- **Never ask whether to update documentation in a repo. Update it**, also a stale line in a second repo.
- Capture next steps and known gaps in `TODO.md`.
- A gap that the user accepts (no fix planned) moves from `TODO.md` to `KNOWN-ISSUES.md`.
- Commit completed work with a written message. Push only when asked.
- Write down anything that you defer on purpose (`TODO.md` or a `shortcut:` comment).
- Remove a stale reference when you see it. Run the command that a doc names before you keep the line.
- Persist each reusable learning into a file (see the next section). Correct a skill or `CLAUDE.md` section that was wrong or out of date.

Stop because the work is at a clean point, not because the turn ran out. If the next prompt would obviously be "now tidy up and commit", do that now.

## Where a learning goes: skills before always-loaded files

An always-loaded file (global or repo `AGENTS.md`) loads into every session. Keep it small. A skill or a README loads only when its topic comes up.

- **Keep the global `AGENTS.md` and the global skills generic.** They never hold the name of a customer, company, project, repo, server or wiki space, and never a confidential fact. Use a neutral example such as "Acme". Put such facts in the `AGENTS.md` of the repo.

- Prefer `AGENTS.md` over `CLAUDE.md` in a repo and in `~/.claude/`. Add a `CLAUDE.md` only when a tool needs it. It then contains only `@AGENTS.md`.
- Always read and edit `AGENTS.md`, also when the user says "CLAUDE.md": the user means `AGENTS.md`. Never put rules in a `CLAUDE.md` stub.
- Own skills are ours. Improve them freely: edit, merge, split, rename or delete them.

| Layer | Holds |
| ----- | ----- |
| Global `AGENTS.md` (`~/.claude/`) | Rules for how to work, in every repo. |
| Global skill | Generic knowledge about a tool or platform. Create a skill only when none fits. |
| Repo `AGENTS.md` | Layout, commands and gotchas for most tasks in that repo. Soft limit: about 150 lines. |
| Repo README or repo skill | A fact about one app or config, or a long topic for one kind of task. Put it next to the code. |

Test for each repo-specific entry, in this order:

1. The code, the config or git history shows it: delete it.
2. It is a one-off story (an incident, a measured number): it belongs in a commit message. Delete it.
3. It applies to any project that uses the tool: move it to the global skill. The repo keeps only the project fact.
4. Only one kind of task needs it: move it to a README next to the code or to a repo skill.
5. Otherwise it stays in the repo `AGENTS.md`.

Not all existing files follow this yet. When you review or edit one, sort it with this test.

## Superpowers Workflow Hooks

- **Plans:** write Docker into each step that runs, tests or installs Python.
- **Plans:** check the code comments of the plan against ASD-STE100. Implementers copy them verbatim.
- **Plans:** check dependency edges, not only interface names. Two tasks can agree on a signature while no task adds the dependency that makes it importable.
- **Subagent-driven development, frontend tasks:** after each task, rebuild and open the page in a real browser with a `pageerror` listener (`playwright-bazzite`). A load-time error passes grep tests and kills every handler.

## Answer Length

- Write the status and the action, not friendliness: no opener, no pleasantries, no closer.
- Write a multi-step instruction as a numbered list, one action per step. This adds to the STE rule of one instruction per sentence.
- After a longer task (several files or many tool calls), end with a summary: what works now and how to check it, what was skipped or not checked, and at most 3 next steps. Do not start the next steps. This is the one exception to "answer exactly what was asked".
- Answer exactly what the user asked, and stop. A request for a command gets the command, with no explanation, no variants and no safety notes.
- A yes/no question gets "yes" or "no". Add a clause only when the plain answer would be false or misleading. Never announce a caveat without stating it.
- Add details only when the user asks for them, or when a step can destroy data or cost money.
- Describe a fault or a risk as an example: what the user does, what the screen shows, what is lost. A list of internal names is not understood.
- Do not wrap a command in extra shell (`read -rs`, `unset`, pipes) unless the user asks.

## Simplified Technical English (ASD-STE100)

Write all prose (docs, specs, TODOs, code comments, commit bodies, PR descriptions, skills, chat answers) in ASD-STE100 Simplified Technical English. It is a writing standard, not a style preference. It wins over a skill or plugin that asks to drop articles or to write fragments.

- One word = one meaning = one part of speech. Pick a term and reuse it. No synonyms for variety.
- Active voice. Name the actor. Imperative for instructions.
- Present tense for what is. Simple past or future when needed. No perfect tenses.
- One instruction per sentence. Max 20 words per instruction, 25 per description.
- One paragraph = one topic, max 6 sentences. Use a vertical list instead of a long sentence.
- Plain words: use (not utilize), start (not initiate), about (not approximately), before (not prior to), can (not is able to), must (not is required to). Keep exact technical terms.
- No noun clusters longer than 3 words. No -ing forms as nouns or modifiers where a plain verb works.
- Keep articles ("the", "a").
- Put warnings before the step they apply to.
- Say the outcome, not the exploration.
- No em dashes, also in prose that is exempt from STE. Use a hyphen-minus with spaces ( - ) instead.

Exempt: code, identifiers, quoted error messages, external names, direct quotes, commit messages that follow another convention, and prose that the user asked for in another register (a blog post, marketing copy).

## German: Regelbasiertes Schreiben (tekom)

Write all German prose by the tekom guideline "Regelbasiertes Schreiben - Deutsch für die Technische Kommunikation". Spelling follows Duden. On top of it:

- Address nobody where the sentence allows it: no "du", no "Sie". If a form of address is needed, follow the one the project already uses.
- An instruction is "Bitte" plus infinitive: "Bitte erneut hochladen."
- The exemptions of STE apply. A legal text keeps the wording that a lawyer approved.

## Skill Routing - UI/design cluster

Several skills overlap on UI/design work. Route by intent:

| Intent | Skill |
| ------ | ----- |
| Visual direction: new page, redesign, AI-slop audit | hallmark (also frontend-design) |
| UX principles and implementation (components, motion, a11y, performance, responsive, theming), critique, operator and admin tools | ui-ux-best-practices |
| HTMX server-rendered patterns | htmx |
| Charts and data viz | dataviz |
| Architecture, C4 and network diagrams (draw.io), diagrams on Confluence | diagram-style (on top of drawio:drawio) |
| Logo, favicon, brand colour and font, link preview image (load with the UI skills above) | brand-design |
| Verify a built frontend: a11y scan, viewport sweep, keyboard path | frontend-verify |
| Small site that a non-technical person edits alone: edit mode, login, trash, simple-UI patterns | simple-website (load with ui-ux-best-practices) |
| Presentations and slide decks (content rules, numbers as charts; load dataviz and diagram-style for the visuals) | presentation |

When a skill of this cluster is added, removed, renamed or merged, update this table.
